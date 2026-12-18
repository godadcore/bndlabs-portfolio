import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import OptimizedImage from "../shared/OptimizedImage";
import BookCallLink from "../calendly/BookCallLink";
import { projectImage } from "../../lib/media";
import { addComment, fetchReactionMaps, toggleLike } from "../../lib/reactions";
import { SITE_URL } from "../../lib/site";
import SectionDivider from "./SectionDivider";
import ShareSheet from "./ShareSheet";
import { clipSource, plain, projectTag, selectedProjects } from "./picks";

const HOLD_MS = 9000;

export default function WorkCarousel({ projects }) {
  const picks = useMemo(() => selectedProjects(projects), [projects]);
  const reduced = useReducedMotion();
  const count = picks.length;
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState({});
  const [likeCounts, setLikeCounts] = useState({});
  const [shareOpen, setShareOpen] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [comments, setComments] = useState({});
  const [draft, setDraft] = useState({ name: "", text: "" });
  const [nudge, setNudge] = useState(0);
  const [ready, setReady] = useState(true);
  const [holdKey, setHoldKey] = useState(0);
  const drag = useRef({ x: 0, active: false });
  const advancing = useRef(false);

  useEffect(() => {
    let active = true;
    fetchReactionMaps().then((stored) => {
      if (!active) return;
      setLiked(stored.likes || {});
      setLikeCounts(stored.counts || {});
      setComments(stored.comments || {});
    });
    return () => {
      active = false;
    };
  }, []);

  const go = (delta) => {
    if ((!ready && !reduced) || advancing.current || count < 2) return;
    advancing.current = true;
    setIndex((value) => (value + delta + count) % count);
    window.setTimeout(() => {
      advancing.current = false;
    }, 500);
  };
  const active = picks[index];

  useEffect(() => {
    setReady(true);
    setHoldKey((value) => value + 1);
    advancing.current = false;
  }, [index]);

  useEffect(() => {
    if (reduced || count < 2) return undefined;
    const clip = clipSource(picks[index]);
    if (clip) return undefined;
    if (!ready) return undefined;
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % count);
    }, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [index, count, reduced, picks, ready, holdKey]);

  if (!count) return null;

  const shareUrl = `${SITE_URL}/work/${active.slug}`;
  const isLiked = Boolean(liked[active.slug]);
  const likeCount = Number(likeCounts[active.slug] || (isLiked ? 1 : 0));
  const commentTotal = (comments[active.slug] || []).length;
  const activeClip = clipSource(active);

  return (
    <section className="workBand" id="work" data-section-end aria-labelledby="selected-title">
      <div className="mercyShell selectedHead is-stack">
        <span className="casePill">Case study</span>
        <div className="selectedRow">
          <h2 id="selected-title">Selected work</h2>
          <BookCallLink className="liquid is-line talkDesk">Let’s talk</BookCallLink>
        </div>
      </div>
      <div className="workCarousel">
        <div
          className="workCarouselStage"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") go(-1);
            if (event.key === "ArrowRight") go(1);
          }}
          onPointerDown={(event) => {
            // Don't steal clicks from like / comment / share / links.
            if (event.target.closest("button, a, input, textarea, label")) return;
            drag.current = { x: event.clientX, active: true };
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!drag.current.active) return;
            setNudge(event.clientX - drag.current.x);
          }}
          onPointerUp={(event) => {
            if (!drag.current.active) return;
            const delta = event.clientX - drag.current.x;
            drag.current.active = false;
            setNudge(0);
            if (delta > 48) go(-1);
            else if (delta < -48) go(1);
          }}
          onPointerCancel={() => {
            drag.current.active = false;
            setNudge(0);
          }}
        >
          {picks.map((project, item) => {
            let offset = item - index;
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;
            const away = Math.abs(offset);
            if (away > 2) return null;
            const clip = offset === 0 ? clipSource(project) : "";
            const scale = offset === 0 ? 1 : offset === 1 || offset === -1 ? 0.78 : 0.64;
            return (
              <article
                key={project.slug}
                className={`workSlide${offset === 0 ? " is-center" : ""}${away === 2 ? " is-far" : ""}`}
                style={{
                  transform: `translate3d(calc(-50% + ${(offset * 96) + (nudge / 12)}%), 0, 0) scale(${scale})`,
                  zIndex: 5 - away,
                  opacity: away === 2 ? 0.32 : away === 1 ? 0.78 : 1,
                }}
              >
                <Link to={`/work/${project.slug}`}>
                  <figure className="shot">
                    <span>
                      {clip ? (
                        <video
                          key={clip}
                          src={clip}
                          muted
                          playsInline
                          autoPlay={!reduced}
                          onLoadStart={() => setReady(false)}
                          onCanPlay={() => setReady(true)}
                          onEnded={() => {
                            setReady(true);
                            go(1);
                          }}
                          onError={() => {
                            setReady(true);
                            go(1);
                          }}
                        />
                      ) : (
                        <OptimizedImage src={projectImage(project)} alt={plain(project.title)} />
                      )}
                    </span>
                  </figure>
                </Link>
                {offset === 0 ? (
                  <div className="slideMetaCard">
                    <div className="slideMetaCopy">
                      <p className="meta">{projectTag(project)}</p>
                      <h3>{plain(project.title)}</h3>
                    </div>
                    <div className="slideActs">
                      <button
                        type="button"
                        aria-label={isLiked ? "Unlike" : "Like"}
                        aria-pressed={isLiked}
                        className={`lkBtn${isLiked ? " is-on" : ""}`}
                        onClick={() => {
                          const state = toggleLike(project.slug);
                          setLiked((map) => ({ ...map, [project.slug]: state.liked }));
                          setLikeCounts((map) => ({ ...map, [project.slug]: state.count }));
                          fetchReactionMaps().then((stored) => {
                            setLiked(stored.likes || {});
                            setLikeCounts(stored.counts || {});
                            setComments(stored.comments || {});
                          });
                        }}
                      >
                        <i className={isLiked ? "fi fi-ss-heart" : "fi fi-rs-heart"} />
                        <span>{likeCount}</span>
                      </button>
                      <button type="button" aria-label="Comment" className="lkBtn" onClick={() => setCommentOpen(true)}>
                        <i className="fi fi-rs-comment" />
                        <span>{commentTotal}</span>
                      </button>
                      <button type="button" aria-label="Share" className="lkBtn shareBtn" onClick={() => setShareOpen(true)}>
                        <i className="fi fi-rs-paper-plane" />
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
        <div className="carCtrl" style={{ "--dur": `${activeClip ? HOLD_MS : HOLD_MS}ms` }}>
          <div className="workDots" role="tablist" aria-label="Case studies" key={holdKey}>
            {picks.map((project, item) => (
              <button
                key={project.slug}
                type="button"
                role="tab"
                aria-selected={item === index}
                aria-label={`Show ${plain(project.title)}`}
                className={item === index ? "is-on" : ""}
                onClick={() => {
                  if (ready || reduced) setIndex(item);
                }}
              />
            ))}
          </div>
          <div className="workArrows">
            <button type="button" aria-label="Previous case study" onClick={() => go(-1)}>
              <i className="fi fi-rs-angle-left" />
            </button>
            <button type="button" aria-label="Next case study" onClick={() => go(1)}>
              <i className="fi fi-rs-angle-right" />
            </button>
          </div>
        </div>
      </div>
      {shareOpen ? (
        <ShareSheet
          title={plain(active.title)}
          url={shareUrl}
          image={projectImage(active)}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
      {commentOpen ? (
        <div className="shareSheet commentSheet" role="dialog" aria-label="Comments">
          <button type="button" className="shareScrim" aria-label="Close comments" onClick={() => setCommentOpen(false)} />
          <div className="shareCard commentCard">
            <p className="meta">Comments</p>
            <strong>{plain(active.title)}</strong>
            <ul className="commentList">
              {(comments[active.slug] || []).length ? (
                (comments[active.slug] || []).map((item) => (
                  <li key={item.id}>
                    <b>{item.name}</b>
                    <span>{item.text}</span>
                  </li>
                ))
              ) : (
                <li className="is-empty">Be the first to leave a note on this piece.</li>
              )}
            </ul>
            <form
              className="commentForm"
              onSubmit={async (event) => {
                event.preventDefault();
                const name = draft.name.trim() || "Guest";
                const text = draft.text.trim();
                if (!text) return;
                const next = await addComment(active.slug, { name, body: text });
                setComments((map) => ({ ...map, [active.slug]: next }));
                setDraft({ name: "", text: "" });
              }}
            >
              <input
                type="text"
                name="name"
                placeholder="Your name"
                value={draft.name}
                onChange={(event) => setDraft((value) => ({ ...value, name: event.target.value }))}
                data-cursor="text"
              />
              <textarea
                name="comment"
                placeholder="Write a comment"
                rows={3}
                value={draft.text}
                onChange={(event) => setDraft((value) => ({ ...value, text: event.target.value }))}
                data-cursor="text"
                required
              />
              <button type="submit" className="liquid is-solid" data-cursor="hover">Post comment</button>
            </form>
          </div>
        </div>
      ) : null}
      <SectionDivider />
    </section>
  );
}
