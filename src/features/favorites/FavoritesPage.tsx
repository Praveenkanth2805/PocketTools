import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Plus, ArrowUpRight, Calculator, QrCode, FileText, CheckSquare, LockKeyhole, Type, ArrowRight, Clock, Receipt } from "lucide-react";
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

  return (
    <Panel>
      <h2 className="mb-4 font-bold">Your favorite tools</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {tools.filter(({ id }) => favorites.includes(id)).map(({ id, name, icon: Icon, color }) => (
          <article key={id} className="rounded-2xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:shadow-sm">
            <button onClick={() => navigate(`/tools/${id}`)} className="flex w-full items-center gap-3 text-left">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon size={21} /></span>
              <span className="min-w-0 flex-1 font-semibold text-slate-800">{name}</span>
              <ArrowUpRight size={17} className="text-slate-400" />
            </button>
            <button onClick={() => toggle(id)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-100 px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50">
              <Heart size={16} className="fill-rose-500" /> Remove favorite
            </button>
          </article>
        ))}
        {!favorites.length && <p className="col-span-full rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">No favorites yet. Add a tool below to keep it close.</p>}
      </div>
      <h3 className="mb-3 mt-6 font-semibold">Add tools</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {tools.filter(({ id }) => !favorites.includes(id)).map(({ id, name, icon: Icon, color }) => (
          <article key={id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon size={21} /></span>
              <span className="font-semibold text-slate-800">{name}</span>
            </div>
            <button onClick={() => toggle(id)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100">
              <Plus size={16} /> Add to favorites
            </button>
          </article>
        ))}
      </div>
    </Panel>
  );
}
