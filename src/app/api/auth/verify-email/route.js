import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/mail';
import { getVerificationEmailHtml } from '@/lib/emailTemplates';
import { auth } from '@/auth';
import crypto from 'crypto';

export async function POST(req) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = session.user.email;

    // Check if already verified
    const user = await prisma.user.findUnique({ where: { email } });
    if (user?.emailVerified) {
      return NextResponse.json({ error: "Email is already verified" }, { status: 400 });
    }

    // Generate 6 digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    
    // Expires in 15 minutes
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    // Delete existing tokens for this email to prevent spam
    await prisma.verificationToken.deleteMany({
      where: { identifier: email }
    });

    // Create new token
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: hashedOtp,
        expires
      }
    });

    // Send email
    const html = getVerificationEmailHtml(otp);
    const sent = await sendEmail({
      to: email,
      subject: "Verify your email address - Ashley's",
      html
    });

    if (!sent) {
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }

    return NextResponse.json({ message: "Verification code sent successfully" }, { status: 200 });

  } catch (error) {
    console.error("Error sending verification email:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otp } = await req.json();
    if (!otp) {
      return NextResponse.json({ error: "OTP is required" }, { status: 400 });
    }

    const email = session.user.email;
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    // Find the token
    const verificationToken = await prisma.verificationToken.findUnique({
      where: {
        identifier_token: {
          identifier: email,
          token: hashedOtp
        }
      }
    });

    if (!verificationToken) {
      return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
    }

    // Check expiration
    if (new Date(verificationToken.expires) < new Date()) {
      await prisma.verificationToken.delete({
        where: {
          identifier_token: {
            identifier: email,
            token: hashedOtp
          }
        }
      });
      return NextResponse.json({ error: "Verification code has expired. Please request a new one." }, { status: 400 });
    }

    // Update user
    await prisma.user.update({
      where: { email },
      data: {
        emailVerified: new Date()
      }
    });

    // Cleanup token
    await prisma.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: email,
          token: hashedOtp
        }
      }
    });

    return NextResponse.json({ message: "Email verified successfully" }, { status: 200 });

  } catch (error) {
    console.error("Error verifying email:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
