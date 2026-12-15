"use client";

import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Languages,
  MessageSquareText,
  Moon,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Settings,
  SquarePen,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore, ViewTransition, type ReactNode } from "react";
import { offenses, pruneAnswers } from "./_lib/assessment/offenses";
import { toQuery } from "./_lib/assessment/params";
import { clearAssessment, readDraft, readResult, subscribeAssessment } from "./_lib/assessment/storage";
import { langs, messages } from "./_lib/i18n/messages";
import { NavLogo } from "./components/BrandIntro";
import { useLanguage, useT } from "./i18n";
import { setTheme, useTheme } from "./theme";
import { container, lawsHref } from "./ui";

type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  href?: string;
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

function useNavGroups() {
  const pathname = usePathname();
  const resultQuery = useSyncExternalStore(subscribeAssessment, readResult, () => null);
  const t = useT();

  const assessment: NavItem[] = [
    { id: "question", label: t.nav.newQuestion, icon: MessageSquareText, active: pathname === "/", href: "/" },
    {
      id: "assessment",
      label: t.nav.currentAssessment,
      icon: ClipboardList,
      active: pathname.startsWith("/assessment"),
      href: "/assessment",
    },
    {
      id: "results",
      label: t.nav.results,
      icon: Scale,
      active: pathname.startsWith("/results"),
      ...(resultQuery ? { href: `/results?${resultQuery}` } : { unavailable: t.nav.noResultYet }),
    },
  ];
  const resources: NavItem[] = [
    { id: "laws", label: t.nav.laws, icon: BookOpen, active: pathname.startsWith(lawsHref.page), href: lawsHref.page },
    { id: "guide", label: t.guide.title, icon: CircleHelp, active: pathname.startsWith("/gabay"), href: "/gabay" },
  ];
  const settings: NavItem = {
    id: "settings",
    label: t.nav.settings,
    icon: Settings,
    active: pathname.startsWith("/settings"),
    href: "/settings",
  };
  return { assessment, resources, settings };
}

const iconClass = "h-[18px] w-[18px] shrink-0";
const rowBase =
  "relative flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium leading-snug transition-colors duration-150 lg:min-h-10";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function readReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

/* In the tablet rail (md to lg) the sidebar shows icons only; these classes do that. */
function useRail(rail: boolean) {
  return {
    row: rail ? "max-lg:justify-center max-lg:px-0" : "",
    label: rail ? "max-lg:sr-only" : "",
    hide: rail ? "max-lg:hidden" : "",
  };
}

function NavRow({ item, rail, onNavigate }: { item: NavItem; rail: boolean; onNavigate?: () => void }) {
  const { label, icon: Icon, active, href, unavailable } = item;
  const r = useRail(rail);
  const state = unavailable
    ? "cursor-not-allowed text-ink-muted"
    : active
      ? "bg-gold-tint text-gold-strong before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-gold hover:bg-gold-soft"
      : "text-ink-muted hover:bg-hover hover:text-ink";
  const cls = `${rowBase} ${r.row} ${state}`;
  const content = (
    <>
      <Icon className={iconClass} strokeWidth={1.75} aria-hidden />
      <span className={`${r.label} ${active ? "font-semibold" : ""}`}>{label}</span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        title={rail ? label : undefined}
        className={cls}
      >
        {content}
      </Link>
    );
  }
  return (
    <span role="link" aria-disabled="true" aria-current={active ? "page" : undefined} aria-label={`${label}: ${unavailable}`} title={unavailable} className={cls}>
      {content}
    </span>
  );
}

