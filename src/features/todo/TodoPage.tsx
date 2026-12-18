import { useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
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
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    save(STORAGE_KEYS.tasks, tasks);
  }, [tasks]);

  const addTask = () => {
    if (!title.trim()) return;

    if (editingId !== null) {
      setTasks((current) => current.map((task) => task.id === editingId
        ? { ...task, title: title.trim(), priority }
        : task));
      setEditingId(null);
    } else {
      setTasks((current) => [{ id: Date.now(), title: title.trim(), priority, done: false }, ...current]);
    }

    setTitle("");
    setPriority("Normal");
  };

  const editTask = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setPriority(task.priority);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setPriority("Normal");
  };

  return (
    <div className="space-y-5">
      <Panel>
        <h2 className="mb-1 font-bold">{editingId === null ? "Quick add" : "Edit task"}</h2>
        <p className="mb-4 text-sm text-slate-500">{editingId === null ? "Capture a task and choose its priority." : "Update the task details below."}</p>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="What needs to be done?"
          className="w-full border p-3 text-sm"
        />

        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Task priority"
            className="col-span-2 min-w-32 border px-3 py-3 text-sm sm:col-span-1 sm:py-2"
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
            {editingId === null ? "Add Task" : "Save changes"}
          </button>
          {editingId !== null && <button onClick={cancelEdit} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100">Cancel</button>}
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
                className="h-5 w-5 shrink-0"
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
                className={`min-w-0 flex-1 break-words text-sm ${
                  task.done ? "text-slate-400 line-through" : ""
                }`}
              >
                {task.title}
              </span>

              <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold sm:px-2.5 sm:text-[11px] ${task.priority === "High" ? "bg-rose-50 text-rose-700" : task.priority === "Low" ? "bg-slate-100 text-slate-600" : "bg-blue-50 text-blue-700"}`}>
                {task.priority}
              </span>

              <button aria-label={`Edit ${task.title}`} onClick={() => editTask(task)} className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600">
                <Pencil size={16} />
              </button>

              <button
                aria-label="Delete task"
                onClick={() => {
                  if (editingId === task.id) cancelEdit();
                  setTasks((current) => current.filter((item) => item.id !== task.id));
                }}
                className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg hover:bg-rose-50"
              >
                <Trash2 size={16} className="text-rose-500" />
              </button>
            </div>
          ))}

          {!tasks.length && (
            <div className="rounded-xl bg-slate-50 px-4 py-8 text-center"><Check size={24} className="mx-auto mb-2 text-slate-300" /><p className="text-sm text-slate-500">No tasks yet. Add one above to get started.</p></div>
          )}
        </div>
      </Panel>
    </div>
  );
}
