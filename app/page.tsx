import { siteIdentity } from "@/lib/seo";
import { ContactForm } from "@/components/contact-form";
import { Icon } from "@/components/icon";
import { SiteNav, type NavItem } from "@/components/site-nav";
import { projects, site, testimonials, type Project, type Service } from "@/lib/content";
import { getLabLive } from "@/lib/lab-status";

export const revalidate = 120; // refreshes the small "containers up" chip

const NAV: NavItem[] = [
  { href: "#top", label: "Home", icon: "house", spy: "top", bar: true },
  { href: "#work", label: "Work", icon: "squares-four", spy: "work", bar: true },
  { href: "#services", label: "Services", icon: "stack", spy: "services", bar: true },
  { href: "/lab", label: "C-LAB", icon: "hard-drives", bar: true },
  { href: "#contact", label: "Contact", icon: "envelope-simple", spy: "contact", bar: true }
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// Where each sticker stands. The peaks in public/hills.svg and hills-phone.svg are drawn for these spots: eight across, or two rows of four.
const WIDE = [120, 200, 110, 215, 125, 195, 105, 180];
const PHONE = [90, 130, 84, 122, 225, 262, 218, 254];
const TILT = [-7, 6, -4, 7, -6, 5, -7, 6];

/** A die-cut sticker from public/stickers. Decorative: the name is always written next to it. */
function Sticker({ id }: { id: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="st" src={`/stickers/${id}.svg`} width="84" height="84" alt="" />;
}

function ExtLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
      {children}
      <Icon name="arrow-up-right" />
    </a>
  );
}

