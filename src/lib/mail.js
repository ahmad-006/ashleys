import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    // Generate a plain text fallback to drastically reduce spam score
    const textFallback = html
      .replace(/<style[^>]*>.*<\/style>/gi, '') // Remove styles
      .replace(/<[^>]+>/g, '\n')                // Replace HTML tags with newlines
      .replace(/^\s*[\r\n]/gm, '')              // Remove empty lines
      .trim();

    const info = await transporter.sendMail({
      from: `"Ashley's" <${process.env.SMTP_EMAIL}>`,
      replyTo: process.env.SMTP_EMAIL,
      to,
      subject,
      text: textFallback, // <--- This prevents the email from being flagged as HTML-only spam
      html,
    });
    console.log(`Email sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};
