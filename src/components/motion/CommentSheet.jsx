import { useEffect, useState } from "react";
import { addComment, fetchComments } from "../../lib/reactions";

export default function CommentSheet({ target, title = "Comments" }) {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", body: "" });

  useEffect(() => {
    let active = true;
    fetchComments(target).then((items) => {
      if (active) setRows(items);
    });
    return () => {
      active = false;
    };
  }, [target]);

  const submit = async (event) => {
    event.preventDefault();
    const next = await addComment(target, form);
    setRows(Array.isArray(next) ? next : []);
    setForm({ name: "", body: "" });
    setOpen(false);
  };

  return (
    <div className="csComments">
      <div className="csCommentsHead">
        <h3>{title}{rows.length ? ` · ${rows.length}` : ""}</h3>
        <button type="button" className="liquid is-line" onClick={() => setOpen(true)} data-cursor="hover">
          Leave a comment
        </button>
      </div>
      {rows.length ? (
        <ul className="csCommentList">
          {rows.slice(0, 8).map((row) => (
            <li key={row.id}>
              <strong>{row.name}</strong>
              <p>{row.body}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="csCommentEmpty">No comments yet. Be the first.</p>
      )}

      {open ? (
        <div className="wallModal" role="dialog" aria-modal="true" aria-labelledby="comment-form-title">
          <form className="wallForm" onSubmit={submit}>
            <h3 id="comment-form-title">Leave a comment</h3>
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
              Comment
              <textarea
                value={form.body}
                onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                maxLength={500}
                rows={4}
                required
                placeholder="Thoughts on this project?"
              />
            </label>
            <div className="wallFormActs">
              <button type="button" className="liquid is-line" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="liquid is-solid">Post</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
