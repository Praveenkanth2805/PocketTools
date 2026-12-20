
import { useEffect, useState } from "react";
import {
  Check,
  FileText,
  Pencil,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

type Note = {
  id: number;
  title: string;
  content: string;
  pinned: boolean;
};

export function NotesPage() {
  const [notes, setNotes] = useState<Note[]>(() =>
    getSaved(STORAGE_KEYS.notes, [])
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    save(STORAGE_KEYS.notes, notes);
  }, [notes]);

  const resetEditor = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setEditorOpen(false);
  };

  const openCreate = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setEditorOpen(true);
  };

  const openEdit = (note: Note) => {
    setEditingId(note.id);
    setTitle(note.title === "Untitled" ? "" : note.title);
    setContent(note.content);
    setEditorOpen(true);
  };

  const saveNote = () => {
    if (!title.trim() && !content.trim()) return;

    if (editingId !== null) {
      setNotes((current) =>
        current.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: title.trim() || "Untitled",
                content,
              }
            : note
        )
      );
    } else {
      setNotes((current) => [
        {
          id: Date.now(),
          title: title.trim() || "Untitled",
          content,
          pinned: false,
        },
        ...current,
      ]);
    }

    resetEditor();
  };

  const deleteNote = () => {
    if (deleteId === null) return;

    setNotes((current) => current.filter((note) => note.id !== deleteId));
    setDeleteId(null);
  };

  const filtered = notes
    .filter((note) =>
      `${note.title} ${note.content}`
        .toLowerCase()
        .includes(query.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const pinnedCount = notes.filter((note) => note.pinned).length;

  return (
    <div className="space-y-5 pb-20">
      <Panel>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">My notes</h2>
            <p className="mt-1 text-sm text-slate-500">
              Capture your thoughts and important information.
            </p>
          </div>
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <FileText size={22} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Total notes</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {notes.length}
            </p>
          </div>
          <div className="rounded-xl bg-indigo-50 p-3">
            <p className="text-xs text-indigo-600">Pinned</p>
            <p className="mt-1 text-2xl font-bold text-indigo-700">
              {pinnedCount}
            </p>
          </div>
        </div>
      </Panel>

      <Panel>
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </Panel>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">All notes</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filtered.length} {filtered.length === 1 ? "note" : "notes"}
            </p>
          </div>
        </div>

        {filtered.map((note) => (
          <Panel key={note.id}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="break-words text-sm font-bold text-slate-900">
                    {note.title}
                  </h3>
                  {note.pinned && (
                    <Pin
                      size={13}
                      className="shrink-0 fill-indigo-100 text-indigo-600"
                    />
                  )}
                </div>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                  {note.content}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() =>
                    setNotes((current) =>
                      current.map((item) =>
                        item.id === note.id
                          ? { ...item, pinned: !item.pinned }
                          : item
                      )
                    )
                  }
                  aria-label={note.pinned ? "Unpin note" : "Pin note"}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-indigo-50 ${
                    note.pinned
                      ? "text-indigo-600"
                      : "text-slate-400 hover:text-indigo-600"
                  }`}
                >
                  <Pin size={15} />
                </button>

                <button
                  onClick={() => openEdit(note)}
                  aria-label="Edit note"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Pencil size={15} />
                </button>

                <button
                  onClick={() => setDeleteId(note.id)}
                  aria-label="Delete note"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </Panel>
        ))}

        {!filtered.length && (
          <Panel>
            <div className="py-10 text-center">
              <FileText
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="text-sm font-semibold text-slate-600">
                {query ? "No matching notes" : "No notes yet"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {query
                  ? "Try searching with another keyword."
                  : "Click the + button to create your first note."}
              </p>
            </div>
          </Panel>
        )}
      </div>

      <button
        onClick={openCreate}
        aria-label="Create a note"
        className="fixed bottom-24 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-95"
      >
        <Plus size={21} />
      </button>

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) resetEditor();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-editor-title"
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2
                  id="note-editor-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {editingId !== null ? "Edit note" : "Create a note"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingId !== null
                    ? "Update your note details."
                    : "Write down your thoughts."}
                </p>
              </div>

              <button
                onClick={resetEditor}
                aria-label="Close editor"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Title
            </label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title"
              className="mb-4 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your thoughts..."
              className="min-h-40 w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={resetEditor}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={saveNote}
                disabled={!title.trim() && !content.trim()}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Check size={14} />
                {editingId !== null ? "Save changes" : "Save note"}
              </button>
            </div>
          </section>
        </div>
      )}

      {deleteId !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-note-title"
            className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-2xl"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <Trash2 size={19} />
            </div>

            <h2
              id="delete-note-title"
              className="font-bold text-slate-900"
            >
              Delete note?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Are you sure you want to delete this note? This action cannot be undone.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setDeleteId(null)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={deleteNote}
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
