"use client";

import Link from "next/link";
import { useState, FormEvent } from "react";

export default function SubscribePage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to subscribe");
      }

      setMessage({
        type: "success",
        text: data.message || "Successfully subscribed! Check your email for a welcome message.",
      });
      setEmail(""); // Clear the form
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to subscribe. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8 rounded-3xl border border-white/10 bg-slate-900/60 p-10 shadow-xl">
      <header className="space-y-3">
        <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
          Newsletter
        </p>
        <h1 className="text-4xl font-semibold text-white">Join the list</h1>
        <p className="text-sm text-slate-400">
          Get hand-crafted stories on building, designing, and scaling digital
          products delivered straight to your inbox.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="text-xs font-semibold uppercase tracking-wide text-slate-400"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/30 disabled:opacity-50 disabled:cursor-not-allowed"
            required
          />
        </div>
        
        {message && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm ${
              message.type === "success"
                ? "bg-teal-500/20 text-teal-300 border border-teal-500/30"
                : "bg-red-500/20 text-red-300 border border-red-500/30"
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Subscribing..." : "Subscribe"}
        </button>
      </form>

      <p className="text-xs text-slate-500">
        No spam. Unsubscribe any time. Prefer reading?{" "}
        <Link
          href="/blog"
          className="font-semibold text-teal-200 hover:text-white"
        >
          Explore the blog.
        </Link>
      </p>
    </div>
  );
}


