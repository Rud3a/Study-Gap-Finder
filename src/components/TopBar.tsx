import type { ActiveView } from "../types";

interface TopBarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onNewTrace: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: "map", label: "Study Map" },
  { id: "courses", label: "Courses" },
  { id: "trace", label: "Trace Topic" },
  { id: "history", label: "History" },
];

export function TopBar({ activeView, onNavigate, onNewTrace }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate("map")}
          className="font-display text-2xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
        >
          Margin
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "text-ink"
                    : "text-graphite hover:text-ink"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1.35rem] h-[2px] bg-botanical"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onNewTrace}
          className="rounded-md bg-botanical px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-botanical-hover whitespace-nowrap shrink-0 cursor-pointer"
        >
          New Trace
        </button>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between gap-2 overflow-x-auto border-t border-hairline px-4 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                isActive
                  ? "border-botanical text-ink"
                  : "border-transparent text-graphite"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
