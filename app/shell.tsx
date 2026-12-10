"use client";

import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Languages,
  Menu,
  MessageSquareText,
  Moon,
  PanelLeftOpen,
  Scale,
  Settings,
  SquarePen,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, ViewTransition, type ReactNode } from "react";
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
  "relative flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors duration-150";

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
    ? "cursor-not-allowed text-ink-muted opacity-50"
    : active
      ? "bg-gold-tint text-gold-strong before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-gold"
      : "text-ink-muted hover:bg-hover hover:text-ink";
  const cls = `${rowBase} ${r.row} ${state}`;
  const content = (
    <>
      <Icon className={iconClass} strokeWidth={1.75} aria-hidden />
      <span className={`truncate ${r.label}`}>{label}</span>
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
    <span aria-disabled="true" aria-label={`${label}: ${unavailable}`} title={unavailable} className={cls}>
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
      <ul className="space-y-0.5">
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
        className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-6 text-[15px] font-medium text-ink outline-none!"
      >
        {langs.map((id) => (
          <option key={id} value={id} lang={id}>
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
      <Moon className={iconClass} strokeWidth={1.75} aria-hidden />
      <span className={`flex-1 truncate text-left ${r.label}`}>{t.nav.darkMode}</span>
      {/* Drawn from data-theme, not React state, so it is right on first paint. */}
      <span
        aria-hidden
        className={`relative h-5 w-9 shrink-0 rounded-full bg-line-strong transition-colors duration-150 dark:bg-gold ${r.hide}`}
      >
        <span className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-surface shadow-sm transition-transform duration-150 dark:translate-x-4" />
      </span>
    </button>
  );
}

function SidebarContent({ rail, onNavigate, onExpand }: { rail: boolean; onNavigate?: () => void; onExpand?: () => void }) {
  const t = useT();
  const startNew = useStartNew();
  const { assessment, resources, settings } = useNavGroups();
  const r = useRail(rail);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={`px-5 pt-6 pb-5 ${rail ? "max-lg:px-0 max-lg:text-center" : ""}`}>
        <Link
          href="/"
          onClick={onNavigate}
          aria-label={t.nav.home}
          className={`inline-flex rounded-md ${rail ? "max-lg:justify-center" : ""}`}
        >
          <NavLogo wordmarkClass={r.label} />
        </Link>
        <p className={`mt-1 pl-[36px] text-xs text-ink-muted ${r.hide}`}>{t.nav.tagline}</p>
        {rail && (
          <button
            type="button"
            onClick={onExpand}
            aria-label={t.nav.expandSidebar}
            title={t.nav.expandSidebar}
            className="mx-auto mt-4 flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-hover hover:text-ink lg:hidden"
          >
            <PanelLeftOpen className={iconClass} strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </div>

      <div className={`px-4 ${rail ? "max-lg:px-3" : ""}`}>
        <button
          type="button"
          onClick={() => {
            if (startNew()) onNavigate?.();
          }}
          title={rail ? t.nav.newAssessment : undefined}
          className={`flex h-11 w-full items-center gap-2.5 rounded-lg bg-gold-solid px-4 text-[15px] font-semibold text-on-gold shadow-sm transition duration-150 hover:brightness-105 active:scale-[0.98] ${rail ? "max-lg:justify-center max-lg:px-0" : ""}`}
        >
          <SquarePen className={iconClass} strokeWidth={2} aria-hidden />
          <span className={`truncate ${r.label}`}>{t.nav.newAssessment}</span>
        </button>
      </div>

      <nav aria-label={t.nav.main} className={`mt-7 min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4 ${rail ? "max-lg:px-3" : ""}`}>
        <NavGroup title={t.nav.groupAssessment} items={assessment} rail={rail} onNavigate={onNavigate} />
        <div className={rail ? "max-lg:border-t max-lg:border-line max-lg:pt-6" : ""}>
          <NavGroup title={t.nav.groupResources} items={resources} rail={rail} onNavigate={onNavigate} />
        </div>
      </nav>

      <div className={`space-y-0.5 border-t border-line px-4 pt-3 pb-4 ${rail ? "max-lg:px-3" : ""}`}>
        <NavRow item={settings} rail={rail} onNavigate={onNavigate} />
        <LanguageSelect rail={rail} />
        <ThemeSwitch rail={rail} />
        <p className={`px-3 pt-3 text-xs leading-snug text-ink-muted ${r.hide}`}>{t.site.disclaimer}</p>
      </div>
    </div>
  );
}

/** Slide-out navigation: the whole sidebar on phones, and the expanded rail on tablets. */
function Drawer({ open, onClose, returnFocus }: { open: boolean; onClose: () => void; returnFocus: () => void }) {
  const t = useT();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && onClose();
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    root.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      root.style.overflow = "";
      returnFocus();
    };
  }, [open, onClose, returnFocus]);

  return (
    <div
      inert={!open}
      // Closed, `inert` keeps it out of the tab order and the accessibility tree.
      className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
    >
      <div
        aria-hidden
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        id="nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.drawer}
        className={`absolute inset-y-0 left-0 w-[min(17rem,85vw)] border-r border-line bg-sidebar shadow-xl transition-transform duration-200 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.nav.closeMenu}
          className="absolute top-5 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-hover hover:text-ink"
        >
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>
        <SidebarContent rail={false} onNavigate={onClose} />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const trigger = useRef<HTMLElement | null>(null);

  // Close the drawer on any navigation, including the browser's back button.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const openFrom = (el: HTMLElement) => {
    trigger.current = el;
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);
  const returnFocus = useCallback(() => {
    const el = trigger.current;
    if (el?.isConnected && el.offsetParent !== null) el.focus();
    trigger.current = null;
  }, []);

  return (
    <div className="flex min-h-dvh flex-col md:pl-rail lg:pl-sidebar">
      <header className="sticky top-0 z-40 flex h-topbar shrink-0 items-center gap-2 border-b border-line bg-page/90 px-3 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={(e) => openFrom(e.currentTarget)}
          aria-label={t.nav.openMenu}
          aria-expanded={open}
          aria-controls="nav-drawer"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors duration-150 hover:bg-hover"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>
        <Link href="/" aria-label={t.nav.home} className="rounded-md">
          <NavLogo />
        </Link>
      </header>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-rail border-r border-line bg-sidebar md:block lg:w-sidebar">
        <SidebarContent rail onExpand={() => openFrom(document.activeElement as HTMLElement)} />
      </aside>

      <Drawer open={open} onClose={close} returnFocus={returnFocus} />

      <main className="relative flex min-w-0 flex-1 flex-col bg-page">
        <ViewTransition default="page-fade">{children}</ViewTransition>

        <footer className={container}>
          <p className="border-t border-line py-6 text-center text-sm text-ink-muted">{t.site.footer}</p>
        </footer>
      </main>
    </div>
  );
}
