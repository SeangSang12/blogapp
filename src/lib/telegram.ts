/**
 * Send a notification to Telegram bot when a new subscriber signs up
 */
export async function sendTelegramNotification(message: string): Promise<void> {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.CHAT_ID;

  // Check if Telegram is configured
  if (!token || !chatId) {
    console.warn("Telegram not configured: TELEGRAM_TOKEN or CHAT_ID missing. Skipping Telegram notification.");
    return;
  }

  try {
    const url = `https://api.telegram.org/bot${token.trim()}/sendMessage`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId.trim(),
        text: message,
        parse_mode: "HTML",
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Telegram API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    console.log("Telegram notification sent successfully");
  } catch (error) {
    console.error("Failed to send Telegram notification:", error);
    // Don't throw - we don't want Telegram failures to break the subscription
  }
}

/**
 * Send a formatted notification when someone subscribes to the newsletter
 */
export async function notifyNewSubscriber(email: string): Promise<void> {
  const message = `
🎉 <b>New Newsletter Subscriber!</b>

📧 <b>Email:</b> ${email}
⏰ <b>Time:</b> ${new Date().toLocaleString()}

🔔 Someone just subscribed to your newsletter!
  `.trim();

  await sendTelegramNotification(message);
}

