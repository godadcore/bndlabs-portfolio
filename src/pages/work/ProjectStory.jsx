import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/layout/Footer";
import Frame from "../../components/paper/Frame";
import SectionDivider from "../../components/motion/SectionDivider";
import CommentSheet from "../../components/motion/CommentSheet";
import ShareSheet from "../../components/motion/ShareSheet";
import Seo from "../../components/seo/Seo";
import { getDepartment, projectDiscipline } from "../../content/departments";
import BookCallLink from "../../components/calendly/BookCallLink";
import { displayImage, presentImage, projectImage } from "../../lib/media";
import { fetchLikeCount, getLikeState, toggleLike } from "../../lib/reactions";
import {
  CONTACT_EMAIL,
  SITE_URL,
  buildProjectSchema,
  buildProjectSeoDescription,
  buildProjectSeoKeywords,
  projectPageTitle,
} from "../../lib/site";
import { loadAllProjects, loadProjectBySlug } from "../../lib/projectData";
import { highlightCodeHtml } from "../../components/blog-post/utils";
import UniversalVideoViewport from "../../components/video/UniversalVideoViewport";
import { viewportRecord } from "../../components/video/videoUtils";
import "../../styles/case-study.css";

function plain(value) {
  if (!value) return "";
  if (typeof value === "string") return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (Array.isArray(value)) return value.map(plain).filter(Boolean).join(" ");
  if (typeof value === "object") {
    if (typeof value.text === "string") return plain(value.text);
    if (value.children) return plain(value.children);
    if (value.content) return plain(value.content);
  }
  return "";
}

function cleanCopy(value) {
  const text = plain(value);
  if (/^Research focused on/i.test(text)) return "";
  return text;
}

function firstSentence(text) {
  const match = String(text || "").match(/^(.+?[.!?])(?:\s+|$)/);
  return match ? match[1] : "";
}

function imageSrc(value, allowSample = false) {
  if (!value) return "";
  if (typeof value === "string") {
    if (allowSample && value.includes("picsum.photos")) return presentImage(value);
    return presentImage(displayImage(value));
  }
  if (typeof value.src === "string") {
    if (allowSample && value.src.includes("picsum.photos")) return presentImage(value.src);
    return presentImage(displayImage(value.src));
  }
  if (value.asset?.url) return presentImage(displayImage(value.asset.url));
  if (value.image) return imageSrc(value.image, allowSample);
  return "";
}

function list(value) {
  if (!value) return [];
  const source = Array.isArray(value) ? value : [value];
  return source.map((item) => cleanCopy(item)).filter(Boolean);
}

function yearOf(project) {
  const raw = project?.date || "";
  const parsed = new Date(raw);
  if (!raw || Number.isNaN(parsed.getTime())) return "";
  return String(parsed.getUTCFullYear());
}

function alternateRows(images) {
  const rows = [];
  let index = 0;
  let full = true;
  while (index < images.length) {
    if (full || index === images.length - 1) {
      rows.push([images[index]]);
      index += 1;
    } else {
      rows.push(images.slice(index, index + 2));
      index += 2;
    }
    full = !full;
  }
  return rows;
}

const BOILERPLATE = [
  /^key interface views/i,
  /^a short list of follow-up/i,
  /^create a clearer, more consistent experience/i,
];

const PARTS = {
  "product-design": { research: "Research", wireframes: "Wireframes", prototype: "Prototype", final: "Final interface" },
  "software-engineering": { research: "Notes", wireframes: "Interface", prototype: "Implementation", final: "Screens" },
  "ai-machine-learning": { research: "Method", wireframes: "System", prototype: "Demonstration", final: "Output" },
  "graphic-design": { research: "Exploration", wireframes: "Identity", prototype: "Applications", final: "Final artwork" },
  "content-language": { research: "Research", wireframes: "Draft", prototype: "Revision", final: "Writing sample" },
  "video-clipping": { research: "Approach", wireframes: "Edit", prototype: "Breakdown", final: "Stills" },
};

