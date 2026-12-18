import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

type PageLayoutProps = {
  children: ReactNode;
  title: string;
};

export function PageLayout({ children, title }: PageLayoutProps) {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-[#f8f9fc] px-4 py-5 text-slate-900 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-7">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
            >
              <ArrowLeft size={18} />
              Home
            </button>

            <span className="text-sm font-bold tracking-tight text-indigo-600">
              PocketTools
            </span>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              PocketTools
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              {title}
            </h1>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}