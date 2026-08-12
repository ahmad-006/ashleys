"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateProfile(formData) {
  const session = await auth();
  if (!session?.user?.email) {
    throw new Error("Unauthorized");
  }

  const name = formData.get("name");
  
  if (!name || name.trim() === "") {
    throw new Error("Name cannot be empty");
  }

  try {
    await prisma.user.update({
      where: { email: session.user.email },
      data: { name: name.trim() }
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
    // Ensure the address belongs to the user before deleting
    await prisma.address.delete({
      where: { 
        id: addressId,
        userId: session.user.id // Security check
      }
    });

    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete address" };
  }
}
