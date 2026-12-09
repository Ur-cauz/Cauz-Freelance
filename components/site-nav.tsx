"use client";

import { useEffect, useState } from "react";
import { ClabMark } from "@/components/clab-mark";
import { Icon, type IconName } from "@/components/icon";

export type NavItem = { href: string; label: string; icon: IconName; spy?: string; bar?: boolean };
export type NavStatus = { tone: "ok" | "warn"; text: string; href: string } | null;

/**
 * Lagoon chrome: floating glass top bar with tabs (desktop) and a floating tab bar (mobile).
 * The current section is marked while scrolling. These are the only two blurred layers on the page.
 */
export function SiteNav({ brand, items, status, cta }: { brand: string; items: NavItem[]; status: NavStatus; cta: { href: string; label: string } }) {
  const [current, setCurrent] = useState("top");

  useEffect(() => {
    const ids = items.map((i) => i.spy).filter((x): x is string => Boolean(x));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <>
      <header className="lg-top lg-chrome">
        <a href="#top" className="lg-brand" aria-label={`${brand}, back to top`}>
          <ClabMark />
          <span>{brand}</span>
        </a>
        <nav className="lg-tabs" aria-label="Sections">
          {items.map((i) => (
            <a key={i.label} href={i.href} aria-current={i.spy && i.spy === current ? "page" : undefined}>
              {i.label}
            </a>
          ))}
        </nav>
        <span className="lg-sp" />
        {status ? (
          <a className={`lg-pill ${status.tone}`} href={status.href}>
            <Icon name={status.tone === "ok" ? "check-circle" : "warning"} weight="fill" />
            {status.text}
          </a>
        ) : null}
        <a className="lg-btn" href={cta.href}>
          {cta.label}
        </a>
      </header>
      <nav className="lg-tabbar lg-chrome" aria-label="Sections (mobile)">
        {items
          .filter((i) => i.bar)
          .map((i) => (
            <a key={i.label} href={i.href} aria-current={i.spy && i.spy === current ? "page" : undefined}>
              <Icon name={i.icon} weight={i.spy && i.spy === current ? "fill" : "regular"} />
              {i.label}
            </a>
          ))}
      </nav>
    </>
  );
}
