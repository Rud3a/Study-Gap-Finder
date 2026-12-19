import { useRef, useState } from "react";

interface StarRatingProps {
  value?: number;
  onChange?: (nextRating: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  label?: string;
  showValue?: boolean;
  allowClear?: boolean;
}

const SIZE_MAP = {
  sm: 15,
  md: 20,
  lg: 26,
};

const GAP_MAP = {
  sm: 3,
  md: 4,
  lg: 6,
};

function clampHalfStep(raw: number): number {
  const clamped = Math.max(0.5, Math.min(5, raw));
  return Math.round(clamped * 2) / 2;
}

function StarIcon({
  fillPercent,
  size,
  idSuffix,
}: {
  fillPercent: number;
  size: number;
  idSuffix: string;
}) {
  const clipId = `star-clip-${idSuffix}`;
  const path =
    "M12 2.2l2.92 5.92 6.53.95-4.73 4.6 1.12 6.5L12 17.1l-5.84 3.07 1.12-6.5-4.73-4.6 6.53-.95L12 2.2z";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="shrink-0 pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={24 * fillPercent} height="24" />
        </clipPath>
      </defs>
      <path
        d={path}
        fill="none"
        stroke="#C7BEB0"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {fillPercent > 0 && (
        <path
          d={path}
          fill="#C28114"
          stroke="#A66B0D"
          strokeWidth="1.2"
          strokeLinejoin="round"
          clipPath={`url(#${clipId})`}
        />
      )}
    </svg>
  );
}

export function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = "md",
  label = "Course rating",
  showValue = true,
  allowClear = false,
}: StarRatingProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const instanceId = useRef(`r-${Math.random().toString(36).slice(2, 8)}`);
  const [previewValue, setPreviewValue] = useState<number | null>(null);

  const pxSize = SIZE_MAP[size];
  const gapPx = GAP_MAP[size];
  const displayValue = previewValue ?? value;
  const interactive = !readOnly && typeof onChange === "function";

  function ratingFromPointer(clientX: number): number {
    const el = trackRef.current;
    if (!el) return value || 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return value || 0;
    const ratio = (clientX - rect.left) / rect.width;
    return clampHalfStep(ratio * 5);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const next = ratingFromPointer(e.clientX);
    setPreviewValue(next);
    onChange(next);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    if (draggingRef.current) {
      const next = ratingFromPointer(e.clientX);
      setPreviewValue(next);
      onChange(next);
    } else if (e.pointerType === "mouse") {
      setPreviewValue(ratingFromPointer(e.clientX));
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive || !draggingRef.current) return;
    draggingRef.current = false;
    const finalRating = ratingFromPointer(e.clientX);
    onChange(finalRating);
    setPreviewValue(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handlePointerLeave() {
    if (!draggingRef.current) {
      setPreviewValue(null);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!interactive) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(clampHalfStep((value || 0) + 0.5));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (value || 0) - 0.5;
      onChange(next < 0.5 ? 0 : next);
    } else if (e.key === "Home") {
      e.preventDefault();
      onChange(0.5);
    } else if (e.key === "End") {
      e.preventDefault();
      onChange(5);
    }
  }

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        ref={trackRef}
        role={interactive ? "slider" : "img"}
        tabIndex={interactive ? 0 : undefined}
        aria-label={
          interactive
            ? `${label} (drag or use arrow keys, out of 5 stars)`
            : `${label}: ${value > 0 ? `${value.toFixed(1)} out of 5 stars` : "not rated"}`
        }
        aria-valuemin={interactive ? 0 : undefined}
        aria-valuemax={interactive ? 5 : undefined}
        aria-valuenow={interactive ? value : undefined}
        aria-valuetext={
          interactive
            ? value > 0
              ? `${value.toFixed(1)} out of 5 stars`
              : "Not rated"
            : undefined
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
        style={{ gap: `${gapPx}px`, touchAction: interactive ? "none" : "auto" }}
        className={`inline-flex items-center select-none rounded-sm ${
          interactive
            ? "cursor-ew-resize py-0.5 focus-visible:outline-2 focus-visible:outline-botanical focus-visible:outline-offset-2"
            : ""
        }`}
      >
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const fill = Math.max(0, Math.min(1, displayValue - (starIndex - 1)));
          return (
            <StarIcon
              key={starIndex}
              fillPercent={fill}
              size={pxSize}
              idSuffix={`${instanceId.current}-${starIndex}`}
            />
          );
        })}
      </div>

      {showValue && (
        <span className="font-mono text-xs tabular-nums text-graphite whitespace-nowrap min-w-[46px]">
          {displayValue > 0 ? `${displayValue.toFixed(1)} / 5` : "Unrated"}
        </span>
      )}

      {allowClear && interactive && value > 0 && (
        <button
          type="button"
          onClick={() => onChange(0)}
          className="text-xs text-stone-muted hover:text-ink underline-offset-2 hover:underline cursor-pointer"
        >
          Clear
        </button>
      )}
    </div>
  );
}
