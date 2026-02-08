import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendOtpEmail(
  email: string,
  otp: string,
  name?: string
): Promise<boolean> {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.log(`[DEV MODE] OTP for ${email}: ${otp}`);
    return true;
  }

  try {
    await transporter.sendMail({
      from: `"Refur" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Your Refur OTP Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #4666FF;">Refur - Verification Code</h2>
          <p>Hi${name ? ` ${name}` : ""},</p>
          <p>Your OTP code is:</p>
          <div style="background: #4666FF; color: white; font-size: 32px; font-weight: bold; text-align: center; padding: 16px; border-radius: 8px; letter-spacing: 8px;">
            ${otp}
          </div>
          <p style="color: #666; font-size: 14px; margin-top: 16px;">This code is valid for 10 minutes. Do not share it with anyone.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return false;
  }
}
