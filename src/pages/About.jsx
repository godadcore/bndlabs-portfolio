import { Link } from "react-router-dom";
import NoteWall from "../components/about/NoteWall";
import Footer from "../components/layout/Footer";
import Frame from "../components/paper/Frame";
import SectionDivider from "../components/motion/SectionDivider";
import ToolsGeo from "../components/geo/ToolsGeo";
import Seo from "../components/seo/Seo";
import { ABOUT_FACTS, ABOUT_LOVES, ABOUT_OFF_CANVAS } from "../content/aboutLoves";
import { PROFILE } from "../content/profile";
import { RESUME_HREF } from "../content/homeStrengths";
import { displayImage } from "../lib/media";
import { bookCallHref } from "../lib/bookCall";
import { CONTACT_EMAIL, PAGE_COPY, SOCIAL_LINKS } from "../lib/site";
import { useSiteSettings } from "../providers/siteSettingsContext";
import "../styles/about-page.css";

function rows(remote, fallback) {
  if (Array.isArray(remote) && remote.length) return remote;
  return fallback;
}

function cleanDash(value) {
  return String(value || "").replace(/[—–]/g, "-").replace(/\s+-\s+/g, "-");
}

export default function About() {
  const settings = useSiteSettings();
  const intro = settings?.aboutIntro || PROFILE.intro;
  const biography = settings?.aboutBiography || PROFILE.biography;
  const titles = settings?.professionalTitles || PROFILE.titles;
  const photoRows = PROFILE.photos?.length
    ? PROFILE.photos
    : (settings?.profilePhotos || []).map((src) => ({ src, caption: "", alt: "" }));
  const photos = photoRows
    .map((item) => {
      if (typeof item === "string") {
        const src = displayImage(item);
        return src ? { src, caption: "", alt: `Portrait of ${PROFILE.name}`, focus: "face" } : null;
      }
      const src = displayImage(item.src);
      return src
        ? {
            src,
            caption: item.caption || "",
            alt: item.alt || `Portrait of ${PROFILE.name}`,
            focus: item.focus || "",
          }
        : null;
    })
    .filter(Boolean);
  const experience = rows(
    settings?.experience,
    PROFILE.experience.map(([dates, place, role]) => ({ dates, place, role })),
  ).map((item) => ({
    ...item,
    dates: cleanDash(item.dates || item.when),
    place: item.place,
    role: item.role || item.detail,
  }));
  const education = rows(
    settings?.education,
    PROFILE.education.map(([dates, place]) => ({ dates, place })),
  ).map((item) => ({
    ...item,
    dates: cleanDash(item.dates || item.when),
  }));

  return (
    <main className="bnd geoPack aboutPage">
      <Seo
        title={PAGE_COPY.about.title}
        description={PAGE_COPY.about.description}
        canonicalPath="/about"
      />
      <div className="mercyShell pageFrame pageStack">
        <nav className="aboutCrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden>/</span>
          <span className="is-here">About me</span>
        </nav>

        <header className="aboutHero">
          <div className="aboutHeroCopy">
            <p className="meta">About me</p>
            <h1>Hi, I’m Emmanuel. Designer first, and I build what I design.</h1>
            <p className="lead">{intro}</p>
            <p className="roles">{titles}</p>

            <dl className="aboutFacts">
              <div>
                <dt>Experience</dt>
                <dd>{ABOUT_FACTS.experience}</dd>
              </div>
              <div>
                <dt>Looking for</dt>
                <dd>{ABOUT_FACTS.lookingFor}</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{ABOUT_FACTS.basedIn}</dd>
              </div>
            </dl>

            <div className="aboutActions">
              <a className="liquid is-solid" href={RESUME_HREF} target="_blank" rel="noreferrer" data-cursor="hover">
                View my résumé
              </a>
              {SOCIAL_LINKS.linkedin ? (
                <a className="liquid is-line" href={SOCIAL_LINKS.linkedin} target="_blank" rel="noreferrer" data-cursor="hover">
                  LinkedIn
                </a>
              ) : null}
              {SOCIAL_LINKS.x ? (
                <a className="liquid is-line" href={SOCIAL_LINKS.x} target="_blank" rel="noreferrer" data-cursor="hover">
                  X
                </a>
              ) : null}
              <a className="liquid is-line" href={bookCallHref()} target="_blank" rel="noreferrer" data-cursor="hover">
                Book a call
              </a>
            </div>
          </div>

          <figure className="aboutHeroShot">
            <img
              src={displayImage(PROFILE.heroPhoto || "/about/portrait-mirror.png")}
              alt="Mirror selfie of Bodunde Emmanuel"
              width={360}
              height={480}
            />
            <figcaption>{PROFILE.heroCaption || "Emmanuel, also called Tunde."}</figcaption>
          </figure>
        </header>

        <SectionDivider />

        <section className="aboutSec aboutOff" aria-labelledby="off-canvas">
          <div className="aboutSecHead">
            <p className="meta">Off the canvas</p>
            <h2 id="off-canvas">{ABOUT_OFF_CANVAS.title}</h2>
          </div>
          {ABOUT_OFF_CANVAS.body.map((paragraph) => (
            <p key={paragraph} className="lead">{paragraph}</p>
          ))}
          {biography ? <p className="lead">{biography}</p> : null}

          <div className="aboutLoves" aria-label="Things I love">
            <h3>Things I love</h3>
            <ul>
              {ABOUT_LOVES.map((item) => (
                <li key={item.id} style={{ "--love": item.accent }}>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <SectionDivider />

        <section className="aboutPortraitsGeo" aria-label="Photographs">
          {photos.map((shot) => (
            <figure
              key={shot.src}
              className={`aboutShot${shot.focus === "face" ? " is-face" : ""}${shot.focus === "top" ? " is-top" : ""}`}
            >
              <Frame
                src={shot.src}
                allowEmpty
                alt={shot.alt}
                variant="portrait"
              />
              {shot.caption ? <figcaption>{shot.caption}</figcaption> : null}
            </figure>
          ))}
        </section>

        <SectionDivider />

        <section className="aboutSec" aria-labelledby="about-xp">
          <div className="aboutSecHead">
            <h2 id="about-xp">Experience</h2>
          </div>
          <ul className="aboutTimeline">
            {experience.map((item) => (
              <li key={`${item.place}-${item.dates}`}>
                <span className="meta">{item.dates || item.when}</span>
                <div>
                  <strong>{item.place}</strong>
                  {item.role || item.detail ? <p>{item.role || item.detail}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="aboutSec" aria-labelledby="about-edu">
          <div className="aboutSecHead">
            <h2 id="about-edu">Education</h2>
          </div>
          <ul className="aboutTimeline">
            {education.map((item) => (
              <li key={item.place}>
                <span className="meta">{item.dates || item.when}</span>
                <div>
                  <strong>{item.place}</strong>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <SectionDivider />

        <section className="aboutSec" aria-labelledby="about-tools">
          <div className="aboutSecHead">
            <h2 id="about-tools">Stack</h2>
            <p className="meta">Same tools as home</p>
          </div>
          <div className="tools">
            <div className="tools-side">
              <p>Design, AI, and build tools I reach for every week.</p>
            </div>
            <ToolsGeo />
          </div>
        </section>

        <SectionDivider />

        <NoteWall />

        <SectionDivider />

        <section className="aboutClose" aria-label="Next step">
          <p>Got something worth building? Let’s talk.</p>
          <div className="aboutActions">
            <a className="liquid is-solid" href={bookCallHref()} target="_blank" rel="noreferrer" data-cursor="hover">
              Book a call
            </a>
            <a className="liquid is-line" href={`mailto:${CONTACT_EMAIL}`} data-cursor="hover">
              Email me
            </a>
            <Link className="liquid is-line" to="/contact" data-cursor="hover">
              Contact
            </Link>
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