function realText(value) {
  const text = cleanCopy(value);
  if (!text || BOILERPLATE.some((pattern) => pattern.test(text))) return "";
  return text;
}

function shotList(group, allowSample = false, label = "") {
  const source = Array.isArray(group) ? group : group ? [group] : [];
  return source
    .map((item, index) => ({
      src: imageSrc(item, allowSample),
      alt: (() => {
        const text = realText(item?.alt || item?.caption);
        if (text && !/image\s*\d+$/i.test(text)) return text;
        return label ? `${label} screenshot ${index + 1}` : "";
      })(),
    }))
    .filter((item) => item.src);
}

function videoView(url) {
  const value = String(url || "");
  const youtube = value.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/);
  if (youtube) return { kind: "embed", src: `https://www.youtube.com/embed/${youtube[1]}` };
  const vimeo = value.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: "embed", src: `https://player.vimeo.com/video/${vimeo[1]}` };
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(value)) return { kind: "file", src: value };
  if (/\/embed\//.test(value)) return { kind: "embed", src: value };
  return null;
}

function blockFromSection(section, index) {
  if (!section || section.type === "table") return null;
  const label = realText(section.heading || section.title);
  const text = realText(section.body || section.text || section.description);
  const code = typeof section.code === "string" ? section.code.trim() : "";
  const language = realText(section.language);
  const video = videoView(section.video?.src || section.videoUrl || section.embedUrl || section.audio?.src);
  const images = shotList(section.frames || section.images || section.image, false, label || "Project");
  if (!label && !text && !code && !video && !images.length) return null;
  return {
    id: section.id || `part-${index + 1}`,
    label: label || "Notes",
    text: text && text !== label ? text : "",
    code,
    language,
    video,
    images,
    reading: !images.length && !video && !code,
  };
}

function Clip({ record, index, leadRef }) {
  return (
    <figure className="storyClip">
      <UniversalVideoViewport ref={leadRef} video={viewportRecord(record, index)} />
      {record.credit ? <p className="storyCredit">{record.credit}</p> : null}
      {record.duration ? <p className="storyCredit">{record.duration}</p> : null}
    </figure>
  );
}

