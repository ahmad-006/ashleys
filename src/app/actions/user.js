"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export async function updateProfile(formData) {
  const session = await auth();
  if (!session?.user?.email) {
    throw new Error("Unauthorized");
  }

  const name = formData.get("name");
  const image = formData.get("image");
  
  if (!name || name.trim() === "") {
    throw new Error("Name cannot be empty");
  }

  try {
    const dataToUpdate = { name: name.trim() };
    if (image) {
      dataToUpdate.image = image;
    }

    await prisma.user.update({
      where: { email: session.user.email },
      data: dataToUpdate
    });

    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update profile" };
  }
}

export async function addAddress(formData) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const street = formData.get("street");
  const city = formData.get("city");
  const state = formData.get("state");
  const postalCode = formData.get("postalCode");
  const country = formData.get("country") || "Pakistan";
  const isDefault = formData.get("isDefault") === "on";

  try {
    // If setting as default, unset other defaults first
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: session.user.id, isDefault: true },
        data: { isDefault: false }
      });
    }

    await prisma.address.create({
      data: {
        street,
        city,
        state,
        postalCode,
        country,
        isDefault,
        userId: session.user.id
      }
    });

    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    return { error: "Failed to add address" };
  }
}

export async function removeAddress(addressId) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  try {
    const address = await prisma.address.findUnique({
      where: { id: addressId, userId: session.user.id },
      include: { _count: { select: { orders: true } } }
    });

    if (!address) {
      return { error: "Address not found or unauthorized" };
    }

    if (address._count.orders > 0) {
      // Detach from user to preserve order history
      await prisma.address.update({
        where: { id: addressId },
        data: { userId: null, isDefault: false }
      });
    } else {
      // Safe to delete completely
      await prisma.address.delete({
        where: { id: addressId }
      });
    }

    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete address" };
  }
}

export async function changePassword(formData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  const currentPassword = formData.get("currentPassword");
  const newPassword = formData.get("newPassword");
  
  if (!currentPassword || !newPassword) {
    return { error: "Both current and new passwords are required." };
  }

  if (newPassword.length < 6) {
    return { error: "New password must be at least 6 characters long." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user || !user.password) {
      return { error: "Account does not have a password set (you may have logged in with Google)." };
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return { error: "Current password is incorrect." };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashedPassword }
    });

    return { success: true };
  } catch (error) {
    return { error: "Failed to change password." };
  }
}

export async function updateAddress(formData) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const id = formData.get("id");
  const street = formData.get("street");
  const city = formData.get("city");
  const state = formData.get("state");
  const postalCode = formData.get("postalCode");
  const country = formData.get("country") || "Pakistan";
  const isDefault = formData.get("isDefault") === "on";

  if (!id) {
    return { error: "Address ID missing" };
  }

  try {
    // If setting as default, unset other defaults first
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: session.user.id, isDefault: true },
        data: { isDefault: false }
      });
    }

    await prisma.address.update({
      where: { 
        id, 
        userId: session.user.id // Security check
      },
      data: {
        street,
        city,
        state,
        postalCode,
        country,
        isDefault
      }
    });

    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update address" };
  }
}
