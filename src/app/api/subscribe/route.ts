import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWelcomeEmail } from "@/lib/email";
import { notifyNewSubscriber } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 },
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if subscriber already exists
    const existingSubscriber = await prisma.subscriber.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingSubscriber) {
      if (existingSubscriber.is_active) {
        return NextResponse.json(
          { error: "Email is already subscribed" },
          { status: 400 },
        );
      } else {
        // Reactivate the subscriber
        await prisma.subscriber.update({
          where: { email: normalizedEmail },
          data: { is_active: true },
        });
      }
    } else {
      // Create new subscriber
      await prisma.subscriber.create({
        data: {
          email: normalizedEmail,
          is_active: true,
        },
      });
    }

    // Send welcome email
    try {
      // Check if email is configured
      if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
        console.warn("Email not configured: SMTP_USER or SMTP_PASSWORD missing. Skipping welcome email.");
      } else {
        await sendWelcomeEmail(normalizedEmail);
        console.log("Welcome email sent successfully to:", normalizedEmail);
      }
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError);
      // Don't fail the subscription if email fails, but log it
      // You might want to handle this differently based on your requirements
    }

    // Send Telegram notification
    try {
      await notifyNewSubscriber(normalizedEmail);
    } catch (telegramError) {
      console.error("Failed to send Telegram notification:", telegramError);
      // Don't fail the subscription if Telegram fails, but log it
    }

    return NextResponse.json(
      { message: "Successfully subscribed to newsletter!" },
      { status: 201 },
    );
  } catch (error) {
    console.error("Subscribe error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to subscribe";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

