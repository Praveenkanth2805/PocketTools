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
        <h2 className="mb-3 font-bold">Add a task</h2>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="What needs to be done?"
          className="w-full rounded-xl border p-3 text-sm"
        />

        <div className="mt-3 flex flex-wrap gap-3">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-xl border px-3 py-2 text-sm"
          >
            <option>Low</option>
            <option>Normal</option>
            <option>High</option>
          </select>

          <button
            onClick={addTask}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus size={16} />
            Add Task
          </button>
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-3 font-bold">
          Your tasks ({tasks.filter((task) => !task.done).length} remaining)
        </h2>

        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0"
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

              <span className="text-xs text-slate-500">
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