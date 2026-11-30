import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { adminDb } from "@/lib/firebase/admin";
import { databaseFailureMessage, databaseFailureStatus, getDatabaseFailureKind } from "@/lib/firebase/errorHandling";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let userDoc = await adminDb.collection("users").doc(session.user.id).get();
    // Older Google sessions used the provider ID instead of the Firestore ID.
    if (!userDoc.exists && session.user.email) {
      const legacyMatch = await adminDb.collection("users")
        .where("email", "==", session.user.email.trim().toLowerCase())
        .limit(1)
        .get();
      if (!legacyMatch.empty) userDoc = legacyMatch.docs[0];
    }
    if (!userDoc.exists) {
        return NextResponse.json(
          { error: "User deleted", code: "USER_DELETED" },
          { status: 401 }
        );
    }

    const userData = userDoc.data();
    if (!userData) {
      return NextResponse.json({ error: "User deleted", code: "USER_DELETED" }, { status: 401 });
    }

    // Ensure addresses array exists for backward compatibility
    if (userData.profile && !userData.profile.addresses) {
      userData.profile.addresses = [];
    }

    // Filter out sensitive and private data
    const {
      password,
      cart,
      wishlist,
      id,
      emailVerified,
      provider,
      createdAt,
      updatedAt,
      role,
      twoFactorSecret,
      ...safeUserData
    } = userData;

    return NextResponse.json({
      ...safeUserData,
      email: userData.email,
      id: userDoc.id,
      sessionUserId: session.user.id,
      role: userData.role || "user",
    });
  } catch (error) {
    console.error("Profile GET error:", error);
    const kind = getDatabaseFailureKind(error);
    return NextResponse.json(
      { error: kind === "other" ? "Failed to fetch profile" : databaseFailureMessage(kind) },
      { status: kind === "other" ? 500 : databaseFailureStatus(kind) }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, image, profile, currentPassword, newPassword, addAddress, address } = body;

    let userDoc = await adminDb.collection("users").doc(session.user.id).get();
    if (!userDoc.exists && session.user.email) {
      const legacyMatch = await adminDb.collection("users")
        .where("email", "==", session.user.email.trim().toLowerCase())
        .limit(1)
        .get();
      if (!legacyMatch.empty) userDoc = legacyMatch.docs[0];
    }
    if (!userDoc.exists) {
        return NextResponse.json(
          { error: "User deleted", code: "USER_DELETED" },
          { status: 401 }
        );
    }

    const userData = userDoc.data();
    if (!userData) {
      return NextResponse.json({ error: "User deleted", code: "USER_DELETED" }, { status: 401 });
    }

    // Prepare update data, only include defined fields
    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };
    if (typeof name !== "undefined") {
      updateData.name = name;
    }
    if (typeof image !== "undefined") {
      updateData.image = image;
    }
    if (profile?.phone !== undefined) {
      updateData["profile.phone"] = profile.phone;
    }

    // Handle address operations
    if (addAddress) {
      // Add new address
      const currentAddresses = userData.profile?.addresses || [];
      const updatedAddresses = [...currentAddresses, addAddress];
      updateData["profile.addresses"] = updatedAddresses;
    } else if (address) {
      // Update entire address array (for editing or setting default)
      updateData["profile.addresses"] = address;
    }

    // Handle password update if provided
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Current password is required" }, { status: 400 });
      }

      // Verify current password
      const bcrypt = await import("bcryptjs");
      const isValid = await bcrypt.compare(currentPassword, userData.password || "");
      if (!isValid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);
      updateData.password = hashedPassword;
    }

    await adminDb.collection("users").doc(userDoc.id).update(updateData);

    const updatedProfile = {
      ...(userData.profile || {}),
      ...(profile?.phone !== undefined ? { phone: profile.phone } : {}),
      ...(addAddress
        ? { addresses: [...(userData.profile?.addresses || []), addAddress] }
        : address
          ? { addresses: address }
          : {}),
    };
    const response: any = {
      profile: updatedProfile,
      name: typeof name !== "undefined" ? name : userData.name,
      email: userData.email,
      image: typeof image !== "undefined" ? image : userData.image,
      id: userDoc.id
    };

    // Include addresses in response if they were updated
    if (addAddress || address) {
      response.addresses = updatedProfile.addresses || [];
      response.success = true;
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error("Profile update error:", error);
    const kind = getDatabaseFailureKind(error);
    return NextResponse.json(
      {
        error: kind === "other" ? "Failed to update profile" : databaseFailureMessage(kind),
      },
      { status: kind === "other" ? 500 : databaseFailureStatus(kind) }
    );
  }
}
