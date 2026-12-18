import { useEffect, useState } from "react";
import { Pin, Plus, Trash2, X } from "lucide-react";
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
    setEditorOpen(false);
  };

  const filtered = notes
    .filter((note) =>
      `${note.title} ${note.content}`.toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-5">
      <Panel>
        <button
          onClick={() => setEditorOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"
        >
          <Plus size={17} />
          Create a note
        </button>
      </Panel>

      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditorOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="note-editor-title" className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="note-editor-title" className="text-lg font-bold">Create a note</h2>
              <button onClick={() => setEditorOpen(false)} aria-label="Close note editor" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title" className="mb-3 w-full rounded-xl border p-3 text-sm" />
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your thoughts..." className="min-h-40 w-full rounded-xl border p-3 text-sm" />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setEditorOpen(false)} className="rounded-xl border px-4 py-3 text-sm font-semibold">Cancel</button>
              <button onClick={addNote} className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white">Save note</button>
            </div>
          </section>
        </div>
      )}

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search notes..."
        className="w-full border bg-white p-3 text-sm shadow-sm"
      />

      <div className="grid gap-3">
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
      </div>

      {!filtered.length && (
        <Panel><p className="py-4 text-center text-sm text-slate-500">{query ? "No notes match your search." : "No notes yet. Create one to get started."}</p></Panel>
      )}
    </div>
  );
}
