import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

const tools = [
  ["qr", "QR Tools"],
  ["notes", "Notes"],
  ["todo", "To-do List"],
  ["calculator", "Calculator"],
  ["password", "Password Generator"],
  ["text", "Text Tools"],
  ["converter", "Unit Converter"],
  ["time", "Time Tools"],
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

      <div className="space-y-2">
        {tools.filter(([id]) => favorites.includes(id)).map(([id, name]) => (
          <div
            key={id}
            className="flex items-center justify-between rounded-xl border p-3"
          >
            <button
              onClick={() => navigate(`/tools/${id}`)}
              className="flex-1 text-left text-sm font-semibold"
            >
              {name}
            </button>

            <button
              onClick={() => toggle(id)}
              aria-label="Toggle favorite"
            >
              <Heart
                size={18}
                className={
                  favorites.includes(id)
                    ? "fill-rose-500 text-rose-500"
                    : "text-slate-400"
                }
              />
            </button>
          </div>
        ))}
        {!favorites.length && <p className="py-6 text-center text-sm text-slate-500">No favorites yet. Add tools here to reach them quickly.</p>}
      </div>
      <h3 className="mb-3 mt-6 font-semibold">Add tools</h3>
      <div className="space-y-2">
        {tools.filter(([id]) => !favorites.includes(id)).map(([id, name]) => (
          <div key={id} className="flex items-center justify-between rounded-xl border p-3">
            <span className="text-sm font-medium">{name}</span>
            <button onClick={() => toggle(id)} className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-semibold text-indigo-600">Add</button>
          </div>
        ))}
      </div>
    </Panel>
  );
}
