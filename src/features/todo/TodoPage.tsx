import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

type Task = {
  id: number;
  title: string;
  priority: string;
  done: boolean;
};

export function TodoPage() {
  const [tasks, setTasks] = useState<Task[]>(() =>
    getSaved(STORAGE_KEYS.tasks, [])
  );
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Normal");

  useEffect(() => {
    save(STORAGE_KEYS.tasks, tasks);
  }, [tasks]);

  const addTask = () => {
    if (!title.trim()) return;

    setTasks((current) => [
      {
        id: Date.now(),
        title: title.trim(),
        priority,
        done: false,
      },
      ...current,
    ]);

    setTitle("");
  };

  return (
    <div className="space-y-5">
      <Panel>
        <h2 className="mb-1 font-bold">Quick add</h2>
        <p className="mb-4 text-sm text-slate-500">Capture a task and choose its priority.</p>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="What needs to be done?"
          className="w-full border p-3 text-sm"
        />

        <div className="mt-3 flex flex-wrap gap-3">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Task priority"
            className="min-w-32 border px-3 py-2 text-sm"
          >
            <option>Low</option>
            <option>Normal</option>
            <option>High</option>
          </select>

          <button
            onClick={addTask}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:flex-none"
          >
            <Plus size={16} />
            Add Task
          </button>
        </div>
      </Panel>

      <Panel>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-bold">Your tasks</h2>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{tasks.filter((task) => !task.done).length} remaining</span>
        </div>

        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3 transition hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={task.done}
                onChange={() =>
                  setTasks((current) =>
                    current.map((item) =>
                      item.id === task.id
                        ? { ...item, done: !item.done }
                        : item
                    )
                  )
                }
              />

              <span
                className={`flex-1 text-sm ${
                  task.done ? "text-slate-400 line-through" : ""
                }`}
              >
                {task.title}
              </span>

              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${task.priority === "High" ? "bg-rose-50 text-rose-700" : task.priority === "Low" ? "bg-slate-100 text-slate-600" : "bg-blue-50 text-blue-700"}`}>
                {task.priority}
              </span>

              <button
                aria-label="Delete task"
                onClick={() =>
                  setTasks((current) =>
                    current.filter((item) => item.id !== task.id)
                  )
                }
              >
                <Trash2 size={16} className="text-rose-500" />
              </button>
            </div>
          ))}

          {!tasks.length && (
            <p className="text-sm text-slate-500">No tasks yet.</p>
          )}
        </div>
      </Panel>
    </div>
  );
}
