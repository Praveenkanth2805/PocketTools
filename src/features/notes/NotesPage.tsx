import { useEffect, useState } from "react";
import { Pin, Plus, Trash2 } from "lucide-react";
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

  useEffect(() => {
    save(STORAGE_KEYS.notes, notes);
  }, [notes]);

  const addNote = () => {
    if (!title.trim() && !content.trim()) return;

    setNotes((current) => [
      {
        id: Date.now(),
        title: title.trim() || "Untitled",
        content,
        pinned: false,
      },
      ...current,
    ]);

    setTitle("");
    setContent("");
  };

  const filtered = notes
    .filter((note) =>
      `${note.title} ${note.content}`.toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-5">
      <Panel>
        <h2 className="mb-3 font-bold">Create a note</h2>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          className="mb-3 w-full rounded-xl border p-3 text-sm"
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your thoughts..."
          className="min-h-28 w-full rounded-xl border p-3 text-sm"
        />

        <button
          onClick={addNote}
          className="mt-3 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"
        >
          <Plus size={17} />
          Add Note
        </button>
      </Panel>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search notes..."
        className="w-full rounded-xl border bg-white p-3 text-sm"
      />

      {filtered.map((note) => (
        <Panel key={note.id}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-bold">{note.title}</h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">
                {note.content}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                aria-label="Pin note"
                onClick={() =>
                  setNotes((current) =>
                    current.map((item) =>
                      item.id === note.id
                        ? { ...item, pinned: !item.pinned }
                        : item
                    )
                  )
                }
              >
                <Pin
                  size={17}
                  className={note.pinned ? "text-indigo-600" : "text-slate-400"}
                />
              </button>

              <button
                aria-label="Delete note"
                onClick={() =>
                  setNotes((current) =>
                    current.filter((item) => item.id !== note.id)
                  )
                }
              >
                <Trash2 size={17} className="text-rose-500" />
              </button>
            </div>
          </div>
        </Panel>
      ))}

      {!filtered.length && (
        <p className="py-8 text-center text-sm text-slate-500">
          No notes found.
        </p>
      )}
    </div>
  );
}