function NavGroup({ title, items, rail, onNavigate }: { title: string; items: NavItem[]; rail: boolean; onNavigate?: () => void }) {
  const r = useRail(rail);
  return (
    <div>
      <h2
        className={`mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted ${r.label}`}
      >
        {title}
      </h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <NavRow item={item} rail={rail} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function LanguageSelect({ rail }: { rail: boolean }) {
  const { lang, setLang, t } = useLanguage();
  const r = useRail(rail);
  return (
    <label
      className={`${rowBase} ${r.hide} cursor-pointer text-ink-muted hover:bg-hover hover:text-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold`}
    >
      <Languages className={iconClass} strokeWidth={1.75} aria-hidden />
      <span className="sr-only">{t.settings.language}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as typeof lang)}
        className="absolute inset-0 w-full cursor-pointer appearance-none rounded-lg bg-transparent pr-9 pl-11 text-sm font-medium text-ink outline-none!"
      >
        {langs.map((id) => (
          <option key={id} value={id} lang={id} className="bg-surface text-ink">
            {messages[id].meta.languageName}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4" aria-hidden />
    </label>
  );
}

function ThemeSwitch({ rail }: { rail: boolean }) {
  const t = useT();
  const dark = useTheme() === "dark";
  const r = useRail(rail);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
      title={rail ? t.nav.darkMode : undefined}
      className={`${rowBase} ${r.row} text-ink-muted hover:bg-hover hover:text-ink`}
    >
      <Sun className={`${iconClass} dark:hidden`} strokeWidth={1.75} aria-hidden />
      <Moon className={`${iconClass} hidden text-gold dark:block`} strokeWidth={1.75} aria-hidden />
      <span className={`flex-1 text-left ${r.label}`}>{t.nav.darkMode}</span>
      {/* Drawn from data-theme, not React state, so it is right on first paint. */}
      <span
        aria-hidden
        className={`relative h-5 w-9 shrink-0 rounded-full bg-line-strong transition-colors duration-150 dark:bg-gold ${r.hide}`}
      >
        <span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-surface transition-transform duration-150 dark:translate-x-4" />
      </span>
    </button>
  );
}

function SidebarContent({ rail, drawerOpen, onNavigate, onExpand, onStartNew }: {
  rail: boolean;
  drawerOpen?: boolean;
  onNavigate?: () => void;
  onExpand?: () => void;
  onStartNew?: () => void;
}) {
  const t = useT();
  const startNew = useStartNew();
  const { assessment, resources, settings } = useNavGroups();
  const r = useRail(rail);

  return (
    <div className={`flex h-full flex-col gap-4 overflow-y-auto overscroll-contain px-3.5 pt-5 pb-4 ${rail ? "max-lg:px-2.5" : ""}`}>
      <div className={`px-2 ${rail ? "max-lg:px-0 max-lg:text-center" : "pr-12"}`}>
        <Link
          href="/"
          onClick={onNavigate}
          aria-label={t.nav.home}
          className={`inline-flex rounded-md ${rail ? "max-lg:justify-center" : ""}`}
        >
          <NavLogo wordmarkClass={r.label} />
        </Link>
        <p className={`pl-[36px] text-xs leading-snug text-ink-muted ${r.hide}`}>{t.nav.tagline}</p>
        {rail && (
          <button
            type="button"
            onClick={onExpand}
            aria-label={t.nav.expandSidebar}
            title={t.nav.expandSidebar}
            aria-expanded={drawerOpen}
            aria-controls="nav-drawer"
            className="mx-auto mt-3 flex size-11 items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-hover hover:text-ink lg:hidden"
          >
            <PanelLeftOpen className={iconClass} strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          if (startNew()) onStartNew?.();
        }}
        title={rail ? t.nav.newAssessment : undefined}
        className={`${rowBase} ${r.row} shrink-0 bg-gold-solid font-semibold text-on-gold transition-[background-color,filter] hover:brightness-105 active:brightness-95`}
      >
        <SquarePen className={iconClass} strokeWidth={1.75} aria-hidden />
        <span className={`text-left ${r.label}`}>{t.nav.newAssessment}</span>
      </button>

      <nav aria-label={t.nav.main} className="shrink-0 space-y-3">
        <NavGroup title={t.nav.groupAssessment} items={assessment} rail={rail} onNavigate={onNavigate} />
        <div className="border-t border-line pt-3">
          <NavGroup title={t.nav.groupResources} items={resources} rail={rail} onNavigate={onNavigate} />
        </div>
      </nav>

      <div className="mt-auto shrink-0 border-t border-line pt-2">
        <NavRow item={settings} rail={rail} onNavigate={onNavigate} />
        <LanguageSelect rail={rail} />
        <ThemeSwitch rail={rail} />
        <p className={`px-3 pt-2 text-xs leading-snug text-ink-muted ${r.hide}`}>{t.site.disclaimer}</p>
      </div>
    </div>
  );
}

/** Slide-out navigation: the whole sidebar on phones, and the expanded rail on tablets. */
function Drawer({ open, onClose, onStartNew }: { open: boolean; onClose: () => void; onStartNew: () => void }) {
  const t = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    dialog.showModal();
    closeRef.current?.focus();
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && onClose();
    wide.addEventListener("change", onWide);
    return () => {
      wide.removeEventListener("change", onWide);
      dialog.close();
    };
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      id="nav-drawer"
      aria-label={t.nav.drawer}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="nav-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(17rem,90vw)] max-w-none overflow-hidden border-r border-line bg-sidebar text-ink"
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label={t.nav.closeMenu}
        className="absolute top-3 right-3 z-10 flex size-11 items-center justify-center rounded-lg bg-sidebar text-ink-muted transition-colors duration-150 hover:bg-hover hover:text-ink"
      >
        <X className="size-5" strokeWidth={1.75} aria-hidden />
      </button>
      <SidebarContent rail={false} onNavigate={onClose} onStartNew={onStartNew} />
    </dialog>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const reducedMotion = useSyncExternalStore(subscribeMotion, readReducedMotion, () => true);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the drawer on any navigation, including the browser's back button.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const close = useCallback(() => setOpen(false), []);
  const openMenu = () => setOpen(true);
  const startNewFromDrawer = () => {
    close();
    if (pathname === "/") requestAnimationFrame(() => document.getElementById("q")?.focus());
  };

  return (
    <div className="flex min-h-dvh flex-col md:pl-rail lg:pl-sidebar">
      {/* Mobile header: panel toggle on the far left, logo on the far right. */}
      <header className="sticky top-0 z-40 flex h-topbar shrink-0 items-center justify-between border-b border-line/60 bg-sidebar/70 px-4 backdrop-blur-lg backdrop-saturate-150 md:hidden">
        <button
          type="button"
          onClick={openMenu}
          aria-label={t.nav.openMenu}
          aria-expanded={open}
          aria-controls="nav-drawer"
          className="-ml-3 flex size-11 items-center justify-center rounded-lg text-ink"
        >
          {open ? (
            <PanelLeftClose className="size-[22px]" strokeWidth={1.75} aria-hidden />
          ) : (
            <PanelLeft className="size-[22px]" strokeWidth={1.75} aria-hidden />
          )}
        </button>
        <Link href="/" aria-label={t.nav.home} className="rounded-md">
          <NavLogo />
        </Link>
      </header>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-rail border-r border-line bg-sidebar md:block lg:w-sidebar">
        <SidebarContent rail drawerOpen={open} onExpand={openMenu} />
      </aside>

      <Drawer open={open} onClose={close} onStartNew={startNewFromDrawer} />

      <main className="relative flex min-w-0 flex-1 flex-col bg-page">
        <ViewTransition default={reducedMotion ? "none" : "page-fade"}>{children}</ViewTransition>

        <footer className={container}>
          <p className="max-w-none border-t border-line py-4 text-center text-xs leading-relaxed text-ink-muted">{t.site.footer}</p>
        </footer>
      </main>
    </div>
  );
}
