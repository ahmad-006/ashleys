import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/mail';
import { getPasswordResetEmailHtml } from '@/lib/emailTemplates';
import crypto from 'crypto';

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Return 200 even if user not found to prevent email enumeration
      return NextResponse.json({ message: "If an account exists, a reset code was sent." }, { status: 200 });
    }

    // Generate 6 digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    // Clear old tokens for this email
    await prisma.verificationToken.deleteMany({
      where: { identifier: email }
    });

    // Create new token using the HASHED otp
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: hashedOtp,
        expires
      }
    });

    // Send email
    const html = getPasswordResetEmailHtml(otp);
    await sendEmail({
      to: email,
      subject: "Reset your password - Ashley's",
      html
    });

    return NextResponse.json({ message: "If an account exists, a reset code was sent." }, { status: 200 });

  } catch (error) {
    console.error("Error in forgot password:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
