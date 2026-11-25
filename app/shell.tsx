"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  ViewTransition,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import { offenseList, offenses, pruneAnswers } from "./_lib/assessment/offenses";
import { toQuery } from "./_lib/assessment/params";
import { clearAssessment, readDraft, readDraftOffense, readResult, subscribeAssessment } from "./_lib/assessment/storage";
import { formatDate } from "./_lib/i18n/messages";
import { useLanguage, useT } from "./i18n";
import {
  ArrowRight,
  Book,
  Check,
  Clipboard,
  Close,
  Gear,
  Help,
  Info,
  lawsHref,
  Menu,
  Pen,
  Scale,
  Sidebar,
  site,
  Steps,
} from "./ui";

type NavItem = {
  id: "new" | "assessment" | "results" | "laws" | "settings";
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  active: boolean;
  href?: string;
  onSelect?: () => void;
  unavailable?: string;
};

// sessionStorage doesn't exist on the server.
const getServerSnapshot = () => null;

function useAssessmentState() {
  const resultQuery = useSyncExternalStore(subscribeAssessment, readResult, getServerSnapshot);
  const draftOffense = useSyncExternalStore(subscribeAssessment, readDraftOffense, getServerSnapshot);
  return { resultQuery, draftOffense };
}

function hasUnfinishedAssessment() {
  const d = readDraft();
  if (!d || Object.keys(d.answers).length === 0) return false;
  const answers = pruneAnswers(offenses[d.offense], d.answers);
  return readResult() !== toQuery({ offense: d.offense, via: d.via, answers });
}

// Returns false if the user declines to discard an unfinished assessment.
export function useStartNew() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  return () => {
    if (hasUnfinishedAssessment() && !window.confirm(t.nav.confirmDiscard)) {
      return false;
    }
    clearAssessment();
    if (pathname === "/") document.getElementById("q")?.focus();
    else router.push("/");
    return true;
  };
}

function useNavItems(): NavItem[] {
  const pathname = usePathname();
  const startNew = useStartNew();
  const { resultQuery } = useAssessmentState();
  const t = useT();

  return [
    { id: "new", label: t.nav.newQuestion, Icon: Pen, active: pathname === "/", onSelect: startNew },
    {
      id: "assessment",
      label: t.nav.currentAssessment,
      Icon: Clipboard,
      active: pathname.startsWith("/assessment"),
      href: "/assessment",
    },
    {
      id: "results",
      label: t.nav.results,
      Icon: Scale,
      active: pathname.startsWith("/results"),
      ...(resultQuery
        ? { href: `/results?${resultQuery}` }
        : { unavailable: t.nav.noResultYet }),
    },
    { id: "laws", label: t.nav.laws, Icon: Book, active: pathname.startsWith(lawsHref.page), href: lawsHref.page },
  ];
}

// Kept apart from the main items: the rail shows it at the bottom, next to "Tungkol".
function useSettingsItem(): NavItem {
  const pathname = usePathname();
  const t = useT();
  return { id: "settings", label: t.nav.settings, Icon: Gear, active: pathname.startsWith("/settings"), href: "/settings" };
}

function subscribeToResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

// The server render assumes a wide desktop window.
function useMediaQuery(query: string) {
  return useSyncExternalStore(
    subscribeToResize,
    () => window.matchMedia(query).matches,
    () => true,
  );
}

// Below md: drawer only. md–lg: rail + drawer. lg+: rail + panel (open by default from xl).
const LG = "(min-width: 1024px)";
const XL = "(min-width: 1280px)";
const PANEL_ID = "gabay-panel";
const DRAWER_ID = "gabay-drawer";

type PanelPref = "auto" | "open" | "closed";

// Animate the clip width, not the card, so content doesn't reflow; "auto" uses breakpoints to avoid a load animation.
const panelWidthClasses: Record<PanelPref, string> = {
  open: "lg:mr-0 lg:w-72",
  closed: "lg:-mr-2 lg:w-0",
  auto: "lg:-mr-2 lg:w-0 xl:mr-0 xl:w-72",
};
const panelCardClasses: Record<PanelPref, string> = {
  open: "opacity-100 translate-x-0",
  closed: "opacity-0 -translate-x-3",
  auto: "opacity-0 -translate-x-3 xl:opacity-100 xl:translate-x-0",
};

