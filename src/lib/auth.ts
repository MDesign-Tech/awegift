// src/lib/auth.ts

import { NextAuthOptions, getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { adminDb } from "./firebase/admin";
import { compare } from "bcryptjs";
import { UserRole } from "./rbac/roles";
import crypto from "crypto";
import { databaseFailureMessage, getDatabaseFailureKind } from "./firebase/errorHandling";
import { isFirestoreRequestCoolingDown, pauseFirestoreRequests } from "./firebase/requestCooldown";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        if (isFirestoreRequestCoolingDown("credentials-sign-in")) {
          throw new Error(`Sign-in is unavailable. ${databaseFailureMessage("quota")}`);
        }

        try {

          // Find user in Firestore
          const usersRef = adminDb.collection("users");
          const enteredEmail = credentials.email.trim();
          let querySnapshot = await usersRef
            .where("email", "==", enteredEmail.toLowerCase())
            .limit(1)
            .get();
          // Support older accounts created before email normalization.
          if (querySnapshot.empty && enteredEmail !== enteredEmail.toLowerCase()) {
            querySnapshot = await usersRef.where("email", "==", enteredEmail).limit(1).get();
          }

          if (querySnapshot.empty) {
            return null;
          }

          const userDoc = querySnapshot.docs[0];
          const user = userDoc.data();

          // Check if email is verified
          if (!user.emailVerified) {
            throw new Error("Please verify your email before signing in.");
          }

          // Check if account is locked
          if (user.lockUntil && user.lockUntil > Date.now()) {
            throw new Error("Account is temporarily locked due to too many failed login attempts.");
          }

          // Verify password
          if (!user.password) {
            throw new Error("This account uses OAuth. Please sign in with Google.");
          }

          let isValidPassword = false;
          let is2FAVerified = false;

          if (credentials.password === "2FA_VERIFIED") {
            // Special case: 2FA has been verified, skip password and 2FA checks
            isValidPassword = true;
            is2FAVerified = true;
          } else {
            isValidPassword = await compare(credentials.password, user.password);
            if (!isValidPassword) {
              // Increment login attempts
              const loginAttempts = (user.loginAttempts || 0) + 1;
              const updateData: any = { loginAttempts };

              if (loginAttempts >= 5) {
                updateData.lockUntil = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
              }

              await userDoc.ref.update(updateData);
              throw new Error("Invalid email or password.");
            }
          }

          // Check if 2FA is enabled (skip if already verified via special password)
          if (!is2FAVerified && user.twoFactorEnabled && user.twoFactorSecret) {
            // Generate temporary token for 2FA verification
            const tempToken = crypto.randomBytes(32).toString("hex");
            const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

            // Store temp token in user doc
            await userDoc.ref.update({
              temp2FAToken: tempToken,
              temp2FATokenExpires: expiresAt,
            });

            // Throw error to indicate 2FA required
            throw new Error("2FA_REQUIRED:" + tempToken);
          }

          // Extract device and browser info from user agent
          const userAgent = request?.headers?.["user-agent"] || "unknown";
          const ip = request?.headers?.["x-forwarded-for"]?.split(",")[0] ||
                    request?.headers?.["x-real-ip"] ||
                    "unknown";

          // Simple device/browser detection
          const isMobile = /mobile|android|iphone|ipad|ipod/i.test(userAgent);
          const device = isMobile ? "mobile" : "desktop";

          let browser = "unknown";
          if (/chrome/i.test(userAgent)) browser = "Chrome";
          else if (/firefox/i.test(userAgent)) browser = "Firefox";
          else if (/safari/i.test(userAgent)) browser = "Safari";
          else if (/edge/i.test(userAgent)) browser = "Edge";
          else if (/opera/i.test(userAgent)) browser = "Opera";

          // Get existing sessions
          const existingSessions = user.loginSessions || [];

          // Check if there's an existing non-revoked session for the same device and browser
          const existingSessionIndex = existingSessions.findIndex((s: any) =>
            !s.revoked && s.device === device && s.browser === browser
          );

          let sessionId: string;
          let updatedSessions: any[];

          if (existingSessionIndex !== -1) {
            // Update existing session
            existingSessions[existingSessionIndex].timestamp = new Date().toISOString();
            existingSessions[existingSessionIndex].ip = ip;
            existingSessions[existingSessionIndex].userAgent = userAgent;
            sessionId = existingSessions[existingSessionIndex].id;
            updatedSessions = existingSessions;
          } else {
            // Create new session
            sessionId = crypto.randomUUID();
            const loginSession = {
              id: sessionId,
              ip,
              userAgent,
              device,
              browser,
              timestamp: new Date().toISOString(),
              revoked: false,
            };
            updatedSessions = [loginSession, ...existingSessions].slice(0, 50); // Keep last 50
          }

          await userDoc.ref.update({
            loginAttempts: 0,
            lockUntil: null,
            loginSessions: updatedSessions,
          });

          return {
            id: userDoc.id,
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role || "user",
            emailVerified: Boolean(user.emailVerified),
            sessionId,
          };
        } catch (error) {
          console.error("Auth error:", error);
          const failureKind = getDatabaseFailureKind(error);
          if (failureKind === "quota") pauseFirestoreRequests("credentials-sign-in");
          if (failureKind !== "other") {
            throw new Error(`Sign-in is unavailable. ${databaseFailureMessage(failureKind)}`);
          }
          throw error;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    callbackUrl: {
      name: `next-auth.callback-url`,
      options: {
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    csrfToken: {
      name: `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      const authToken = token as typeof token & {
        authDataCheckedAt?: number;
        sessionId?: string;
      };

      if (user) {
        authToken.id = user.id;
        authToken.role = user.role;
        authToken.sessionId = (user as any).sessionId;
        authToken.emailVerified = (user as any).emailVerified;
        authToken.authDataCheckedAt = Date.now();
      }

      // Recheck roles and revoked sessions once per minute instead of on every
      // session request. Credentials already loaded the user during sign-in.
      const now = Date.now();
      if (
        authToken.id &&
        (!authToken.authDataCheckedAt || now - authToken.authDataCheckedAt >= 60_000)
      ) {
        try {
          const usersRef = adminDb.collection("users");
          let userDoc = await usersRef.doc(authToken.id).get();
          // One-time migration for existing Google sessions whose token ID is
          // the Google subject rather than the Firestore document ID.
          if (!userDoc.exists && authToken.email) {
            const legacyMatch = await usersRef
              .where("email", "==", String(authToken.email).trim().toLowerCase())
              .limit(1)
              .get();
            if (!legacyMatch.empty) userDoc = legacyMatch.docs[0];
          }
          if (userDoc.exists) {
            const userData = userDoc.data();
            authToken.id = userDoc.id;
            authToken.role = userData?.role || "user";
            authToken.name = userData?.name || authToken.name;
            authToken.email = userData?.email || authToken.email;
            authToken.image = userData?.image || authToken.image;

            if (authToken.sessionId) {
              const sessions = userData?.loginSessions || [];
              const currentSession = sessions.find(
                (item: any) => item.id === authToken.sessionId
              );
              if (currentSession?.revoked) throw new Error("Session revoked");
            }
          }
          authToken.authDataCheckedAt = now;
        } catch (error) {
          console.error("Error fetching fresh user data:", error);
          if (error instanceof Error && error.message === "Session revoked") throw error;
          // Keep the token usable if Firestore is temporarily unavailable.
          authToken.authDataCheckedAt = now;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.emailVerified = token.emailVerified as boolean;
        session.user.name = token.name as string;
        session.user.email = token.email as string;
        session.user.image = token.image as string;
        (session.user as any).sessionId = (token as any).sessionId;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      // For OAuth providers, ensure user exists in Firestore
      if (account?.provider === "google") {
        try {
          if (isFirestoreRequestCoolingDown("google-sign-in")) {
            return `/auth/signin?error=${encodeURIComponent(databaseFailureMessage("quota"))}`;
          }
          const usersRef = adminDb.collection("users");
          const normalizedEmail = user.email?.trim().toLowerCase();
          if (!normalizedEmail) return false;
          const existingUser = await usersRef.where("email", "==", normalizedEmail).limit(1).get();

          if (existingUser.empty) {
            // Create user for OAuth
            const createdUser = await usersRef.add({
              name: user.name,
              email: normalizedEmail,
              image: user.image,
              role: "user",
              emailVerified: true,
              provider: account.provider,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              profile: {
                firstName: user.name?.split(" ")[0] || "",
                lastName: user.name?.split(" ").slice(1).join(" ") || "",
                phone: "",
                addresses: [],
              },
              preferences: {
                newsletter: false,
                notifications: true,
              },
              cart: [],
              wishlist: [],
              loginSessions: [],
            });
            (user as any).id = createdUser.id;
            (user as any).role = "user";
            (user as any).emailVerified = true;
          } else {
            // Resolve the stable Firestore ID and role from the indexed email match.
            const userDoc = existingUser.docs[0];
            const userData = userDoc.data();
            (user as any).id = userDoc.id;
            (user as any).role = userData.role || "user";
            (user as any).emailVerified = Boolean(userData.emailVerified);
          }
        } catch (error) {
          console.error("Error creating OAuth user:", error);
          const failureKind = getDatabaseFailureKind(error);
          if (failureKind === "quota") pauseFirestoreRequests("google-sign-in");
          if (failureKind !== "other") {
            return `/auth/signin?error=${encodeURIComponent(databaseFailureMessage(failureKind))}`;
          }
          return false;
        }
      }

      return true;
    },
  },
  events: {
    async signIn({ user, account, isNewUser }) {
      // Log sign in events if needed
    },
    async signOut({ token }) {
      // Mark the session as revoked
      if (token?.id && (token as any).sessionId) {
        try {
          const userDoc = await adminDb.collection("users").doc(token.id).get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            const sessions = userData?.loginSessions || [];
            const sessionIndex = sessions.findIndex((s: any) => s.id === (token as any).sessionId);
            if (sessionIndex !== -1) {
              sessions[sessionIndex].revoked = true;
              sessions[sessionIndex].revokedAt = new Date().toISOString();
              await userDoc.ref.update({
                loginSessions: sessions,
              });
            }
          }
        } catch (error) {
          console.error("Error revoking session on sign out:", error);
        }
      }
    },
  },
};
