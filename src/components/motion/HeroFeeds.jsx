import { useEffect, useRef, useState } from "react";
import { projectImage } from "../../lib/media";
import { fetchReactionMaps, toggleLike } from "../../lib/reactions";
import { SITE_URL } from "../../lib/site";
import ShareSheet from "./ShareSheet";
import { listedProjects, plain, projectTag } from "./picks";

function ShotCard({ item, onReact }) {
  const liked = item.liked;
  const likeCount = Number(item.likeCount || 0);
  const commentTotal = Number(item.commentCount || 0);
  return (
    <figure className="feedShot">
      <header>
        <strong>{item.title}</strong>
        <span>{item.tag}</span>
      </header>
      <span className="feedFrame">
        <img src={item.src} alt="" />
        <span className="feedShade" aria-hidden="true" />
      </span>
      <footer className="shotBot">
        <button
          type="button"
          className={liked ? "is-on" : ""}
          aria-label={liked ? "Unlike" : "Like"}
          aria-pressed={liked}
          onClick={() => onReact(item.slug, "like")}
        >
          <i className={liked ? "fi fi-ss-heart" : "fi fi-rs-heart"} />
          <span>{likeCount}</span>
        </button>
        <button type="button" aria-label="Comment" onClick={() => onReact(item.slug, "chat")}>
          <i className="fi fi-rs-comment" />
          <span>{commentTotal}</span>
        </button>
        <button type="button" aria-label="Share" onClick={() => onReact(item.slug, "share")}>
          <i className="fi fi-rs-paper-plane" />
        </button>
      </footer>
    </figure>
  );
}

export default function HeroFeeds({ projects }) {
  const root = useRef(null);
  const base = listedProjects(projects)
    .map((project) => ({
      src: projectImage(project),
      title: plain(project.title),
      tag: projectTag(project),
      slug: project.slug,
    }))
    .filter((item) => item.src)
    .slice(0, 8);
  const [likes, setLikes] = useState({});
  const [likeCounts, setLikeCounts] = useState({});
  const [commentCounts, setCommentCounts] = useState({});
  const [shareItem, setShareItem] = useState(null);

  useEffect(() => {
    let active = true;
    fetchReactionMaps().then((stored) => {
      if (!active) return;
      setLikes(stored.likes || {});
      setLikeCounts(stored.counts || {});
      const nextComments = {};
      for (const [key, rows] of Object.entries(stored.comments || {})) {
        nextComments[key] = Array.isArray(rows) ? rows.length : 0;
      }
      setCommentCounts(nextComments);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node || base.length < 2) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      node.classList.toggle("is-paused", !entry.isIntersecting);
    });
    observer.observe(node);

    const onEnter = () => node.classList.add("is-hold");
    const onLeave = () => node.classList.remove("is-hold");
    node.addEventListener("pointerenter", onEnter);
    node.addEventListener("pointerleave", onLeave);

    return () => {
      observer.disconnect();
      node.removeEventListener("pointerenter", onEnter);
      node.removeEventListener("pointerleave", onLeave);
    };
  }, [base.length]);

  if (base.length < 2) return null;

  const shots = base.map((item) => ({
    ...item,
    liked: Boolean(likes[item.slug]),
    likeCount: Number(likeCounts[item.slug] || 0),
    commentCount: Number(commentCounts[item.slug] || 0),
  }));
  const left = [...shots, ...shots];
  const right = [...shots].reverse();
  const rightLoop = [...right, ...right];

  const onReact = (slug, kind) => {
    if (kind === "like") {
      const state = toggleLike(slug);
      setLikes((map) => ({ ...map, [slug]: state.liked }));
      setLikeCounts((map) => ({ ...map, [slug]: state.count }));
      fetchReactionMaps().then((stored) => {
        setLikes(stored.likes || {});
        setLikeCounts(stored.counts || {});
      });
      return;
    }
    if (kind === "chat") {
      const target = document.getElementById("work");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (kind === "share") {
      const item = base.find((entry) => entry.slug === slug);
      if (item) setShareItem(item);
    }
  };

  return (
    <>
      <div className="heroFeeds" ref={root} aria-hidden="false">
        <div className="feedFade is-top" aria-hidden="true" />
        <div className="feedFade is-bot" aria-hidden="true" />
        <div className="heroFeed is-up">
          {left.map((item, index) => (
            <ShotCard key={`up-${item.slug}-${index}`} item={item} onReact={onReact} />
          ))}
        </div>
        <div className="heroFeed is-down">
          {rightLoop.map((item, index) => (
            <ShotCard key={`down-${item.slug}-${index}`} item={item} onReact={onReact} />
          ))}
        </div>
      </div>
      {shareItem ? (
        <ShareSheet
          title={shareItem.title}
          url={`${SITE_URL}/work/${shareItem.slug}`}
          image={shareItem.src}
          onClose={() => setShareItem(null)}
        />
      ) : null}
    </>
  );
}