const railBase =
  "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-200 ease-in-out";

function Tooltip({ children }: { children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute left-full z-10 ml-3 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
      {children}
    </span>
  );
}

function RailNavItem({ item }: { item: NavItem }) {
  const { label, Icon, active, href, onSelect, unavailable } = item;
  const icon = <Icon className="h-5 w-5" />;
  const cls = `${railBase} ${active ? "bg-navy text-white" : "text-muted hover:bg-surface hover:text-ink"}`;

  if (href) {
    return (
      <Link href={href} aria-label={label} aria-current={active ? "page" : undefined} className={cls}>
        {icon}
        <Tooltip>{label}</Tooltip>
      </Link>
    );
  }
  if (unavailable) {
    return (
      <button
        type="button"
        aria-disabled="true"
        aria-label={`${label}: ${unavailable}`}
        className={`${railBase} cursor-not-allowed text-subtle/50`}
      >
        {icon}
        <Tooltip>{unavailable}</Tooltip>
      </button>
    );
  }
  return (
    <button type="button" onClick={onSelect} aria-label={label} className={cls}>
      {icon}
      <Tooltip>{label}</Tooltip>
    </button>
  );
}

function Rail({ guideOpen, onToggleGuide }: { guideOpen: boolean; onToggleGuide: () => void }) {
  const items = useNavItems();
  const settings = useSettingsItem();
  const t = useT();
  const guideLabel = guideOpen ? t.nav.hideGuide : t.nav.showGuide;
  return (
    <aside className="hidden w-16 shrink-0 flex-col items-center py-2 md:flex">
      <Link
        href="/"
        aria-label={t.nav.home}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy font-serif text-lg font-semibold text-white"
      >
        K<span className="text-gold">.</span>
      </Link>
      <div className="my-4 h-px w-8 bg-line" />
      <nav aria-label={t.nav.main} className="flex flex-col items-center gap-2">
        {items.map((item) => (
          <RailNavItem key={item.id} item={item} />
        ))}
        <button
          type="button"
          onClick={onToggleGuide}
          aria-label={guideLabel}
          aria-expanded={guideOpen}
          aria-controls={`${PANEL_ID} ${DRAWER_ID}`}
          className={`${railBase} ${guideOpen ? "bg-surface text-navy" : "text-muted hover:bg-surface hover:text-ink"}`}
        >
          <Steps className="h-5 w-5" />
          <Tooltip>{guideLabel}</Tooltip>
        </button>
      </nav>
      <div className="mt-auto flex flex-col items-center gap-2">
        <RailNavItem item={settings} />
        <Link href={lawsHref.about} aria-label={t.nav.about} className={`${railBase} text-muted hover:bg-surface hover:text-ink`}>
          <Help className="h-5 w-5" />
          <Tooltip>{t.nav.about}</Tooltip>
        </Link>
      </div>
    </aside>
  );
}

