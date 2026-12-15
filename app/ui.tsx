import type { SVGProps } from "react";
import { sources } from "./_lib/assessment/offenses";
import type { OffenseId, Source } from "./_lib/assessment/types";

export const site = {
  lastUpdated: "2026-11-18",
  lawyerReviewed: false,
};

export const offenseSources: Record<OffenseId, Source[]> = {
  theft: [sources.ra10951, sources.rpc],
  estafa: [sources.ra10951, sources.rpc],
  robbery: [sources.rpc_og, sources.ra10951_senate, sources.ra7659, sources.ra9346],
};

export const lawsHref = {
  page: "/batas",
};

/* Shared page styles: every page uses the same frame, header, headings and buttons. */
/* Top breathing room for every page, Home included: 32 / 64 / 80 / 112px. */
export const pageTop = "pt-8 sm:pt-16 lg:pt-20 xl:pt-28";
export const page = `flex-1 bg-nav-bg ${pageTop} pb-8 text-nav-text md:pb-10`;
/* Centered in the space beside the sidebar. Page side padding lives here, once, for every
   page and the footer: 16 / 24 on phones, then 40 / 64 / 96 / 128px. */
export const container = "mx-auto w-full max-w-frame px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32";
export const eyebrow = "text-sm font-semibold uppercase tracking-wider text-nav-accent";
export const titleClass = "text-balance font-display text-[32px] font-extrabold leading-[1.1] tracking-[-0.025em] md:text-[42px]";
export const leadClass = "max-w-2xl text-base leading-relaxed text-nav-muted md:text-lg";
export const subheadClass = "text-sm font-semibold uppercase tracking-wider text-nav-muted";
export const h2Class = "font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-nav-text md:text-[28px]";
/* Card surfaces (Laws, Guide): canvas < card < inset. */
export const surfaceCard = "rounded-xl border border-surface-card-line bg-surface-card";
export const surfaceInset = "rounded-xl border border-surface-inset-line bg-surface-inset";

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-center text-sm leading-snug transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5";
export const primaryButton = `${button} bg-gold-solid font-semibold text-on-gold transition-[background-color,filter] not-disabled:hover:brightness-105 not-disabled:active:brightness-95`;
export const secondaryButton = `${button} border border-nav-line bg-nav-raised font-semibold text-nav-text not-disabled:hover:border-nav-line-strong`;

export function PageHeader({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <header>
      {kicker && <p className={`${eyebrow} mb-3`}>{kicker}</p>}
      <h1 className={`${titleClass} max-w-4xl`}>{title}</h1>
      {lead && <p className={`${leadClass} mt-4`}>{lead}</p>}
    </header>
  );
}

type IconProps = SVGProps<SVGSVGElement>;

function Base({ className = "h-4 w-4", children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export const ArrowRight = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 10h12M11 5l5 5-5 5" />
  </Base>
);

export const ArrowUp = (p: IconProps) => (
  <Base {...p}>
    <path d="M10 16V4M5 9l5-5 5 5" />
  </Base>
);

export const Pen = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16h9a1.5 1.5 0 0 0 1.5-1.5V11" />
    <path d="M14.2 3.3a1.4 1.4 0 0 1 2 2L10 11.5 7.5 12.5l1-2.5 5.7-6.7Z" />
  </Base>
);

export const Book = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H15v12H5.5A1.5 1.5 0 0 0 4 16.5v-12Z" />
    <path d="M4 16.5A1.5 1.5 0 0 0 5.5 18H15v-3M7.5 6.5h4" />
  </Base>
);

export const Help = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10" cy="10" r="7" />
    <path d="M8 8a2 2 0 1 1 2.7 1.9c-.4.1-.7.5-.7 1v.4M10 13.8v.01" />
  </Base>
);

export const Steps = (p: IconProps) => (
  <Base {...p}>
    <path d="M7 5h9M7 10h9M7 15h9" />
    <circle cx="4" cy="5" r=".6" fill="currentColor" />
    <circle cx="4" cy="10" r=".6" fill="currentColor" />
    <circle cx="4" cy="15" r=".6" fill="currentColor" />
  </Base>
);

export const Clipboard = (p: IconProps) => (
  <Base {...p}>
    <rect x="4.5" y="4" width="11" height="13" rx="1.5" />
    <path d="M8 4V3h4v1M7.5 9h5M7.5 12h3" />
  </Base>
);

export const Check = (p: IconProps) => (
  <Base {...p}>
    <path d="m5 10.5 3 3 7-7" />
  </Base>
);

export const ArrowLeft = (p: IconProps) => (
  <Base {...p}>
    <path d="M16 10H4M9 5l-5 5 5 5" />
  </Base>
);

export const External = (p: IconProps) => (
  <Base {...p}>
    <path d="M11 4h5v5M16 4l-7 7M14 12v3.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5H8" />
  </Base>
);

export const ChevronDown = (p: IconProps) => (
  <Base {...p}>
    <path d="m5 8 5 5 5-5" />
  </Base>
);

export const Info = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10" cy="10" r="7" />
    <path d="M10 9v4.5M10 6.5v.01" />
  </Base>
);

export const Phone = (p: IconProps) => (
  <Base {...p}>
    <rect x="6" y="2.5" width="8" height="15" rx="1.5" />
    <path d="M9 14.5h2" />
  </Base>
);

export const Alert = (p: IconProps) => (
  <Base {...p}>
    <path d="M10 3 2.5 16.5h15L10 3Z" />
    <path d="M10 8.5v3.5M10 14.5v.01" />
  </Base>
);

export const Wallet = (p: IconProps) => (
  <Base {...p}>
    <path d="M15 6V4.5A1.5 1.5 0 0 0 13.5 3h-8A1.5 1.5 0 0 0 4 4.5v11A1.5 1.5 0 0 0 5.5 17h10a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 15.5 6H5.5" />
    <path d="M13.5 11.5h.01" />
  </Base>
);

export const Menu = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />
  </Base>
);

export const Spinner = ({ className = "h-4 w-4", ...p }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={`animate-spin ${className}`} {...p}>
    <circle cx="10" cy="10" r="7" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
    <path d="M17 10a7 7 0 0 0-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Scale = (p: IconProps) => (
  <Base {...p}>
    <path d="M10 3v14M6 17h8M4 6h12" />
    <path d="M4 6l-2 5a2 2 0 0 0 4 0L4 6ZM16 6l-2 5a2 2 0 0 0 4 0l-2-5Z" />
  </Base>
);

export const Close = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 5l10 10M15 5 5 15" />
  </Base>
);

export const Gear = (p: IconProps) => (
  <Base {...p}>
    <path d="M15.36 8.36L17.48 8.68L17.48 11.32L15.36 11.64L14.94 12.63L16.23 14.36L14.36 16.23L12.63 14.94L11.64 15.36L11.32 17.48L8.68 17.48L8.36 15.36L7.37 14.94L5.64 16.23L3.77 14.36L5.06 12.63L4.64 11.64L2.52 11.32L2.52 8.68L4.64 8.36L5.06 7.37L3.77 5.64L5.64 3.77L7.37 5.06L8.36 4.64L8.68 2.52L11.32 2.52L11.64 4.64L12.63 5.06L14.36 3.77L16.23 5.64L14.94 7.37Z" />
    <circle cx="10" cy="10" r="2.25" />
  </Base>
);
