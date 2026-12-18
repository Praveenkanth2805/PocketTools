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
        {tools.map(([id, name]) => (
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
      </div>
    </Panel>
  );
}