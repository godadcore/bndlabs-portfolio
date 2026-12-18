import { useEffect, useRef, useState } from "react";
import {
  addWallNote,
  fetchWallNotes,
  toggleWallLike,
  updateWallNote,
  wallColors,
} from "../../lib/wall";

const COLOR_LABEL = {
  lilac: "Lilac",
  lime: "Lime",
  cyan: "Cyan",
  coral: "Coral",
  amber: "Amber",
  paper: "Paper",
};

export default function NoteWall() {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [notes, setNotes] = useState([]);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [form, setForm] = useState({ name: "", body: "", color: "lilac" });

  useEffect(() => {
    let active = true;
    fetchWallNotes().then((items) => {
      if (active) setNotes(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const clampZoom = (value) => Math.min(1.4, Math.max(0.7, Number(value.toFixed(2))));

  const onPointerDown = (event, note) => {
    if (event.button !== 0) return;
    const stage = stageRef.current;
    if (!stage) return;
    const box = stage.getBoundingClientRect();
    dragRef.current = {
      id: note.id,
      ox: ((event.clientX - box.left) / box.width) * 100 - note.x,
      oy: ((event.clientY - box.top) / box.height) * 100 - note.y,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const box = stage.getBoundingClientRect();
    const x = Math.min(78, Math.max(2, ((event.clientX - box.left) / box.width) * 100 - drag.ox));
    const y = Math.min(72, Math.max(2, ((event.clientY - box.top) / box.height) * 100 - drag.oy));
    setNotes((current) => current.map((note) => (
      note.id === drag.id ? { ...note, x, y } : note
    )));
  };

  const onPointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;
    const note = notes.find((item) => item.id === drag.id);
    if (note) setNotes(updateWallNote(note.id, { x: note.x, y: note.y }));
    dragRef.current = null;
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = await addWallNote(form);
    setNotes(Array.isArray(next) ? next : []);
    setForm({ name: "", body: "", color: form.color });
    setOpen(false);
  };

  const center = () => {
    setZoom(1);
    stageRef.current?.scrollTo?.({ left: 0, top: 0, behavior: "smooth" });
  };

  const randomNote = () => {
    if (!notes.length || !stageRef.current) return;
    const pick = notes[Math.floor(Math.random() * notes.length)];
    const stage = stageRef.current;
    const box = stage.getBoundingClientRect();
    stage.scrollTo({
      left: Math.max(0, (pick.x / 100) * stage.scrollWidth - box.width / 2),
      top: Math.max(0, (pick.y / 100) * stage.scrollHeight - box.height / 2),
      behavior: "smooth",
    });
  };

  return (
    <section className="aboutWall" aria-labelledby="wall-title">
      <div className="aboutSecHead">
        <p className="meta">The wall</p>
        <h2 id="wall-title">Leave a note on my wall.</h2>
        <p className="aboutWallLede">
          Every note here was left by someone who visited. Write yours, pick a color, stick it anywhere.
        </p>
        <button type="button" className="liquid is-solid" onClick={() => setOpen(true)} data-cursor="hover">
          Write a note
        </button>
      </div>

      <div className="wallToolbar" role="toolbar" aria-label="Wall controls">
        <button type="button" className="liquid is-line" onClick={() => setZoom((z) => clampZoom(z - 0.1))} data-cursor="hover">
          Zoom out
        </button>
        <span className="wallZoom">{Math.round(zoom * 100)}%</span>
        <button type="button" className="liquid is-line" onClick={() => setZoom((z) => clampZoom(z + 0.1))} data-cursor="hover">
          Zoom in
        </button>
        <button type="button" className="liquid is-line" onClick={center} data-cursor="hover">
          Back to the middle
        </button>
        <button type="button" className="liquid is-line" onClick={randomNote} data-cursor="hover">
          Random note
        </button>
      </div>

      <div className="wallStageWrap">
        <div
          ref={stageRef}
          className="wallStage"
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="wallCanvas" style={{ transform: `scale(${zoom})` }}>
            {notes.map((note) => (
              <article
                key={note.id}
                className={`wallNote is-${note.color}${note.liked ? " is-liked" : ""}`}
                style={{ left: `${note.x}%`, top: `${note.y}%`, width: note.w }}
                onPointerDown={(event) => {
                  if (event.target.closest("button")) return;
                  onPointerDown(event, note);
                }}
              >
                <p>{note.body}</p>
                <footer>
                  <b>{note.name}</b>
                  <button
                    type="button"
                    aria-label={note.liked ? "Unlike note" : "Like note"}
                    aria-pressed={Boolean(note.liked)}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      setNotes(toggleWallLike(note.id));
                    }}
                  >
                    ♥ {note.likedCount ? note.likedCount : ""}
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </div>
        <p className="wallHint">Drag to place · ♥ to appreciate</p>
      </div>

      {open ? (
        <div className="wallModal" role="dialog" aria-modal="true" aria-labelledby="wall-form-title">
          <form className="wallForm" onSubmit={submit}>
            <h3 id="wall-form-title">Write a note</h3>
            <label>
              Name
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                maxLength={40}
                placeholder="Your name"
              />
            </label>
            <label>
              Note
              <textarea
                value={form.body}
                onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                maxLength={280}
                rows={4}
                required
                placeholder="Say hi, leave feedback, or share what you’re building."
              />
            </label>
            <fieldset>
              <legend>Color</legend>
              <div className="wallColors">
                {wallColors().map((color) => (
                  <label key={color} className={`wallSwatch is-${color}`}>
                    <input
                      type="radio"
                      name="wall-color"
                      value={color}
                      checked={form.color === color}
                      onChange={() => setForm((current) => ({ ...current, color }))}
                    />
                    <span>{COLOR_LABEL[color]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="wallFormActs">
              <button type="button" className="liquid is-line" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="liquid is-solid">
                Stick it
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}
