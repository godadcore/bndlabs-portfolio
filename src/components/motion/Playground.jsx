import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import OptimizedImage from "../shared/OptimizedImage";
import { projectDiscipline } from "../../content/departments";
import {
  PLAYGROUND_FILTERS,
  isLiveProject,
  playgroundKind,
  projectLiveUrl,
  projectPrototypeUrl,
  sortPlayground,
  withPlaygroundBreaks,
} from "../../content/homePlayground";
import BookCallLink from "../calendly/BookCallLink";
import { presentImage, projectImage } from "../../lib/media";
import { fetchReactionMaps, toggleLike } from "../../lib/reactions";
import SectionDivider from "./SectionDivider";
import { listedProjects, plain } from "./picks";

function LikeHeart({ on }) {
  return <i className={`likeHeart ${on ? "fi fi-ss-heart is-on" : "fi fi-rs-heart"}`} aria-hidden="true" />;
}

const KIND_LABEL = {
  mobile: "App",
  website: "Web",
  development: "Dev",
  branding: "Brand",
};

const ALL_LIMIT = 15;
const FILTER_LIMIT = 12;

function playgroundShots(project) {
  const shots = [];
  const push = (src, alt) => {
    const next = presentImage(src);
    if (!next || shots.some((item) => item.src === next)) return;
    shots.push({ src: next, alt: alt || plain(project.title) });
  };
  push(projectImage(project), plain(project.title));
  for (const item of project.gallery || []) {
    push(item?.src, item?.alt);
  }
  return shots;
}

