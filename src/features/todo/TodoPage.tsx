
import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

type Task = {
  id: number;
  title: string;
  priority: string;
  done: boolean;
};

type Filter = "All" | "Pending" | "Completed";

export function TodoPage() {
  const [tasks, setTasks] = useState<Task[]>(() =>
    getSaved(STORAGE_KEYS.tasks, [])
  );
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("All");

  useEffect(() => {
    save(STORAGE_KEYS.tasks, tasks);
  }, [tasks]);

  const resetForm = () => {
    setTitle("");
    setPriority("Normal");
    setEditingId(null);
    setIsOpen(false);
  };

  const addTask = () => {
    if (!title.trim()) return;

    if (editingId !== null) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId
            ? { ...task, title: title.trim(), priority }
            : task
        )
      );
    } else {
      setTasks((current) => [
        {
          id: Date.now(),
          title: title.trim(),
          priority,
          done: false,
        },
        ...current,
      ]);
    }

    resetForm();
  };

  const editTask = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setPriority(task.priority);
    setIsOpen(true);
  };

const deleteTask = () => {
  if (deleteId === null) return;

  setTasks((current) => current.filter((task) => task.id !== deleteId));
  setDeleteId(null);
};

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;

  const filteredTasks = tasks.filter((task) => {
    if (filter === "Pending") return !task.done;
    if (filter === "Completed") return task.done;
    return true;
  });

  return (
    <div className="space-y-5 pb-20">
      <Panel>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">Task overview</h2>
            <p className="mt-1 text-sm text-slate-500">
              Keep track of your daily tasks.
            </p>
          </div>
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Total</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{tasks.length}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <p className="text-xs text-amber-700">Pending</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">{remaining}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="text-xs text-emerald-700">Completed</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{completed}</p>
          </div>
        </div>

        {tasks.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs text-slate-500">
              <span>Completion progress</span>
              <span>{Math.round((completed / tasks.length) * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${(completed / tasks.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </Panel>

      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">My tasks</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredTasks.length} tasks
            </p>
          </div>

          <div className="flex rounded-lg bg-slate-100 p-1">
            {(["All", "Pending", "Completed"] as Filter[]).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
  filter === item
    ? "bg-white text-indigo-600 shadow-sm"
    : "text-slate-500 hover:text-slate-800"
}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                task.done
                  ? "border-slate-100 bg-slate-50/70"
                  : "border-slate-100 hover:border-indigo-200 hover:bg-slate-50"
              }`}
            >
              <button
                onClick={() => toggleTask(task.id)}
                aria-label={task.done ? "Mark pending" : "Mark completed"}
                className={`shrink-0 ${
                  task.done ? "text-emerald-500" : "text-slate-300 hover:text-indigo-600"
                }`}
              >
                {task.done ? <CheckCircle2 size={21} /> : <Circle size={21} />}
              </button>

              <div className="min-w-0 flex-1">
                <p className={`break-words text-sm font-medium ${
                  task.done ? "text-slate-400 line-through" : "text-slate-800"
                }`}>
                  {task.title}
                </p>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  task.priority === "High"
                    ? "bg-rose-50 text-rose-600"
                    : task.priority === "Low"
                      ? "bg-slate-100 text-slate-500"
                      : "bg-blue-50 text-blue-600"
                }`}>
                  {task.priority}
                </span>
              </div>

              <button
                onClick={() => editTask(task)}
                aria-label="Edit task"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <Pencil size={16} />
              </button>

<button
  onClick={() => setDeleteId(task.id)}
  aria-label="Delete task"
  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
>
  <Trash2 size={15} />
</button>
            </div>
          ))}

          {filteredTasks.length === 0 && (
            <div className="py-12 text-center">
              <ClipboardList size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">
                {tasks.length === 0 ? "No tasks yet" : `No ${filter.toLowerCase()} tasks`}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {tasks.length === 0
                  ? "Click the + button to create your first task."
                  : "Your tasks will appear here."}
              </p>
            </div>
          )}
        </div>
      </Panel>

      <button
        onClick={() => {
          setEditingId(null);
          setTitle("");
          setPriority("Normal");
          setIsOpen(true);
        }}
        aria-label="Add new task"
        className="fixed bottom-24 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition hover:scale-105 hover:bg-indigo-700 active:scale-95"
      >
        <Plus size={26} />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) resetForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 id="task-modal-title" className="text-lg font-bold text-slate-900">
                  {editingId !== null ? "Edit task" : "Create task"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingId !== null ? "Update your task details." : "Add a new task to your list."}
                </p>
              </div>
              <button
                onClick={resetForm}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addTask();
              }}
            >
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Task title
              </label>
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              <label className="mb-2 mt-4 block text-sm font-semibold text-slate-700">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </select>

<div className="mt-5 flex justify-end gap-2">
  <button
    type="button"
    onClick={resetForm}
    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
  >
    Cancel
  </button>

  <button
    type="submit"
    disabled={!title.trim()}
    className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <Check size={14} />
    {editingId !== null ? "Save changes" : "Create task"}
  </button>
</div>
            </form>
          </div>
        </div>
      )}

      {deleteId !== null && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-2xl"
    >
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
        <Trash2 size={19} />
      </div>

      <h2 id="delete-modal-title" className="font-bold text-slate-900">
        Delete task?
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Are you sure you want to delete this task? This action cannot be undone.
      </p>

      <div className="mt-5 flex justify-end gap-2">
        <button
          onClick={() => setDeleteId(null)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          onClick={deleteTask}
          className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}
