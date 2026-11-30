"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, ViewTransition, type ReactNode } from "react";
import { offenses, pruneAnswers } from "./_lib/assessment/offenses";
import { toQuery } from "./_lib/assessment/params";
import { clearAssessment, readDraft, readResult, subscribeAssessment } from "./_lib/assessment/storage";
import { useT } from "./i18n";
import { Close, lawsHref, Menu, Scale, site } from "./ui";

type NavItem = {
  id: string;
  label: string;
  active: boolean;
  href?: string;
  onSelect?: () => void;
  unavailable?: string;
};

function hasUnfinishedAssessment() {
  const d = readDraft();
  if (!d || Object.keys(d.answers).length === 0) return false;
  const answers = pruneAnswers(offenses[d.offense], d.answers);
  return readResult() !== toQuery({ offense: d.offense, via: d.via, answers });
}

export function useStartNew() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  return () => {
    if (hasUnfinishedAssessment() && !window.confirm(t.nav.confirmDiscard)) return false;
    clearAssessment();
    if (pathname === "/") document.getElementById("q")?.focus();
    else router.push("/");
    return true;
  };
}

function useNavItems(): NavItem[] {
  const pathname = usePathname();
  const startNew = useStartNew();
  const resultQuery = useSyncExternalStore(subscribeAssessment, readResult, () => null);
  const t = useT();

  return [
    { id: "new", label: t.nav.newQuestion, active: pathname === "/", onSelect: startNew },
    { id: "assessment", label: t.nav.currentAssessment, active: pathname.startsWith("/assessment"), href: "/assessment" },
    {
      id: "results",
      label: t.nav.results,
      active: pathname.startsWith("/results"),
      ...(resultQuery ? { href: `/results?${resultQuery}` } : { unavailable: t.nav.noResultYet }),
    },
    { id: "laws", label: t.nav.laws, active: pathname.startsWith(lawsHref.page), href: lawsHref.page },
    { id: "guide", label: t.guide.title, active: pathname.startsWith("/gabay"), href: "/gabay" },
  ];
}

function NavbarItem({ item, mobile, onClick }: { item: NavItem; mobile?: boolean; onClick?: () => void }) {
  const { label, active, href, onSelect, unavailable } = item;
  const color = unavailable
    ? "cursor-not-allowed text-nav-muted opacity-50"
    : active
      ? "text-nav-accent"
      : "text-nav-muted hover:text-nav-text";
  const cls = `${mobile ? "block w-full px-page py-3 text-left" : "relative"} whitespace-nowrap text-[15px] font-medium transition-colors duration-150 ${color}`;
  const content = (
    <>
      {label}
      {active && !mobile && <span className="absolute inset-x-0 -bottom-2 h-0.5 bg-nav-accent" />}
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} aria-current={active ? "page" : undefined} className={cls}>
        {content}
      </Link>
    );
  }
  if (unavailable) {
    return (
      <span aria-disabled="true" aria-label={`${label}: ${unavailable}`} title={unavailable} className={cls}>
        {label}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        onSelect?.();
        onClick?.();
      }}
      className={cls}
    >
      {content}
    </button>
  );
}

function Navbar() {
  const t = useT();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const items = useNavItems();
  const settings: NavItem = { id: "settings", label: t.nav.settings, active: pathname.startsWith("/settings"), href: "/settings" };

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="navbar sticky top-0 z-40 shrink-0 border-b border-nav-line bg-nav-bg">
      <div className="mx-auto grid h-[76px] max-w-[1600px] grid-cols-[1fr_auto] items-center gap-6 px-6 md:grid-cols-[1fr_auto_1fr] md:px-10 lg:px-16">
        <div className="flex items-center gap-5 justify-self-start">
          <Link href="/" aria-label={t.nav.home} className="flex items-center gap-3 font-display text-[28px] font-bold text-nav-text">
            <Scale className="h-6 w-6 text-nav-accent" />
            KaBatas
          </Link>
          <span className="hidden h-8 w-px bg-nav-line lg:block" />
          <span className="hidden whitespace-nowrap text-sm text-nav-muted lg:inline">
            {t.site.country} · {site.coverage.city}
          </span>
        </div>

        <nav aria-label={t.nav.main} className="hidden md:block">
          <ul className="flex items-center gap-8">
            {items.map((item) => (
              <li key={item.id}>
                <NavbarItem item={item} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex justify-self-end">
          <span className="hidden md:inline">
            <NavbarItem item={settings} />
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={menuOpen}
            aria-controls="navbar-menu"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-nav-text transition-colors duration-150 hover:bg-nav-hover md:hidden"
          >
            {menuOpen ? <Close className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="navbar-menu" aria-label={t.nav.main} className="border-t border-nav-line bg-nav-hover py-2 md:hidden">
          <ul>
            {[...items, settings].map((item) => (
              <li key={item.id}>
                <NavbarItem item={item} mobile onClick={() => setMenuOpen(false)} />
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const dark = pathname === "/" || ["/assessment", "/results", "/batas", "/gabay", "/settings"].some((p) => pathname.startsWith(p));
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className={`relative flex flex-1 flex-col ${dark ? "bg-nav-bg" : "bg-paper"}`}>
        <ViewTransition default="page-fade">{children}</ViewTransition>

        <footer className={dark ? "mx-auto w-full max-w-[1600px] px-6 md:px-10 lg:px-16" : "px-page pb-6"}>
          <p className={dark ? "border-t border-nav-line py-6 text-center text-xs text-nav-muted" : "text-center text-xs text-subtle"}>
            {t.site.footer}
          </p>
        </footer>
      </main>
    </div>
  );
}
