import { useState } from "react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

export function HistoryPage() {
  const [history, setHistory] = useState<string[]>(() =>
    getSaved(STORAGE_KEYS.history, [])
  );

  const clear = () => {
    setHistory([]);
    save(STORAGE_KEYS.history, []);
  };

  return (
    <Panel>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold">Recent activity</h2>

        <button
          onClick={clear}
          className="text-xs font-semibold text-rose-600"
        >
          Clear history
        </button>
      </div>

      {history.map((item, index) => (
        <p
          key={`${item}-${index}`}
          className="break-all border-b py-3 text-sm last:border-0"
        >
          {item}
        </p>
      ))}

      {!history.length && (
        <p className="text-sm text-slate-500">
          No recent activity yet.
        </p>
      )}
    </Panel>
  );
}