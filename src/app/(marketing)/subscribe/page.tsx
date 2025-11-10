import Link from "next/link";

export const revalidate = 60;

export default function SubscribePage() {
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

      <form className="space-y-4">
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
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
        >
          Subscribe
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


