import { UserData } from "../../../type";

const profileRequests = new Map<string, Promise<UserData | null>>();
const profileRetryAfter = new Map<string, number>();

// Browser sessions are authenticated by NextAuth, not Firebase Auth. Reading
// Firestore directly here would make request.auth null and fail Firestore rules.
// The API route verifies the NextAuth session and reads Firestore with Admin SDK.
export async function fetchUserFromFirestore(
  userId: string,
  options: { force?: boolean } = {}
): Promise<UserData | null> {
  if (options.force) profileRetryAfter.delete(userId);
  const retryAfter = profileRetryAfter.get(userId) || 0;
  if (!options.force && Date.now() < retryAfter) {
    throw new Error("Profile lookup is cooling down after a temporary server error.");
  }

  const pending = profileRequests.get(userId);
  if (pending) return pending;

  const request = (async () => {
    try {
      const response = await fetch("/api/user/profile", { cache: "no-store" });
      const userData = await response.json().catch(() => ({}));

      if (response.status === 401 && userData.code === "USER_DELETED") return null;
      if (!response.ok) {
        if (response.status === 403 || response.status === 429 || response.status >= 500) {
          profileRetryAfter.set(userId, Date.now() + 60_000);
        }
        throw new Error(userData.error || `Profile request failed (${response.status})`);
      }
      profileRetryAfter.delete(userId);
      // The endpoint returns the account associated with the current NextAuth session.
      if (userData.sessionUserId !== userId) return null;
      return userData as UserData;
    } catch (error) {
      if (!profileRetryAfter.has(userId)) {
        profileRetryAfter.set(userId, Date.now() + 60_000);
      }
      throw error;
    }
  })();

  profileRequests.set(userId, request);
  try {
    return await request;
  } finally {
    profileRequests.delete(userId);
  }
}

export async function getCurrentUserData(
  session: any
): Promise<UserData | null> {
  if (!session?.user?.id) {
    return null;
  }

  return await fetchUserFromFirestore(session.user.id);
}
