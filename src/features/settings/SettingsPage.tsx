import { useState } from "react";
import { Database, Palette, Trash2 } from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { STORAGE_KEYS } from "../../services/storage/local-storage";

export function SettingsPage() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem(STORAGE_KEYS.theme) || "system"
  );

  const change = (value: string) => {
    setTheme(value);
    localStorage.setItem(STORAGE_KEYS.theme, value);
  };

  const clearData = () => {
    if (!window.confirm("Delete all PocketTools local data? This cannot be undone.")) {
      return;
    }

    [
      STORAGE_KEYS.notes,
      STORAGE_KEYS.tasks,
      STORAGE_KEYS.favorites,
      STORAGE_KEYS.history,
    ].forEach((key) => localStorage.removeItem(key));

    window.location.reload();
  };

  return (
    <Panel>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Palette size={21} /></span>
        <div><h2 className="font-bold">Appearance</h2><p className="text-xs text-slate-500">Personalize your PocketTools experience.</p></div>
      </div>

      <label className="mb-2 block text-sm">Theme</label>

      <select
        value={theme}
        onChange={(e) => change(e.target.value)}
        className="w-full border p-3 text-sm"
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2"><Database size={17} className="text-slate-400" /><h2 className="font-bold">Local data</h2></div>

        <p className="mt-1 text-sm text-slate-500">
          Your notes, tasks and preferences are stored on this device.
        </p>

        <button
          onClick={clearData}
          className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
        >
          <Trash2 size={16} />
          Clear local data
        </button>
      </div>
    </Panel>
  );
}
