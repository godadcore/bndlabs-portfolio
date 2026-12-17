import { useEffect, useState } from "react";
import Footer from "../components/layout/Footer";
import Seo from "../components/seo/Seo";
import BuiltList from "../components/motion/BuiltList";
import ContactBadge from "../components/motion/ContactBadge";
import HeroFeeds from "../components/motion/HeroFeeds";
import MagnetMark from "../components/motion/MagnetMark";
import Playground from "../components/motion/Playground";
import SectionDivider from "../components/motion/SectionDivider";
import ServicesAccord from "../components/motion/ServicesAccord";
import WhyLine from "../components/motion/WhyLine";
import WorkCarousel from "../components/motion/WorkCarousel";
import FaqGeo from "../components/geo/FaqGeo";
import ProcessGeo from "../components/geo/ProcessGeo";
import QuotesGeo from "../components/geo/QuotesGeo";
import { BlockRise } from "../components/geo/Reveal";
import SignCloseGeo from "../components/geo/SignCloseGeo";
import ToolsGeo from "../components/geo/ToolsGeo";
import { HOME_WORKED_WITH } from "../content/homeWorkedWith";
import { bookCallHref } from "../lib/bookCall";
import { loadAllProjects } from "../lib/projectData";
import { BASE_KEYWORDS, PAGE_COPY } from "../lib/site";
import "./home/home-layout.css";

export default function Home() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    let active = true;
    loadAllProjects().then((items) => {
      if (active) setProjects(Array.isArray(items) ? items : []);
    }).catch(() => {
      if (active) setProjects([]);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="bnd homePage mercyHome" id="top">
      <Seo
        title={PAGE_COPY.home.title}
        description={PAGE_COPY.home.description}
        keywords={BASE_KEYWORDS}
        canonicalPath="/"
      />

      <section className="shell homeHero is-full" data-section-end>
        <div className="homeIntro">
          <p className="homeWave" aria-hidden="true">
            <span className="geoEmoji" />
            <i className="fi fi-rs-hand-wave waveHand" />
          </p>
          <BlockRise as="h1" className="homeTitleRise" stagger={0.11}>
            <span data-peek>I’m a designer</span>
            <em data-peek className="is-purple">with a human-first</em>
            <span data-peek>approach.</span>
          </BlockRise>
          <ul className="homeRoles">
            <li>Product design</li>
            <li>AI-native designer</li>
          </ul>
          <p className="homeLead">
            Hi <i className="fi fi-rs-hand-wave waveHand is-inline" aria-hidden="true" />, I’m Emmanuel, an AI-native designer working where design,
            technology and human experience meet. I design technology and build the experience:
            messy when it needs to be, manual when it matters.
          </p>
          <div className="actions">
            <a className="liquid is-line" href="#work" data-cursor="hover">See my work</a>
            <a className="liquid is-solid" href={bookCallHref()} target="_blank" rel="noreferrer" data-cursor="hover">Book a call</a>
          </div>
        </div>
        <HeroFeeds projects={projects} />
        <div className="workedWith">
          <p className="meta">Worked with</p>
          <div className="workedRail" aria-label="Brands I’ve worked with">
            <ul className="workedTrack">
              {HOME_WORKED_WITH.map((item) => (
                <li key={item.slug} title={item.name}>
                  <MagnetMark
                    label={item.name}
                    color={item.color}
                    logo={`/brands/${item.slug}.${item.ext || "svg"}`}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
        <SectionDivider />
      </section>

      <WorkCarousel projects={projects} />
      <WhyLine />
      <Playground projects={projects} />
      <ServicesAccord />

      <section className="geoSec geoPack" id="process" data-section-end aria-labelledby="process-title">
        <div className="mercyShell">
          <div className="sec-head">
            <p className="meta">My process</p>
            <h2 className="sec-title" id="process-title">How I work</h2>
            <p className="sec-lede">Five steps. Scroll lights the color. Hover kicks the block.</p>
          </div>
          <ProcessGeo />
        </div>
        <SectionDivider />
      </section>

      <section className="geoSec geoPack" id="tools" data-section-end aria-labelledby="tools-title">
        <div className="mercyShell">
          <div className="sec-head">
            <p className="meta">Stack</p>
            <h2 className="sec-title" id="tools-title">What I work with</h2>
            <p className="sec-lede">Figma at the hub. Real logos, listed clean.</p>
          </div>
          <div className="tools">
            <div className="tools-side">
              <p>Design, AI, and build tools I reach for every week.</p>
            </div>
            <ToolsGeo />
          </div>
        </div>
        <SectionDivider />
      </section>

      <BuiltList />

      <section className="geoSec geoPack" id="faq" data-section-end aria-labelledby="faq-title">
        <div className="mercyShell">
          <div className="sec-head">
            <p className="meta">FAQ</p>
            <h2 className="sec-title" id="faq-title">Questions</h2>
          </div>
          <FaqGeo />
        </div>
        <SectionDivider />
      </section>

      <section className="geoSec geoPack" id="testimonials" data-section-end aria-labelledby="say-title">
        <div className="mercyShell">
          <div className="sec-head">
            <p className="meta">Testimonials</p>
            <h2 className="sec-title" id="say-title">What people say</h2>
            <p className="sec-lede">Notes from people I’ve designed and built with.</p>
          </div>
          <QuotesGeo />
        </div>
        <SectionDivider />
      </section>

      <ContactBadge />

      <section className="geoSec signOff geoPack" data-section-end aria-labelledby="close-title">
        <div className="mercyShell">
          <h2 id="close-title" className="srOnly">Close</h2>
          <SignCloseGeo />
          <Footer />
        </div>
      </section>
    </main>
  );
}
