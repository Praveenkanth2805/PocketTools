
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calculator,
  CheckSquare,
  Clock,
  FileText,
  LockKeyhole,
  QrCode,
  Search,
  Settings,
  Heart,
  History,
  Type,
  ArrowRight,
  ArrowUpRight,
  Receipt,
} from "lucide-react";
import { MobileNav } from "../components/layout/MobileNav";

const tools = [
  {
    id: "qr",
    name: "QR Tools",
    description: "Create and scan QR codes easily.",
    icon: QrCode,
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: "notes",
    name: "Notes",
    description: "Capture your thoughts and ideas.",
    icon: FileText,
    color: "bg-amber-50 text-amber-600",
  },
  {
    id: "todo",
    name: "To-do List",
    description: "Organize tasks and stay productive.",
    icon: CheckSquare,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "calculator",
    name: "Calculator",
    description: "Quick calculations whenever you need.",
    icon: Calculator,
    color: "bg-violet-50 text-violet-600",
  },
  {
    id: "password",
    name: "Password Generator",
    description: "Generate strong and secure passwords.",
    icon: LockKeyhole,
    color: "bg-rose-50 text-rose-600",
  },
  {
    id: "text",
    name: "Text Tools",
    description: "Format, transform and analyze text.",
    icon: Type,
    color: "bg-cyan-50 text-cyan-600",
  },
  {
    id: "bill-splitter",
    name: "Bill Splitter",
    description: "Split a shared bill and tip fairly.",
    icon: Receipt,
    color: "bg-fuchsia-50 text-fuchsia-600",
  },
  {
    id: "converter",
    name: "Unit Converter",
    description: "Convert units quickly and accurately.",
    icon: ArrowRight,
    color: "bg-orange-50 text-orange-600",
  },
  {
    id: "time",
    name: "Time Tools",
    description: "Timers, stopwatch and time utilities.",
    icon: Clock,
    color: "bg-indigo-50 text-indigo-600",
  },
];

export function App() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return tools;

    return tools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query)
    );
  }, [search]);

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-[#0f172a]">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/tools/about")}
              aria-label="About and updates"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100"
            >
            <img
              src="/icon/pockettools.svg"
              alt="PocketTools"
                className="h-10 w-10 rounded-xl object-contain shadow-sm"
            />
              <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white"><Settings size={11} /></span>
            </button>
            <Link to="/" className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                PocketTools
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Everyday tools, one place
              </p>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pb-12 sm:pt-12 lg:px-8">
        <section className="mx-auto mb-10 max-w-3xl text-center">
          <div className="mb-5 hidden items-center justify-center sm:flex">
            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
              Simple tools. Everyday productivity.
            </span>
          </div>

          <h2 className="hidden text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:block lg:text-5xl">
            Everything you need,
            <br />
            all in one place.
          </h2>

          <p className="mx-auto mt-5 hidden max-w-2xl text-base leading-7 text-slate-500 sm:block">
            A collection of simple and useful tools designed to make your
            everyday tasks easier. Fast, private and easy to use.
          </p>

          <div className="relative mx-auto mt-0 w-full max-w-xl sm:mt-8">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search for a tool..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 sm:h-14 sm:rounded-2xl sm:shadow-sm"
            />
          </div>
        </section>

        <nav aria-label="Quick links" className="mb-8 hidden gap-3 sm:flex">
          <Link to="/tools/favorites" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:border-indigo-200 hover:text-indigo-600"><Heart size={17} />Favorites</Link>
          <Link to="/tools/history" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:border-indigo-200 hover:text-indigo-600"><History size={17} />History</Link>
        </nav>

        <section>
          <div className="mb-4 flex items-center justify-between sm:mb-6">
            <div>
              <p className="hidden text-sm font-medium text-indigo-600 sm:block">
                EXPLORE
              </p>
              <h3 className="text-lg font-bold text-slate-900 sm:mt-1 sm:text-2xl">
                All tools
              </h3>
            </div>

            <span className="text-xs font-medium text-slate-400 sm:text-sm">
              {filteredTools.length} tools
            </span>
          </div>

          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {filteredTools.map((tool) => {
                const Icon = tool.icon;

                return (
                  <Link
                    key={tool.id}
                    to={`/tools/${tool.id}`}
                    className="group flex min-h-[112px] flex-col rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50 sm:min-h-[190px] sm:rounded-2xl sm:p-6"
                  >
                    <div className="mb-3 flex items-center justify-between sm:mb-5">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${tool.color}`}
                      >
                        <Icon size={21} strokeWidth={2} />
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="text-slate-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-indigo-500"
                      />
                    </div>

                    <h4 className="text-sm font-bold leading-snug text-slate-800 sm:text-base">
                      {tool.name}
                    </h4>

                    <p className="mt-2 hidden text-sm leading-6 text-slate-500 sm:block">
                      {tool.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <Search className="mx-auto mb-3 text-slate-400" size={28} />
              <p className="font-semibold text-slate-700">No tools found</p>
              <p className="mt-1 text-sm text-slate-500">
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

            <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/20 bg-white/10 lg:flex">
              <img src="/icon/pockettools.svg" alt="" className="h-16 w-16 rounded-2xl object-cover" />
            </div>
          </div>
        </section>
      </main>

      <footer className="hidden border-t border-slate-200 bg-white sm:block">
        <div className="mx-auto max-w-7xl px-6 py-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} PocketTools. Built for everyday use.
        </div>
      </footer>
      <MobileNav />
    </div>
  );
}