export default function ProjectStory({ slug }) {
  const [project, setProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [state, setState] = useState("loading");
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const leadRef = useRef(null);
  const likeKey = `case-${slug}`;

  useEffect(() => {
    let active = true;
    Promise.all([loadProjectBySlug(slug), loadAllProjects()])
      .then(([item, items]) => {
        if (!active) return;
        setProject(item);
        setProjects(Array.isArray(items) ? items : []);
        setState(item ? "ready" : "missing");
      })
      .catch(() => {
        if (active) setState("missing");
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    let active = true;
    const local = getLikeState(likeKey);
    setLiked(local.liked);
    setLikeCount(local.count);
    fetchLikeCount(likeKey).then((state) => {
      if (!active) return;
      setLiked(state.liked);
      setLikeCount(state.count);
    });
    return () => {
      active = false;
    };
  }, [likeKey]);

  if (state === "loading") {
    return (
      <main className="bnd">
        <p className="wrap pageIntro">Loading work.</p>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="bnd">
        <Seo title="Work | bndlabs" description="This project is not on the site." canonicalPath="/work" />
        <section className="wrap pageIntro">
          <h1>This project is not on the site.</h1>
          <Link className="liquid is-solid" to="/work">Work</Link>
        </section>
        <Footer />
      </main>
    );
  }

  const study = project.caseStudy || {};
  const summary = cleanCopy(project.summary || project.description);
  const overview = cleanCopy(study.overviewText || study.overviewDescription);
  const role = list(study.roleItems);
  const tools = list(study.toolsItems);
  const year = yearOf(project);
  const allowSample = Boolean(project.sample);
  const hero = imageSrc(study.heroImage, allowSample) || projectImage(project);
  const discipline = getDepartment(projectDiscipline(project));
  const names = PARTS[discipline.slug] || PARTS["product-design"];
  const shotLabel = plain(project.title);
  const seen = new Set(hero ? [hero] : []);
  const takeShots = (group) => shotList(group, allowSample, shotLabel).filter((item) => {
    if (!item.src || seen.has(item.src)) return false;
    seen.add(item.src);
    return true;
  });
  const blocks = [];
  const addBlock = (block) => {
    if (!block) return;
    if (!block.text && !block.code && !block.video && !block.images?.length && !block.items?.length && !block.videoRecords?.length) return;
    blocks.push(block);
  };
  if (overview && overview !== summary) {
    addBlock({ id: "overview", label: "Overview", text: overview, reading: true });
  }
  const problems = (Array.isArray(study.problems) ? study.problems : [])
    .map((item) => ({ title: realText(item.title), text: realText(item.description) }))
    .filter((item) => item.title || item.text);
  if (problems.length) addBlock({ id: "problem", label: "The challenge", items: problems });
  const productDesign = discipline.slug === "product-design";
  addBlock({ id: "research", label: names.research, text: realText(study.researchText), images: takeShots(study.researchImages), reading: true });
  if (!productDesign) {
    addBlock({ id: "wireframes", label: names.wireframes, text: realText(study.wireframeText), images: takeShots(study.wireframeImages) });
  }
  const videos = Array.isArray(study.videos) ? study.videos.filter((item) => item?.title) : [];
  const videoClip = discipline.slug === "video-clipping";
  const screenShots = productDesign ? [] : takeShots(study.prototypeImages);
  (Array.isArray(study.sections) ? study.sections : []).forEach((section, index) => {
    const block = blockFromSection(section, index);
    if (!block) return;
    if (block.text === summary) block.text = "";
    block.images = (block.images || []).filter((item) => {
      if (seen.has(item.src)) return false;
      seen.add(item.src);
      return true;
    });
    addBlock(block);
  });
  (Array.isArray(study.writing) ? study.writing : []).forEach((piece, index) => {
    addBlock({
      id: `writing-${index + 1}`,
      label: realText(piece.heading) || "Writing",
      text: realText(piece.body),
      reading: true,
    });
  });
  (Array.isArray(study.codeSamples) ? study.codeSamples : []).forEach((sample, index) => {
    const code = String(sample.code || "").trim();
    if (!code) return;
    addBlock({
      id: `code-${index + 1}`,
      label: realText(sample.heading) || "Code",
      text: realText(sample.note),
      code,
      language: realText(sample.language),
    });
  });
  addBlock({
    id: "final",
    label: names.final,
    images: takeShots(study.finalImages).concat(takeShots(project.gallery), screenShots),
  });
  const done = realText(study.prototypeText);
  const results = (Array.isArray(study.results) ? study.results : [])
    .map((item) => ({ title: realText(item.metric), text: realText(item.description) }))
    .filter((item) => item.title || item.text);
  if (results.length || done) addBlock({ id: "results", label: "Results", text: done, items: results, summary: true });
  if (!videoClip && videos.length) addBlock({ id: "playback", label: "Playback", videoRecords: videos });
  if (videoClip) {
    const did = overview || realText(study.researchText);
    blocks.splice(0, blocks.length);
    if (did) blocks.push({ id: "did", label: "What I did", text: did, reading: true });
    if (results.length) blocks.push({ id: "result", label: "Result", items: results, summary: true });
  }
  const usableLink = (href) => {
    const value = String(href || "");
    return value.startsWith("/demos/") || /^https?:\/\//i.test(value);
  };
  const liveHref = [study.liveUrl, study.liveProjectUrl, project.liveUrl, project.liveProjectUrl].find(usableLink) || "";
  const repositoryHref = [study.repositoryUrl, project.repositoryUrl].find((href) => /^https?:\/\//i.test(String(href || ""))) || "";
  const prototypeHref = /^https?:\/\//i.test(String(study.prototypeUrl || project.prototypeUrl || ""))
    ? (study.prototypeUrl || project.prototypeUrl)
    : "";
  const softwareOrAi = discipline.slug === "software-engineering" || discipline.slug === "ai-machine-learning";
  const graphicDesign = discipline.slug === "graphic-design";
  const buttons = [];
  if (softwareOrAi) {
    if (repositoryHref) buttons.push({ href: repositoryHref, label: "View on GitHub", external: true });
    if (liveHref) buttons.push({ href: liveHref, label: "View live site", external: !liveHref.startsWith("/") });
  } else if (discipline.slug === "video-clipping" && videos.length) {
    const film = videos[0];
    const watchHref = film?.originalUrl || film?.hostedUrl || film?.videoUrl || "";
    if (/^https?:\/\//i.test(String(watchHref))) {
      buttons.push({
        href: watchHref,
        label: "Watch video",
        external: true,
        rel: "noopener noreferrer",
      });
    }
  } else if (productDesign || graphicDesign) {
    if (prototypeHref) buttons.push({ href: prototypeHref, label: "View Figma prototype", external: true });
    if (liveHref) buttons.push({ href: liveHref, label: "View live site", external: !liveHref.startsWith("/") });
    if (repositoryHref) buttons.push({ href: repositoryHref, label: "View on GitHub", external: true });
  } else if (prototypeHref) {
    buttons.push({ href: prototypeHref, label: "View Figma prototype", external: true });
  } else if (liveHref && !liveHref.startsWith("/")) {
    buttons.push({ href: liveHref, label: "View live site", external: true });
  }
  const category = plain(project.category);
  const leadFilm = videos[0];
  const title = plain(project.title);
  const deck = plain(study.headline || study.tagline || study.heroTitle);
  const icon = imageSrc(study.icon || study.appIcon || project.icon, allowSample);
  const tags = [category, plain(project.tag1), plain(project.tag2)].filter(Boolean)
    .filter((tag, index, all) => all.findIndex((item) => item.toLowerCase() === tag.toLowerCase()) === index)
    .slice(0, 4);
  const industry = plain(study.industry) || category || discipline.title;
  const projectType = plain(study.projectType || study.type) || (project.sample ? "Sample case study" : "Client / personal work");
  const status = plain(study.status) || (project.sample ? "Sample" : "Shipped");
  const meta = (videoClip
    ? [
        leadFilm?.provider ? ["Platform", plain(leadFilm.provider)] : null,
        leadFilm?.duration ? ["Duration", plain(leadFilm.duration)] : null,
        ["Industry", industry],
        role.length ? ["Role", role.join(", ")] : ["Role", "Product · Design"],
        year ? ["Year", year] : null,
        ["Status", status],
      ]
    : [
        ["Industry", industry],
        role.length ? ["Role", role.join(", ")] : ["Role", "Product Designer, UI/UX"],
        ["Project type", projectType],
        year ? ["Year", year] : null,
        ["Status", status],
        tools.length ? ["Tools", tools.slice(0, 4).join(", ")] : null,
      ]
  ).filter(Boolean);

  const more = projects
    .filter((item) => item.slug !== project.slug && projectImage(item))
    .sort((a, b) => {
      const same = Number(projectDiscipline(b) === discipline.slug) - Number(projectDiscipline(a) === discipline.slug);
      if (same) return same;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    })
    .slice(0, 3);

  const onAppreciate = () => {
    const state = toggleLike(likeKey);
    setLiked(state.liked);
    setLikeCount(state.count);
    fetchLikeCount(likeKey).then((next) => {
      setLiked(next.liked);
      setLikeCount(next.count);
    });
  };

  return (
    <main className="bnd geoPack casePage">
      <Seo
        title={projectPageTitle(title, category)}
        description={buildProjectSeoDescription({ ...project, summary, description: project.description || summary })}
        keywords={buildProjectSeoKeywords(project)}
        canonicalPath={`/work/${project.slug}`}
        image={hero || undefined}
        imageAlt={`${title} preview`}
        type="article"
        schema={buildProjectSchema(project)}
      />

      <div className="csWrap">
        <nav className="csCrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden>/</span>
          <Link to="/work">Work</Link>
          <span aria-hidden>/</span>
          <span className="is-here">{title}</span>
        </nav>

        <header className="csHero">
          <div className="csIndex" aria-label="Project index">
            <span className="is-band">Case study</span>
            <span>{discipline?.title || "Work"}</span>
            {status ? (
              <span className={/^(live|shipped)$/i.test(status) ? "is-live" : undefined}>{status}</span>
            ) : null}
            {year ? <span>{year}</span> : null}
          </div>
          <p className="csName">
            {icon ? <img src={icon} alt="" width={28} height={28} /> : null}
            {deck || category || "Selected work"}
          </p>
          <h1 className="csTitle">{title}</h1>
          {summary ? <p className="csSub">{summary}</p> : null}
          {tags.length ? (
            <ul className="csTags">
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          ) : null}
          {meta.length ? (
            <dl className="csMeta">
              {meta.map(([label, value]) => {
                const live = /^(live|shipped)$/i.test(String(value));
                return (
                  <div key={label} className={live ? "is-live" : undefined}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                );
              })}
            </dl>
          ) : null}
          {buttons.length ? (
            <div className="csActions">
              {buttons.map((button) => (
                <a
                  key={button.label}
                  className="liquid is-solid"
                  href={button.href}
                  {...(button.external ? { target: "_blank", rel: button.rel || "noreferrer" } : {})}
                  data-cursor="hover"
                >
                  {button.label}
                </a>
              ))}
            </div>
          ) : null}
          {project.sample && repositoryHref ? (
            <p className="csSub">Repository link points to a public reference project, not my own code.</p>
          ) : null}
        </header>
      </div>

      {videoClip && videos[0] ? (
        <div className="csCover">
          <Clip record={videos[0]} index={0} leadRef={leadRef} />
        </div>
      ) : hero ? (
        <div className="csCover">
          <Frame src={hero} alt={`${title} cover`} variant="cover" fit="shot" priority />
        </div>
      ) : null}

      <SectionDivider />

      {blocks.map((block, index) => (
        <div key={block.id}>
          <section id={block.id} className="csSec csWrap">
            <div className="csRow">
              <h3 className="csK" data-n={String(index + 1).padStart(2, "0")}>{block.label}</h3>
              <div className="csV">
                {block.text ? (
                  (() => {
                    const lead = firstSentence(block.text);
                    const rest = lead && block.text.length > lead.length
                      ? block.text.slice(lead.length).trim()
                      : "";
                    return (
                      <>
                        {lead ? <p className="csLead">{lead}</p> : null}
                        {rest ? <p>{rest}</p> : !lead ? <p>{block.text}</p> : null}
                      </>
                    );
                  })()
                ) : null}

                {block.id === "problem" && block.items?.length ? (
                  <ul className="csProblems">
                    {block.items.map((item, itemIndex) => (
                      <li key={`${item.title}-${item.text}`}>
                        <span>{String(itemIndex + 1).padStart(2, "0")}</span>
                        {item.title ? <strong>{item.title}</strong> : null}
                        {item.text ? <p>{item.text}</p> : null}
                      </li>
                    ))}
                  </ul>
                ) : block.items?.length ? (
                  <ul className={block.summary ? "csResults" : "csProblems"}>
                    {block.items.map((item) => (
                      <li key={`${item.title}-${item.text}`}>
                        {item.title ? <strong>{item.title}</strong> : null}
                        {item.text ? <p>{item.text}</p> : null}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {block.code ? (
                  <div className="storyCode">
                    {block.language ? <span className="storyCodeLang">{block.language}</span> : null}
                    <button
                      type="button"
                      onClick={(event) => {
                        navigator.clipboard?.writeText(block.code);
                        event.currentTarget.textContent = "Copied";
                      }}
                    >
                      Copy
                    </button>
                    <pre><code dangerouslySetInnerHTML={{ __html: highlightCodeHtml(block.code) }} /></pre>
                  </div>
                ) : null}

                {block.video?.kind === "embed" ? (
                  <div className="storyPlayer">
                    <iframe src={block.video.src} title={block.label} allow="fullscreen" allowFullScreen />
                  </div>
                ) : null}
                {block.video?.kind === "file" ? (
                  <div className="storyPlayer">
                    <video src={block.video.src} controls playsInline preload="metadata" />
                  </div>
                ) : null}
                {block.videoRecords?.length ? (
                  <>
                    <Clip record={block.videoRecords[0]} index={0} leadRef={leadRef} />
                    {block.videoRecords.length > 1 ? (
                      <div className="storyClips">
                        {block.videoRecords.slice(1).map((record, recordIndex) => (
                          <Clip key={viewportRecord(record, recordIndex + 1).id} record={record} index={recordIndex + 1} />
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : null}
              </div>
            </div>

            {block.images?.length ? alternateRows(block.images).map((row) => (
              <div key={row.map((item) => item.src).join("-")} className={`csImages is-${row.length}`}>
                {row.map((item) => (
                  <Frame key={item.src} src={item.src} alt={item.alt} variant="cover" fit="shot" />
                ))}
              </div>
            )) : null}
          </section>
          {index < blocks.length - 1 ? <SectionDivider /> : null}
        </div>
      ))}

      <SectionDivider />

      <section className="csEnd csWrap">
        <div className="csTalk">
          <p>Building something similar? Let’s talk.</p>
          <div className="csTalkActs">
            <BookCallLink className="liquid is-solid">Book a call</BookCallLink>
            <a className="liquid is-line" href={`mailto:${CONTACT_EMAIL}`} data-cursor="hover">
              Email me
            </a>
          </div>
        </div>

        <div className="csLove">
          <span className="csLoveIc" aria-hidden="true">♥</span>
          <div className="csLoveTxt">
            <strong>Enjoyed this one?</strong>
            <span>Tap appreciate so I know, or share it with someone who’d like it.</span>
          </div>
          <div className="csLoveActs">
            <button
              type="button"
              className={`liquid is-solid${liked ? " is-on" : ""}`}
              aria-pressed={liked}
              onClick={onAppreciate}
              data-cursor="hover"
            >
              ♥ Appreciate {likeCount}
            </button>
            <button type="button" className="liquid is-line" onClick={() => setShareOpen(true)} data-cursor="hover">
              Share
            </button>
          </div>
        </div>

        <CommentSheet target={likeKey} title="Comments on this project" />

        {more.length ? (
          <div className="csMore">
            <div className="csMoreHead">
              <h2>More work</h2>
              <Link className="liquid is-line" to="/work" data-cursor="hover">All work</Link>
            </div>
            <div className="csMoreGrid">
              {more.map((item) => (
                <Link key={item.slug} className="csMoreCard" to={`/work/${item.slug}`} data-cursor="hover">
                  <span className="csMoreShot">
                    <img src={projectImage(item)} alt="" loading="lazy" />
                  </span>
                  <b>{plain(item.title)}</b>
                  <em>{plain(item.category) || getDepartment(projectDiscipline(item))?.title || "Work"}</em>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {shareOpen ? (
        <ShareSheet
          title={title}
          url={`${SITE_URL}/work/${project.slug}`}
          image={hero}
          onClose={() => setShareOpen(false)}
        />
      ) : null}

      <Footer />
    </main>
  );
}
