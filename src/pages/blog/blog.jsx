import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Footer from "../../components/layout/Footer";
import SectionDivider from "../../components/motion/SectionDivider";
import Seo from "../../components/seo/Seo";
import { NOTES_LABEL } from "../../content/labels";
import { formatBlogDate, loadAllPosts } from "../../lib/blogData";
import { PAGE_COPY } from "../../lib/site";
import "../../styles/notes-page.css";

function plain(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    loadAllPosts()
      .then((items) => {
        if (active) setPosts(Array.isArray(items) ? items : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="bnd geoPack notesPage">
      <Seo
        title={PAGE_COPY.notes.title}
        description={PAGE_COPY.notes.description}
        canonicalPath="/notes"
      />
      <div className="mercyShell pageFrame pageStack">
        <nav className="notesCrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden>/</span>
          <span className="is-here">Notes</span>
        </nav>
        <header className="notesHero">
          <div className="notesHeroTop">
            <div>
              <p className="meta">Field notes</p>
              <h1>{NOTES_LABEL}</h1>
            </div>
            {!loading && posts.length ? (
              <span className="notesCount">{posts.length} {posts.length === 1 ? "note" : "notes"}</span>
            ) : null}
          </div>
          <p>
            Things I’ve learned while designing, shipping, and building with AI.
            Straight from the desk, not a textbook.
          </p>
        </header>

        <section aria-label="Notes">
          {loading ? <p className="notesEmpty">Pulling notes from the desk.</p> : null}
          {!loading && !posts.length ? <p className="notesEmpty">Nothing published yet. Fresh notes are on the way.</p> : null}
          <ul className="notesList">
            {posts.map((post, index) => (
              <li key={post.slug}>
                <Link to={post.href || `/notes/${post.slug}`} data-cursor="hover">
                  <span className="notesIndex">{String(index + 1).padStart(2, "0")}</span>
                  <span className="notesDate">{formatBlogDate(post.date)}</span>
                  <span className="notesCopy">
                    <strong>{plain(post.title)}</strong>
                    {plain(post.excerpt || post.description) ? (
                      <p>{plain(post.excerpt || post.description)}</p>
                    ) : null}
                  </span>
                  <span className="notesTag">{post.tag || "Note"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <SectionDivider />
      <Footer />
    </main>
  );
}
