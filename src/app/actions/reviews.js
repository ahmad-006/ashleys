"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { revalidateTag } from "next/cache";

export async function submitReview(productId, productSlug, data) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "You must be signed in to leave a review." };
    }

    const { rating, title, comment, images = [] } = data;
    
    // Ensure rating is an integer since Prisma schema defines it as Int
    const roundedRating = Math.max(1, Math.min(5, Math.round(rating)));

    // Check if a review already exists
    const existingReview = await prisma.review.findFirst({
      where: {
        productId,
        userId: session.user.id
      }
    });

    if (existingReview) {
      // Update
      await prisma.review.update({
        where: { id: existingReview.id },
        data: {
          rating: roundedRating,
          title,
          comment,
          images
        }
      });
    } else {
      // Create
      await prisma.review.create({
        data: {
          rating: roundedRating,
          title,
          comment,
          images,
          productId,
          userId: session.user.id
        }
      });
    }

    // Bust the product's cache so the new review and aggregate rating updates immediately
    revalidateTag(`product-${productSlug}`, 'max');

    return { success: true };
  } catch (error) {
    console.error("Failed to submit review:", error);
    return { error: "Failed to submit review. Please try again." };
  }
}

export async function deleteReview(reviewId, productSlug) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "You must be signed in to delete a review." };
    }

    const review = await prisma.review.findUnique({
      where: { id: reviewId }
    });

    if (!review || review.userId !== session.user.id) {
      return { error: "Not authorized to delete this review." };
    }

    await prisma.review.delete({
      where: { id: reviewId }
    });

    revalidateTag(`product-${productSlug}`, 'max');

    return { success: true };
  } catch (error) {
    console.error("Failed to delete review:", error);
    return { error: "Failed to delete review. Please try again." };
  }
}
