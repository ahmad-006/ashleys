"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/auth";

export async function processPaymentProof(orderId, fileUrl) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    if (!orderId || !fileUrl) {
      return { success: false, error: "Order ID and receipt URL are required." };
    }

    // Verify order belongs to user and needs proof
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order || order.userId !== session.user.id) {
      return { success: false, error: "Order not found." };
    }

    if (order.paymentMethod !== 'BANK_TRANSFER' || order.paymentStatus !== 'PENDING') {
      return { success: false, error: "This order does not require payment verification at this time." };
    }

    // Update order in database
    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentProofUrl: fileUrl,
        paymentStatus: 'VERIFYING'
      }
    });

    // Notify all admins asynchronously
    prisma.user.findMany({ where: { role: 'ADMIN' }, select: { email: true } })
      .then(async (admins) => {
        const { getAdminPaymentProofAlertHtml } = await import('@/lib/emailTemplates');
        const { sendEmail } = await import('@/lib/mail');
        const adminHtml = getAdminPaymentProofAlertHtml(orderId, fileUrl, session.user.name, session.user.email);
        
        admins.forEach(admin => {
          if (admin.email) {
            sendEmail({
              to: admin.email,
              subject: `💳 Payment Proof Uploaded for Order #${orderId.slice(-8).toUpperCase()}`,
              html: adminHtml
            }).catch(err => console.error("Failed to send admin payment alert to:", admin.email, err));
          }
        });
      })
      .catch(err => console.error("Failed to fetch admins for payment notification:", err));

    return { success: true };

  } catch (error) {
    console.error("Proof processing error:", error);
    return { success: false, error: "Failed to process receipt." };
  }
}
