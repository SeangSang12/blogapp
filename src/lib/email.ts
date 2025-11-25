import nodemailer from "nodemailer";

// Create reusable transporter object using SMTP transport
const createTransporter = () => {
  // Use environment variables for email configuration
  // For development, you can use services like Gmail, SendGrid, or Mailtrap
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  return transporter;
};

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  // Check if email is configured
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new Error("Email configuration missing: SMTP_USER and SMTP_PASSWORD must be set in environment variables");
  }

  // Check if password is still placeholder
  if (process.env.SMTP_PASSWORD.includes("YOUR_FULL_MAILTRAP_PASSWORD") || process.env.SMTP_PASSWORD.includes("your-")) {
    throw new Error("Email password not configured: Please set SMTP_PASSWORD in your .env file with your actual Mailtrap password");
  }

  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text || options.html.replace(/<[^>]*>/g, ""), // Strip HTML for text version
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully to:", options.to);
  } catch (error) {
    console.error("Error sending email:", error);
    if (error instanceof Error) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
    throw new Error("Failed to send email");
  }
}

export async function sendWelcomeEmail(email: string): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Our Newsletter</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 30px; border-radius: 12px; margin-bottom: 20px;">
          <h1 style="color: #14b8a6; margin: 0; font-size: 28px;">Welcome to Our Newsletter!</h1>
        </div>
        
        <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 20px;">
          <p style="margin: 0 0 15px 0; font-size: 16px;">Thank you for subscribing to our newsletter!</p>
          <p style="margin: 0 0 15px 0; font-size: 16px;">We're excited to have you on board. You'll now receive hand-crafted stories on building, designing, and scaling digital products delivered straight to your inbox.</p>
          <p style="margin: 0; font-size: 16px;">We promise to only send you valuable content and never spam.</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/blog" 
             style="display: inline-block; background: #14b8a6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: 600;">
            Explore the Blog
          </a>
        </div>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 14px;">
          <p style="margin: 0;">No spam. Unsubscribe any time.</p>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Welcome to Our Newsletter! 🎉",
    html,
  });
}

