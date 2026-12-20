import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  History,
  Search,
  Settings,
} from "lucide-react";
import { useUpdates } from "./updates";
import { MobileNav } from "../components/layout/MobileNav";
import { UpdatePrompt } from "../components/updates/UpdatePrompt";
import { TOOLS } from "../config/tools";

export function App() {
  const [search, setSearch] = useState("");
  const { hasUpdate } = useUpdates();
  const navigate = useNavigate();

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return TOOLS;

    return TOOLS.filter(
      (tool) =>
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query),
    );
  }, [search]);

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-[#0f172a] dark:bg-[#0b1120] dark:text-slate-100">
      <header className="sticky top-[env(safe-area-inset-top,0px)] z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-3 sm:h-[72px] sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <button
              onClick={() => navigate("/tools/about")}
              aria-label="About and updates"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100 dark:focus-visible:ring-indigo-900 sm:h-12 sm:w-12"
            >
              <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-white! shadow-sm ring-1 ring-slate-200/70 dark:ring-slate-700">
                <img
                  src="/icon/image.png"
                  alt="PocketTools"
                  className="h-full w-full scale-[1.32] object-contain"
                />
              </span>
              {hasUpdate && (
                <span
                  aria-label="Update available"
                  className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-red-500 dark:border-slate-900"
                />
              )}
            </button>

            <Link to="/" className="min-w-0">
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                PocketTools
              </h1>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                Everyday tools, one place
              </p>
            </Link>
          </div>

          <Link
            to="/setting"
            aria-label={hasUpdate ? "Settings (update available)" : "Settings"}
            className="relative hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300 sm:inline-flex"
          >
            <span className="relative inline-flex">
              <Settings size={17} />
              {hasUpdate && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500 dark:border-slate-800"
                />
              )}
            </span>
            <span>Settings</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-24 pt-4 sm:px-6 sm:pb-12 sm:pt-12 lg:px-8">
        <section className="mx-auto mb-7 max-w-3xl text-center sm:mb-10">
          <div className="mb-5 hidden items-center justify-center sm:flex">
            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              Simple tools. Everyday productivity.
            </span>
          </div>

          <h2 className="hidden text-4xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:block lg:text-5xl">
            Everything you need,
            <br />
            all in one place.
          </h2>

          <p className="mx-auto mt-5 hidden max-w-2xl text-base leading-7 text-slate-500 dark:text-slate-400 sm:block">
            A collection of simple and useful tools designed to make your
            everyday tasks easier. Fast, private and easy to use.
          </p>

          <div className="relative mx-auto mt-0 w-full max-w-xl sm:mt-8">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 sm:left-4 sm:size-[19px]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tools..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-indigo-900/50 sm:h-14 sm:rounded-2xl sm:pl-11 sm:text-base sm:shadow-sm"
            />
          </div>
        </section>

        <nav aria-label="Quick links" className="mb-8 hidden gap-3 sm:flex">
          <Link
            to="/tools/favorites"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
          >
            <Heart size={17} />
            Favorites
          </Link>
          <Link
            to="/tools/history"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
          >
            <History size={17} />
            History
          </Link>
        </nav>

        <section>
          <div className="mb-3 flex items-center justify-between sm:mb-6">
            <div>
              <p className="hidden text-sm font-medium text-indigo-600 dark:text-indigo-400 sm:block">
                EXPLORE
              </p>
              <h3 className="text-base font-bold text-slate-900 dark:text-white sm:mt-1 sm:text-2xl">
                All tools
              </h3>
            </div>

            <span className="text-xs font-medium text-slate-400 sm:text-sm">
              {filteredTools.length} tools
            </span>
          </div>

          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {filteredTools.map((tool) => {
                const Icon = tool.icon;

                return (
                  <Link
                    key={tool.id}
                    to={`/tools/${tool.id}`}
                    className="group flex min-h-[105px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-1.5 py-3 text-center shadow-sm transition active:scale-[0.97] hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50 sm:min-h-[190px] sm:items-stretch sm:justify-start sm:rounded-2xl sm:p-6 sm:text-left sm:hover:-translate-y-1 sm:hover:shadow-lg sm:hover:shadow-indigo-100/50 dark:sm:hover:shadow-none"
                  >
                    <div className="mb-2 flex w-full items-center justify-center sm:mb-5 sm:justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${tool.color}`}
                      >
                        <Icon size={21} strokeWidth={2} />
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="hidden text-slate-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-indigo-500 dark:text-slate-600 dark:group-hover:text-indigo-400 sm:block"
                      />
                    </div>

                    <h4 className="text-[11px] font-bold leading-tight text-slate-800 dark:text-slate-100 sm:text-base">
                      <span className="sm:hidden">
                        {tool.shortName ?? tool.name}
                      </span>
                      <span className="hidden sm:inline">{tool.name}</span>
                    </h4>

                    <p className="mt-2 hidden text-sm leading-6 text-slate-500 dark:text-slate-400 sm:block">
                      {tool.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <Search className="mx-auto mb-3 text-slate-400" size={28} />
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                No tools found
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try searching with another keyword.
              </p>
            </div>
          )}
        </section>

        <section className="mt-10 hidden overflow-hidden rounded-3xl bg-indigo-600 px-8 py-10 text-white sm:block lg:mt-14 lg:px-12 lg:py-12">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="mb-3 text-sm font-semibold text-indigo-200">
                MADE FOR EVERYDAY USE
              </p>
              <h3 className="text-2xl font-bold tracking-tight lg:text-3xl">
                Simple. Useful. Private.
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                Your everyday tools in one place. No complicated setup, just
                open and get things done.
              </p>
            </div>

            <div className="hidden h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-white/25 bg-white! p-1 shadow-lg lg:flex">
              <img
                src="/icon/image.png"
                alt="PocketTools"
                className="h-full w-full scale-[1.28] object-contain"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 sm:block">
        <div className="mx-auto max-w-7xl px-6 py-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} PocketTools. Built for everyday use.
        </div>
      </footer>

      <UpdatePrompt />
      <MobileNav />
    </div>
  );
}
