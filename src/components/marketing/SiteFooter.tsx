export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-slate-950/80 py-8 text-sm text-slate-400 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
        <p>&copy; {new Date().getFullYear()} Bloge. All rights reserved.</p>
        <p className="text-xs text-slate-500">
          Crafted with Next.js, Prisma, and a sprinkle of Tailwind CSS.
        </p>
      </div>
    </footer>
  );
}

