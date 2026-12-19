import type { AttentionStatus, CourseConfidence, NodeTier } from "../types";

export const STATUS_META: Record<
  AttentionStatus,
  {
    label: string;
    shortLabel: string;
    textClass: string;
    borderClass: string;
    bgClass: string;
    strokeHex: string;
    symbol: "triangle" | "half" | "check" | "ring";
  }
> = {
  needs_focus: {
    label: "Needs Focus",
    shortLabel: "Needs Focus",
    textClass: "text-gap",
    borderClass: "border-gap",
    bgClass: "bg-gap-soft",
    strokeHex: "#A63A32",
    symbol: "triangle",
  },
  review: {
    label: "Review",
    shortLabel: "Review",
    textClass: "text-review",
    borderClass: "border-review",
    bgClass: "bg-review-soft",
    strokeHex: "#9E5E0E",
    symbol: "half",
  },
  solid: {
    label: "Solid",
    shortLabel: "Solid",
    textClass: "text-solid",
    borderClass: "border-solid",
    bgClass: "bg-solid-soft",
    strokeHex: "#2C5E8A",
    symbol: "check",
  },
  unchecked: {
    label: "Check",
    shortLabel: "Check",
    textClass: "text-graphite",
    borderClass: "border-hairline-strong",
    bgClass: "bg-ivory",
    strokeHex: "#625E57",
    symbol: "ring",
  },
};

export const TIER_META: Record<NodeTier, { number: string; label: string }> = {
  foundation: { number: "01", label: "Prior Foundations" },
  bridge: { number: "02", label: "Bridge Concepts" },
  current: { number: "03", label: "Current Course" },
  target: { number: "04", label: "Target Topic" },
};

export const CONFIDENCE_META: Record<
  CourseConfidence,
  { label: string; textClass: string; description: string }
> = {
  solid: {
    label: "Solid",
    textClass: "text-solid",
    description: "Comfortable applying core ideas quickly.",
  },
  rusty: {
    label: "Rusty",
    textClass: "text-review",
    description: "Remember the concepts, slow on execution.",
  },
  forgot: {
    label: "Forgot Most",
    textClass: "text-gap",
    description: "Likely needs a targeted refresher first.",
  },
};

function MarkerGlyph({ status }: { status: AttentionStatus }) {
  const { symbol, strokeHex } = STATUS_META[status];
  if (symbol === "triangle") {
    return (
      <svg width="11" height="11" viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
        <path d="M6 1.5L10.8 10H1.2L6 1.5Z" fill={strokeHex} />
      </svg>
    );
  }
  if (symbol === "half") {
    return (
      <svg width="11" height="11" viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
        <circle cx="6" cy="6" r="4.5" fill="none" stroke={strokeHex} strokeWidth="1.5" />
        <path d="M6 1.5A4.5 4.5 0 0 1 6 10.5Z" fill={strokeHex} />
      </svg>
    );
  }
  if (symbol === "check") {
    return (
      <svg width="11" height="11" viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
        <path
          d="M2.2 6.4L4.8 9L9.8 3.2"
          fill="none"
          stroke={strokeHex}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
      <circle cx="6" cy="6" r="4" fill="none" stroke={strokeHex} strokeWidth="1.4" />
    </svg>
  );
}

interface StatusMarkerProps {
  status: AttentionStatus;
  className?: string;
}

export function StatusMarker({ status, className = "" }: StatusMarkerProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${meta.textClass} ${className}`}
    >
      <MarkerGlyph status={status} />
      <span>{meta.label}</span>
    </span>
  );
}