function ProjectBody({ project }: { project: Project }) {
  return (
    <>
      {project.sticker ? <Sticker id={project.sticker} /> : null}
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      <p className="tech">{[project.language, ...project.stack.slice(0, 2)].filter(Boolean).join(", ")}</p>
      <div className="go">
        {project.live ? (
          <ExtLink href={project.live} label={`Open ${project.name}`}>
            Open it
          </ExtLink>
        ) : null}
        {project.github ? (
          <ExtLink href={project.github} label={`${project.name} code on GitHub`}>
            See the code
          </ExtLink>
        ) : null}
      </div>
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  if (!project.image) {
    return (
      <li id={slug(project.name)} className="proj">
        <ProjectBody project={project} />
      </li>
    );
  }
  return (
    <li id={slug(project.name)} className="proj wide">
      <div>
        <ProjectBody project={project} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={project.image} alt={project.imageAlt ?? ""} width="1043" height="1400" loading="lazy" />
    </li>
  );
}

function ServiceRow({ service }: { service: Service }) {
  return (
    <li>
      {service.sticker ? <Sticker id={service.sticker} /> : <span />}
      <h3>{service.title}</h3>
      <div>
        <p>{service.note}</p>
        <p>{service.items.join(", ")}</p>
        {service.links?.length ? (
          <div className="go">
            {service.links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}

export default async function HomePage() {
  const year = new Date().getFullYear();
  const live = await getLabLive();
  const allUp = live ? live.up === live.total && live.unhealthy === 0 && live.online : false;
  const notHealthy = live ? (live.online ? live.total - live.up + live.unhealthy : live.total) : 0;
  const status = live ? { tone: allUp ? ("ok" as const) : ("warn" as const), text: !live.online ? "C-LAB is offline" : allUp ? `C-LAB: all ${live.total} services running` : `C-LAB: ${notHealthy} ${notHealthy === 1 ? "service needs" : "services need"} a look`, href: "/lab" } : null;
  const land = [{ id: "lab", name: "C-LAB", href: "#c-lab" }, ...projects.flatMap((p) => (p.sticker ? [{ id: p.sticker, name: p.name.replace(/^ESP32 /, "").replace(/^Leaderboard Bot$/, "Leaderboard"), href: `#${slug(p.name)}` }] : []))].slice(0, 8);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteIdentity()).replace(/</g, "\\u003c") }} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteNav brand={site.name} items={NAV} status={status} />

      <main id="main" tabIndex={-1}>
        <div id="top">
          <section className="home-hero" aria-labelledby="hero-title">
            <h1 id="hero-title">{site.headline}</h1>
            <p className="lg-lede">{site.intro}</p>
            <div className="lg-actions">
              <a href="#contact" className="lg-btn lg-btn-lg">
                Tell me about your project
              </a>
              <a href="#work" className="lg-ghost lg-btn-lg">
                See my work
              </a>
            </div>
          </section>
          <nav className="land" aria-label="Projects">
            <picture>
              <source media="(max-width: 960px)" srcSet="/hills-phone.svg" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hills.svg" alt="" />
            </picture>
            <ul>
              {land.map((p, i) => (
                <li key={p.id} style={{ "--i": i, "--x": `${(i + 0.5) * 12.5}%`, "--y": `${WIDE[i]}px`, "--px": `${((i % 4) + 0.5) * 25}%`, "--py": `${PHONE[i]}px`, "--t": `${TILT[i]}deg` } as React.CSSProperties}>
                  <a href={p.href}>
                    <Sticker id={p.id} />
                    <b>{p.name}</b>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="lg-main">
        <section id="c-lab" className="home-lab" aria-labelledby="lab-title">
          <div>
            <h2 id="lab-title">C-LAB is my home server.</h2>
            <p>It runs my media, files, DNS and game servers. I built the control panel and the phone display that look after it.</p>
            <div className="lg-actions">
              <a href="/lab/build" className="lg-btn lg-btn-lg">
                See how I built it
              </a>
              <a href="/lab" className="lg-ghost lg-btn-lg">
                Live status
              </a>
            </div>
          </div>
          <figure className="home-shots">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <a className="cut" href="/lab/build#control-panel"><img src="/lab/images/panel-aurora.jpg" width="2160" height="1215" alt="The C-LAB control panel: “All quiet”, a card of server readings, and each app as a sticker on a line of hills" /></a>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <a className="cut" href="/lab/build#phone"><img src="/lab/images/phone-aurora.jpg" width="1600" height="720" alt="The phone display: a large clock, “32 apps running”, app stickers and four readings" loading="lazy" /></a>
            <figcaption>The real screens, with sample data</figcaption>
          </figure>
        </section>

        <section className="lg-section" aria-labelledby="work">
          <h2 id="work" className="big">Things I’ve made</h2>
          <ul className="work">
            {projects.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </ul>
          <p className="li-more">
            There is more on{" "}
            <a href="https://github.com/Ur-cauz" target="_blank" rel="noopener noreferrer">
              my GitHub
            </a>
            .
          </p>
        </section>

        <section className="lg-section" aria-labelledby="services">
          <h2 id="services" className="big">What I can build for you</h2>
          <ul className="serv">
            {site.services.map((service) => (
              <ServiceRow key={service.title} service={service} />
            ))}
          </ul>
        </section>

        <section className="lg-section me" aria-labelledby="about">
          <h2 id="about" className="big">About me</h2>
          <p>{site.about}</p>
        </section>

        {/* Testimonials: only rendered when real quotes exist in content/testimonials.json */}
        {testimonials.length ? (
          <section className="lg-section" aria-labelledby="kind-words">
            <h2 id="kind-words" className="big">Kind words</h2>
            <ul className="lg-grid">
              {testimonials.map((t) => (
                <li key={`${t.name}-${t.quote.slice(0, 16)}`} className="lg-tile lg-card">
                  <figure className="lg-quote">
                    <blockquote>“{t.quote}”</blockquote>
                    <figcaption>
                      <strong>{t.name}</strong>
                      {t.role ? `, ${t.role}` : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="lg-section" aria-labelledby="contact">
          <div className="lg-contact">
            <div>
              <h2 id="contact" className="big">Tell me about your project.</h2>
              <ol className="how" aria-label="How it works">
                {site.process.map((step) => (
                  <li key={step.title}>
                    <strong>{step.title}</strong>
                    <p>{step.copy}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="lg-panel lg-pad">
              <ContactForm services={site.contactServices} email={site.email} />
            </div>
          </div>
        </section>
        </div>
      </main>

      <div className="end">
        <footer className="lg-foot">
          <p>
            © {year} {site.name}. {site.footerNote}
          </p>
          <ul>
            <li>
              <a href="/lab">C-LAB</a>
            </li>
            {site.socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} {...(social.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </>
  );
}
