import Image from "next/image";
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
  { href: "#about", label: "About", icon: "user", spy: "about" },
  { href: "#contact", label: "Contact", icon: "envelope-simple", spy: "contact", bar: true },
  { href: "/lab/build", label: "The build", icon: "code" },
  { href: "/lab", label: "C-LAB", icon: "hard-drives", bar: true }
];

const pad = (n: number) => String(n).padStart(2, "0");

function ExtLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
      {children}
      <Icon name="arrow-up-right" />
    </a>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <li className="reveal lg-tile lg-card">
      <div className="lg-card-head">
        <h3>{project.name}</h3>
        <span className="lg-badges">
          {project.language ? <span className="lg-badge">{project.language}</span> : null}
          {project.stars ? (
            <span className="lg-badge">
              <span aria-hidden="true">★</span>&nbsp;{project.stars}
              <span className="sr-only"> GitHub {project.stars === 1 ? "star" : "stars"}</span>
            </span>
          ) : null}
        </span>
      </div>
      <p>{project.description}</p>
      <ul className="lg-chips" aria-label="Tags">
        {project.stack.slice(0, 2).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="lg-links">
        {project.live ? (
          <ExtLink href={project.live} label={`${project.name} live site`}>
            Live site
          </ExtLink>
        ) : null}
        {project.github ? (
          <ExtLink href={project.github} label={`${project.name} source on GitHub`}>
            Source
          </ExtLink>
        ) : null}
      </div>
    </li>
  );
}

function ServiceCard({ service }: { service: Service }) {
  return (
    <li className="reveal lg-tile lg-card">
      <div className="lg-card-head">
        <h3>{service.title}</h3>
      </div>
      <p>{service.note}</p>
      <ul className="lg-chips" aria-label="Includes">
        {service.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {service.links?.length ? (
        <div className="lg-links">
          {service.links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
      ) : null}
    </li>
  );
}

function SectionHead({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="lg-head">
      <h2 id={id}>{title}</h2>
      {children ? <p>{children}</p> : null}
    </div>
  );
}

export default async function HomePage() {
  const year = new Date().getFullYear();
  const live = await getLabLive();
  const allUp = live ? live.up === live.total && live.unhealthy === 0 && live.online : false;
  const notHealthy = live ? (live.online ? live.total - live.up + live.unhealthy : live.total) : 0;
  const status = live ? { tone: allUp ? ("ok" as const) : ("warn" as const), text: !live.online ? "C-LAB offline" : allUp ? `C-LAB ${live.up}/${live.total} up` : `C-LAB ${notHealthy} not healthy`, href: "/lab" } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteIdentity()).replace(/</g, "\\u003c") }} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteNav brand={site.name} items={NAV} status={status} cta={{ href: "#contact", label: "Contact" }} />

      <main id="main" className="lg-main" tabIndex={-1}>
        <div id="top">
          <section className="lg-hero" aria-labelledby="hero-title">
            <p className="lg-when rise">{site.role}</p>
            <h1 id="hero-title" className="rise">
              {site.headline}
            </h1>
            <p className="lg-lede rise">{site.intro}</p>
            <div className="lg-actions rise">
              <a href="/lab/build" className="lg-btn lg-btn-lg">
                See how I built C-LAB
                <Icon name="arrow-right" />
              </a>
              <a href="#work" className="lg-ghost lg-btn-lg">
                Other projects
              </a>
              {live ? (
                <a className={`lg-pill ${allUp ? "ok" : "warn"}`} href="/lab">
                  <Icon name={allUp ? "check-circle" : "warning"} weight="fill" />
                  {allUp ? "All C-LAB services running" : !live.online ? "C-LAB is offline" : `${notHealthy} C-LAB service${notHealthy === 1 ? "" : "s"} not healthy`}
                  {allUp ? (
                    <small>
                      {live.up}/{live.total} up
                    </small>
                  ) : null}
                </a>
              ) : null}
            </div>
          </section>

          <section className="lg-panel lg-preview reveal" aria-labelledby="preview-title">
            <div className="lg-preview-bar">
              <span>C-LAB / Control panel</span>
              <span>Interface preview · sample data</span>
            </div>
            <a className="shot" href="/lab/build#control-panel" aria-label="See the control panel walkthrough">
              <Image unoptimized src="/lab/images/control-panel.png" width="1440" height="1100" alt="C-LAB control panel home with sample data: a headline count of what needs attention, a backup warning with its fix button, app tiles by group and a machine panel" priority />
            </a>
            <div className="lg-preview-cap">
              <h2 id="preview-title">Alerts, activity and service controls.</h2>
              <p>
                Sample data · <a href="/lab/build">See the walkthrough →</a>
              </p>
            </div>
          </section>

          <section className="lg-panel lg-feature reveal" aria-labelledby="phone-feature-title">
            <div>
              <p className="k">The second screen</p>
              <h2 id="phone-feature-title">
                The phone
                <br />
                status display.
              </h2>
              <p>Transfers, playback, alerts and backups, visible at a glance. Tap for details or swipe over to a clock and calendar.</p>
              <p>
                <a href="/lab/build#phone">See the phone display →</a>
              </p>
            </div>
            <a href="/lab/build#phone" aria-label="Read about the phone display">
              <Image unoptimized src="/lab/images/phone-status.png" width="1600" height="720" alt="Landscape phone status display with sample data: a headline, a backup warning, favourite app tiles and resource readings" loading="lazy" />
              <span className="lg-note">Phone interface · sample data</span>
            </a>
          </section>
        </div>

        {/* Work */}
        <section className="lg-section" aria-labelledby="work">
          <SectionHead id="work" title="Selected work">
            Apps, bots and hardware projects. Source or live links are included where available.
          </SectionHead>
          <ol className="lg-grid two">
            {projects.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </ol>
          <p className="lg-more">
            More on{" "}
            <a href="https://github.com/Ur-cauz" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            .
          </p>
        </section>

        {/* Services + process */}
        <section className="lg-section" aria-labelledby="services">
          <SectionHead id="services" title="What I can build for you" />
          <ul className="lg-grid">
            {site.services.map((service) => (
              <ServiceCard key={service.title} service={service} />
            ))}
          </ul>

          <h3 className="lg-sub">How it works</h3>
          <ol className="lg-steps">
            {site.process.map((step, index) => (
              <li key={step.title} className="reveal lg-tile">
                <span className="n">{pad(index + 1)}</span>
                <strong>{step.title}</strong>
                <p>{step.copy}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* About */}
        <section className="lg-section" aria-labelledby="about">
          <div className="lg-panel lg-pad reveal">
            <h2 id="about">About</h2>
            <p className="about-text">{site.about}</p>
          </div>
        </section>

        {/* Testimonials: only rendered when real quotes exist in content/testimonials.json */}
        {testimonials.length ? (
          <section className="lg-section" aria-labelledby="kind-words">
            <SectionHead id="kind-words" title="Kind words" />
            <ul className="lg-grid">
              {testimonials.map((t) => (
                <li key={`${t.name}-${t.quote.slice(0, 16)}`} className="reveal lg-tile lg-card">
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

        {/* Contact: the one primary action */}
        <section className="lg-section" aria-labelledby="contact">
          <div className="lg-contact">
            <div>
              <p className="k">Contact</p>
              <h2 id="contact">Tell me about your project.</h2>
              <p className="lg-contact-lede">Tell me what you’re building. I’ll reply by email, and we can set up a short call if that helps.</p>
            </div>
            <div className="lg-panel lg-pad">
              <ContactForm services={site.contactServices} email={site.email} />
            </div>
          </div>
        </section>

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
      </main>
    </>
  );
}
