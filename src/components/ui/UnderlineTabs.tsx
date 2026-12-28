"use client";

interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface UnderlineTabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
}

/** Quiet underline tabs — replaces rows of pill buttons. */
export function UnderlineTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
}: UnderlineTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex gap-5 overflow-x-auto border-b border-white/[0.08]"
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`relative shrink-0 cursor-pointer pb-2.5 text-[13px] transition-colors ${
              active
                ? "text-slate-100 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-slate-100"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {item.label}
            {typeof item.count === "number" && (
              <span className="ml-1.5 font-mono text-[11px] text-slate-600">
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