function PanelLabel({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">{children}</p>;
}

function PanelSectionLink({ href, children, onNavigate }: { href: string; children: ReactNode; onNavigate?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="group -mx-2 flex items-center justify-between rounded-md px-2 py-1 transition-colors hover:bg-paper"
    >
      <PanelLabel>{children}</PanelLabel>
      <ArrowRight className="h-3.5 w-3.5 text-subtle transition-colors group-hover:text-navy" />
    </Link>
  );
}

function GuidePanel({
  variant,
  onClose,
  onNavigate,
}: {
  variant: "panel" | "drawer";
  onClose: () => void;
  onNavigate?: () => void;
}) {
  const startNew = useStartNew();
  const { draftOffense } = useAssessmentState();
  const { lang, t } = useLanguage();
  const closeLabel = variant === "drawer" ? t.nav.closeMenu : t.nav.hideGuide;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pt-4">
        <h2 className="text-lg font-semibold tracking-tight text-ink">{t.guide.title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          data-autofocus={variant === "drawer" || undefined}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-subtle hover:bg-paper hover:text-ink"
        >
          {variant === "drawer" ? <Close className="h-[18px] w-[18px]" /> : <Sidebar className="h-[18px] w-[18px]" />}
        </button>
      </div>

      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={() => startNew() && onNavigate?.()}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-navy text-sm font-medium text-white transition-colors hover:bg-navy-deep"
        >
          <Pen className="h-4 w-4" />
          {t.nav.newQuestion}
        </button>
      </div>

      <div className="flex-1 space-y-8 overflow-y-auto px-4 py-6">
        {variant === "drawer" && onNavigate && <DrawerNav onNavigate={onNavigate} />}

        <section>
          <PanelSectionLink href={lawsHref.howItWorks} onNavigate={onNavigate}>
            {t.guide.howItWorks}
          </PanelSectionLink>
          <ol className="mt-2 space-y-1">
            {t.guide.steps.map((s, i) => (
              <li key={s.title} className="flex gap-3 py-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-tint text-xs font-medium text-navy">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-sm font-medium text-ink">{s.title}</span>
                  <span className="block text-[13px] leading-snug text-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <PanelSectionLink href={lawsHref.coverage} onNavigate={onNavigate}>
            {t.guide.coverage}
          </PanelSectionLink>
          <ul className="-mx-3 mt-2 space-y-1 text-sm text-ink">
            {offenseList.map((o) => {
              const current = o.id === draftOffense;
              return (
                <li key={o.id}>
                  <Link
                    href={lawsHref.offense(o.id)}
                    onClick={onNavigate}
                    className={`block rounded-lg px-3 py-2 transition-colors hover:bg-paper ${current ? "bg-paper" : ""}`}
                  >
                    {o.name[lang]} <span className="font-mono text-xs text-subtle">{o.ref}</span>
                    {current && <span className="sr-only"> ({t.guide.currentAssessment})</span>}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href={lawsHref.review}
                onClick={onNavigate}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-muted transition-colors hover:bg-paper hover:text-ink"
              >
                {site.lawyerReviewed ? (
                  <Check className="h-4 w-4 shrink-0 text-navy" />
                ) : (
                  <Info className="h-4 w-4 shrink-0 text-gold" />
                )}
                {site.lawyerReviewed ? t.guide.lawyerReviewed : t.guide.notLawyerReviewed}
              </Link>
            </li>
          </ul>
        </section>

        <section>
          <PanelLabel>{t.guide.reminder}</PanelLabel>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            <span className="font-medium text-ink">{t.guide.reminderLead}</span> {t.guide.reminderBody}
          </p>
        </section>
      </div>

      <p className="border-t border-line px-4 py-4 font-mono text-[11px] text-subtle">
        {t.site.lastUpdated}: {formatDate(site.lastUpdated, lang)}
      </p>
    </div>
  );
}

function DrawerNav({ onNavigate }: { onNavigate: () => void }) {
  const items = useNavItems();
  const settings = useSettingsItem();
  const t = useT();
  return (
    <nav aria-label={t.nav.main} className="md:hidden">
      <ul className="-mx-3 space-y-1 text-sm">
        {[...items, settings]
          .filter((item) => item.id !== "new")
          .map(({ id, label, Icon, active, href, unavailable }) => {
            const row = "flex items-center gap-3 rounded-lg px-3 py-2";
            const content = (
              <>
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>
                  {label}
                  {unavailable && <span className="block text-xs text-subtle">{unavailable}</span>}
                </span>
              </>
            );
            return (
              <li key={id}>
                {href ? (
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`${row} transition-colors ${active ? "bg-navy-tint font-medium text-navy" : "text-ink hover:bg-paper"}`}
                  >
                    {content}
                  </Link>
                ) : (
                  <span aria-disabled="true" className={`${row} text-subtle`}>
                    {content}
                  </span>
                )}
              </li>
            );
          })}
        <li>
          <Link href={lawsHref.about} onClick={onNavigate} className="flex items-center gap-3 rounded-lg px-3 py-2 text-ink hover:bg-paper">
            <Help className="h-[18px] w-[18px] shrink-0" />
            {t.nav.about}
          </Link>
        </li>
      </ul>
    </nav>
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Drawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const t = useT();
  const panel = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (returnFocus.current) {
      // Leave focus alone if it already moved somewhere else, e.g. a link the user followed.
      if (panel.current?.contains(document.activeElement) || document.activeElement === document.body) {
        returnFocus.current.focus();
      }
      returnFocus.current = null;
    }
  }, [open]);

  // Trap Tab inside the open drawer.
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !panel.current) return;
    const nodes = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      id={DRAWER_ID}
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.drawer}
      inert={!open}
      onKeyDown={onKeyDown}
      // Visible immediately on open (so focus can move in), hidden only after the slide-out ends.
      className={`fixed inset-0 z-50 lg:hidden ${open ? "visible" : "invisible transition-[visibility] duration-250"}`}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={t.nav.close}
        onClick={onClose}
        className={`absolute inset-0 bg-ink/30 transition-opacity duration-250 ease-in-out ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        ref={panel}
        className={`absolute inset-y-0 left-0 w-[85%] max-w-xs bg-surface shadow-xl transition-transform duration-250 ease-in-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {children}
      </aside>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [panelPref, setPanelPref] = useState<PanelPref>("auto");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isLg = useMediaQuery(LG);
  const isXl = useMediaQuery(XL);
  const t = useT();

  const panelOpen = panelPref === "open" || (panelPref === "auto" && isXl);
  const closeDrawer = () => setDrawerOpen(false);

  // The drawer isn't used from lg up, so don't leave it open if the window grows.
  if (drawerOpen && isLg) setDrawerOpen(false);

  function toggleGuide() {
    if (isLg) setPanelPref(panelOpen ? "closed" : "open");
    else setDrawerOpen((o) => !o);
  }

  return (
    <div className="flex min-h-dvh gap-2 bg-paper-deep/60 p-0 md:p-2 lg:h-dvh">
      <Rail guideOpen={isLg ? panelOpen : drawerOpen} onToggleGuide={toggleGuide} />

      <div
        id={PANEL_ID}
        inert={!panelOpen}
        className={`hidden shrink-0 overflow-hidden transition-[width,margin] duration-250 ease-in-out lg:block ${panelWidthClasses[panelPref]}`}
      >
        <aside
          aria-label={t.guide.title}
          className={`h-full w-72 overflow-hidden rounded-2xl border border-line bg-surface transition-[opacity,translate] duration-250 ease-in-out ${panelCardClasses[panelPref]}`}
        >
          <GuidePanel variant="panel" onClose={() => setPanelPref("closed")} />
        </aside>
      </div>

      <Drawer open={drawerOpen} onClose={closeDrawer}>
        <GuidePanel variant="drawer" onClose={closeDrawer} onNavigate={closeDrawer} />
      </Drawer>

      <main className="relative flex min-w-0 flex-1 flex-col overflow-y-auto bg-paper md:rounded-2xl md:border md:border-line">
        <header className="shrink-0 px-page">
          <div className="mx-auto flex h-16 w-full max-w-workspace items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={t.nav.openMenu}
                aria-expanded={drawerOpen}
                aria-controls={DRAWER_ID}
                className="-ml-2 flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-paper-deep md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link href="/" className="font-serif text-xl font-semibold tracking-tight text-ink">
                KaBatas<span className="text-gold">.</span>
              </Link>
              <span className="hidden text-sm text-subtle sm:inline">
                {t.site.country} · {site.coverage.city}
              </span>
            </div>
            <span className="hidden rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted sm:inline">
              {t.site.disclaimer}
            </span>
          </div>
        </header>

        {/* Route changes run as React transitions, so this crossfades pages (.page-fade in
            globals.css) without delaying navigation. Ordinary state updates don't animate. */}
        <ViewTransition default="page-fade">{children}</ViewTransition>

        <footer className="px-page pb-6 text-center text-xs text-subtle">
          {t.site.footer}
        </footer>
      </main>
    </div>
  );
}
