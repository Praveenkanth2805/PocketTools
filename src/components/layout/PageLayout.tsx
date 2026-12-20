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
    <main className="min-h-[100dvh] bg-slate-50 px-4 pb-28 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 sm:px-8 sm:pb-9 sm:pt-9">
      <div className="mx-auto max-w-3xl">
        <header className="mb-7">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-2 py-2 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-3">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
            >
              <ArrowLeft size={18} />
              Home
            </button>

            <button
              onClick={() => navigate("/")}
              aria-label="PocketTools home"
              className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white! shadow-sm ring-1 ring-slate-200/70 transition hover:scale-[1.03] dark:ring-slate-700 sm:h-12 sm:w-12"
            >
              <img
                src="/icon/image.png"
                alt="PocketTools"
                className="h-full w-full scale-[1.32] object-contain"
              />
            </button>
          </div>

          <div className="px-1 pt-6 sm:pt-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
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