function PlayViewer({ item, onClose, reduced }) {
  const live = item ? projectLiveUrl(item) : "";
  const prototype = item ? projectPrototypeUrl(item) : "";
  const label = item ? (KIND_LABEL[item.kind] || item.kind) : "";
  const shots = item?.shots?.length ? item.shots : item?.src ? [{ src: item.src, alt: plain(item.title) }] : [];
  const [index, setIndex] = useState(0);
  const active = shots[Math.min(index, Math.max(shots.length - 1, 0))] || shots[0];

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") setIndex((value) => (shots.length ? (value + 1) % shots.length : 0));
      if (event.key === "ArrowLeft") setIndex((value) => (shots.length ? (value - 1 + shots.length) % shots.length : 0));
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [item, onClose, shots.length]);

  if (!item) return null;

  return (
    <div className="pjv" role="dialog" aria-modal="true" aria-label={plain(item.title)}>
      <button type="button" className="pjvScrim" aria-label="Close" onClick={onClose} />
      <motion.div
        className="pjvShell"
        initial={reduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduced ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="pjvTop">
          <div className="pjvMeta">
            <p className="meta">{label}</p>
            <p className="pjvName">
              <b>{plain(item.title)}</b>
              <i aria-hidden="true">·</i>
              <span>{label}</span>
            </p>
          </div>
          <div className="pjvActs">
            {prototype ? (
              <a className="liquid is-solid" href={prototype} target="_blank" rel="noreferrer">
                View Figma prototype
              </a>
            ) : null}
            {live ? (
              <a className="liquid is-line" href={live} target="_blank" rel="noreferrer">
                Visit site
              </a>
            ) : (
              <Link className="liquid is-line" to={`/work/${item.slug}`} onClick={onClose}>
                Open case study
              </Link>
            )}
            <button type="button" className="pjvClose" aria-label="Close" onClick={onClose}>
              <i className="fi fi-rs-cross" aria-hidden />
            </button>
          </div>
        </header>

        <div className={`pjvStage${shots.length > 1 ? "" : " is-solo"}`}>
          {shots.length > 1 ? (
            <button
              type="button"
              className="pjvNav is-prev"
              aria-label="Previous picture"
              onClick={() => setIndex((value) => (value - 1 + shots.length) % shots.length)}
            >
              <i className="fi fi-rs-angle-left" aria-hidden="true" />
            </button>
          ) : null}
          <div className={`pjvFrame is-${item.kind}`}>
            {active ? <img src={active.src} alt={active.alt} /> : null}
          </div>
          {shots.length > 1 ? (
            <button
              type="button"
              className="pjvNav is-next"
              aria-label="Next picture"
              onClick={() => setIndex((value) => (value + 1) % shots.length)}
            >
              <i className="fi fi-rs-angle-right" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {shots.length > 1 ? (
          <div className="pjvThumbs" role="listbox" aria-label="Project pictures">
            {shots.map((shot, shotIndex) => (
              <button
                key={`${shot.src}-${shotIndex}`}
                type="button"
                role="option"
                aria-selected={shotIndex === index}
                className={shotIndex === index ? "is-on" : ""}
                onClick={() => setIndex(shotIndex)}
              >
                <img src={shot.src} alt="" />
              </button>
            ))}
          </div>
        ) : null}

        <div className="pjvBot">
          <p className="pjvCount">
            {shots.length > 1 ? `${index + 1} / ${shots.length}` : "1 picture"}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function Playground({ projects }) {
  const root = useRef(null);
  const [filter, setFilter] = useState("all");
  const [dock, setDock] = useState(false);
  const [likes, setLikes] = useState({});
  const [likeCounts, setLikeCounts] = useState({});
  const [lite, setLite] = useState(null);
  const reduced = useReducedMotion();

  const cards = useMemo(() => sortPlayground(listedProjects(projects).map((project) => {
    const kind = playgroundKind({ ...project, discipline: projectDiscipline(project) });
    const shots = playgroundShots(project);
    return {
      ...project,
      kind,
      live: isLiveProject(project),
      src: shots[0]?.src || projectImage(project),
      shots,
    };
  }).filter((item) => item.src)), [projects]);

  const visible = filter === "all" ? cards : cards.filter((item) => item.kind === filter);
  const gridItems = useMemo(() => {
    const capped = visible.slice(0, filter === "all" ? ALL_LIMIT : FILTER_LIMIT);
    return filter === "all" ? withPlaygroundBreaks(capped) : capped;
  }, [filter, visible]);

  useEffect(() => {
    const node = root.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => setDock(entry.isIntersecting), { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    fetchReactionMaps().then((stored) => {
      if (!active) return;
      setLikes(stored.likes || {});
      setLikeCounts(stored.counts || {});
    });
    return () => {
      active = false;
    };
  }, []);

  const setFilterQuiet = (id) => {
    if (id === filter) return;
    const y = window.scrollY;
    const lock = () => {
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    };
    document.documentElement.style.overflowAnchor = "none";
    setFilter(id);
    lock();
    requestAnimationFrame(() => {
      lock();
      requestAnimationFrame(() => {
        lock();
        document.documentElement.style.overflowAnchor = "";
      });
    });
    window.setTimeout(lock, 0);
    window.setTimeout(lock, 32);
    window.setTimeout(lock, 80);
    window.setTimeout(lock, 160);
  };

  const openCard = (item) => {
    const live = projectLiveUrl(item);
    if (live) {
      window.location.assign(live);
      return;
    }
    setLite(item);
  };

  return (
    <section className="playground" id="playground" data-section-end ref={root} aria-labelledby="play-title">
      <div className="mercyShell">
        <div className="secHead">
          <div>
            <p className="meta">Other designs</p>
            <h2 id="play-title">A visual playground</h2>
            <p className="secLead">Experiments, screens, and brand frames. Open any shot. Like once, tap again to unlike.</p>
          </div>
          <BookCallLink className="liquid is-line">Start a project</BookCallLink>
        </div>
        <div className={`playGrid is-${filter}`}>
          <AnimatePresence initial={false}>
            {gridItems.map((item) => {
              if (item.break) {
                return <div key={item.key} className="playBreak" aria-hidden="true" />;
              }
              const on = Boolean(likes[item.slug]);
              const count = Number(likeCounts[item.slug] || 0);
              return (
                <motion.article
                  key={item.slug}
                  className={`playCard is-${item.kind}`}
                  layout={false}
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  whileHover={reduced ? undefined : { y: -4 }}
                  transition={{ duration: 0.15, ease: "linear" }}
                >
                  <button type="button" className="playThumb" onClick={() => openCard(item)}>
                    <span className="pcTop">
                      {item.live ? <em className="liveDot">Live</em> : null}
                      {item.kind === "website" ? <em>Website</em> : null}
                      {item.kind === "development" ? <em>Dev</em> : null}
                      {item.kind === "branding" ? <em>Brand</em> : null}
                    </span>
                    <span className={`pcMedia is-${item.kind}`}>
                      <OptimizedImage src={item.src} alt={plain(item.title)} />
                    </span>
                  </button>
                  <div className="pcFoot">
                    <span className="pcLabel">{plain(item.title)}</span>
                    <button
                      type="button"
                      className={`playLike${on ? " is-on" : ""}`}
                      aria-label={on ? "Unlike" : "Like"}
                      title={on ? "Unlike" : "Like"}
                      aria-pressed={on}
                      onClick={() => {
                        const state = toggleLike(item.slug);
                        setLikes((map) => ({ ...map, [item.slug]: state.liked }));
                        setLikeCounts((map) => ({ ...map, [item.slug]: state.count }));
                        fetchReactionMaps().then((stored) => {
                          setLikes(stored.likes || {});
                          setLikeCounts(stored.counts || {});
                        });
                      }}
                    >
                      <LikeHeart on={on} />
                      <span>{count}</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
        <div className="playMore">
          <Link className="liquid is-line" to="/work">
            See all {cards.length} {cards.length === 1 ? "design" : "designs"}
          </Link>
        </div>
      </div>
      <div className={`filterDock${dock ? " is-show" : ""} is-${filter}`} role="group" aria-label="Filter designs">
        {PLAYGROUND_FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`is-${item.id}${active ? " is-on" : ""}`}
              aria-pressed={active}
              aria-label={item.label}
              title={item.label}
              style={active ? { "--filter-tint": item.tint } : undefined}
              onClick={() => setFilterQuiet(item.id)}
            >
              <i className={`fi ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {lite ? (
          <PlayViewer key={lite.slug} item={lite} onClose={() => setLite(null)} reduced={Boolean(reduced)} />
        ) : null}
      </AnimatePresence>
      <SectionDivider />
    </section>
  );
}
