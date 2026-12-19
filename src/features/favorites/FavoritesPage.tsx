
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  Plus,
  ArrowUpRight,
  Calculator,
  QrCode,
  FileText,
  CheckSquare,
  LockKeyhole,
  Type,
  ArrowRight,
  Clock,
  Receipt,
} from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

const tools = [
  { id: "qr", name: "QR Tools", icon: QrCode, color: "bg-blue-50 text-blue-600" },
  { id: "notes", name: "Notes", icon: FileText, color: "bg-amber-50 text-amber-600" },
  { id: "todo", name: "To-do List", icon: CheckSquare, color: "bg-emerald-50 text-emerald-600" },
  { id: "calculator", name: "Calculator", icon: Calculator, color: "bg-violet-50 text-violet-600" },
  { id: "password", name: "Password Generator", icon: LockKeyhole, color: "bg-rose-50 text-rose-600" },
  { id: "text", name: "Text Tools", icon: Type, color: "bg-cyan-50 text-cyan-600" },
  { id: "bill-splitter", name: "Bill Splitter", icon: Receipt, color: "bg-fuchsia-50 text-fuchsia-600" },
  { id: "converter", name: "Unit Converter", icon: ArrowRight, color: "bg-orange-50 text-orange-600" },
  { id: "time", name: "Time Tools", icon: Clock, color: "bg-indigo-50 text-indigo-600" },
];

export function FavoritesPage() {
  const [favorites, setFavorites] = useState<string[]>(() =>
    getSaved(STORAGE_KEYS.favorites, [])
  );

  const navigate = useNavigate();

  const toggle = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];

    setFavorites(next);
    save(STORAGE_KEYS.favorites, next);
  };

  const favoriteTools = tools.filter(({ id }) => favorites.includes(id));
  const availableTools = tools.filter(({ id }) => !favorites.includes(id));

  return (
    <Panel>
      <div className="mb-4 flex items-center justify-between sm:mb-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Your favorite tools
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {favoriteTools.length} saved tools
          </p>
        </div>
        <Heart size={19} className="text-rose-500 sm:size-5" />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3">
        {favoriteTools.map(({ id, name, icon: Icon, color }) => (
          <article
            key={id}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-indigo-200 hover:shadow-sm sm:rounded-2xl sm:p-4"
          >
            <button
              onClick={() => navigate(`/tools/${id}`)}
              className="flex w-full min-w-0 items-center gap-2 text-left sm:gap-3"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 sm:rounded-xl ${color}`}
              >
                <Icon size={19} />
              </span>

              <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-800 sm:text-sm">
                {name}
              </span>

              <ArrowUpRight
                size={15}
                className="hidden shrink-0 text-slate-400 sm:block"
              />
            </button>

            <button
              onClick={() => toggle(id)}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-100 px-2 py-2 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-[0.98] sm:mt-3 sm:rounded-xl sm:py-2.5 sm:text-sm"
            >
              <Heart size={14} className="fill-rose-500" />
              Remove
            </button>
          </article>
        ))}

        {!favorites.length && (
          <p className="col-span-full rounded-xl bg-slate-50 px-3 py-6 text-center text-xs text-slate-500 sm:rounded-2xl sm:px-4 sm:py-8 sm:text-sm">
            No favorites yet. Add a tool below to keep it close.
          </p>
        )}
      </div>

      <div className="mb-3 mt-6 flex items-center justify-between sm:mb-4 sm:mt-7">
        <h3 className="text-sm font-bold text-slate-900 sm:text-base">
          Add tools
        </h3>
        <span className="text-xs text-slate-400">
          {availableTools.length} available
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3">
        {availableTools.map(({ id, name, icon: Icon, color }) => (
          <article
            key={id}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 sm:rounded-2xl sm:p-4"
          >
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 sm:rounded-xl ${color}`}
              >
                <Icon size={19} />
              </span>
              <span className="min-w-0 truncate text-xs font-semibold text-slate-800 sm:text-sm">
                {name}
              </span>
            </div>

            <button
              onClick={() => toggle(id)}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-50 px-2 py-2 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 active:scale-[0.98] sm:mt-3 sm:rounded-xl sm:py-2.5 sm:text-sm"
            >
              <Plus size={14} />
              Add favorite
            </button>
          </article>
        ))}
      </div>
    </Panel>
  );
}
