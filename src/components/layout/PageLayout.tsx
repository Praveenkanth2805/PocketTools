import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { MobileNav } from "./MobileNav";

type PageLayoutProps = {
  children: ReactNode;
  title: string;
};

export function PageLayout({ children, title }: PageLayoutProps) {
  const navigate = useNavigate();

  return (
    <main className="min-h-[100dvh] bg-slate-50 px-4 pb-28 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] text-slate-900 sm:px-8 sm:pb-9 sm:pt-9">
      <div className="mx-auto max-w-3xl">
        <header className="mb-7">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-2 py-2 shadow-sm sm:px-3">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700"
            >
              <ArrowLeft size={18} />
              Home
            </button>

            <button onClick={() => navigate("/")} aria-label="PocketTools home" className="rounded-xl p-1.5 transition hover:bg-slate-100">
              <img src="/icon/image.png" alt="PocketTools" className="h-8 w-8 rounded-lg" />
            </button>
          </div>

          <div className="px-1 pt-6 sm:pt-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {title}
            </h1>
          </div>
        </header>

        {children}
      </div>
      <MobileNav />
    </main>
  );
}
