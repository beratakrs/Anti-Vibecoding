import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  aside?: ReactNode;
}

export function PageHeader({ title, description, aside }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-xl">
        <h1 className="text-xl font-semibold tracking-tight text-slate-100">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">
            {description}
          </p>
        )}
      </div>
      {aside && <div className="font-mono text-[12px] text-slate-500">{aside}</div>}
    </div>
  );
}
