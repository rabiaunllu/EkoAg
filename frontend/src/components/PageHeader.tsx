import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-[#2F7D4F]">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.025em] sm:text-[28px]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#65736B]">{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}
