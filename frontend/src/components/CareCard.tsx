import type { DurumEtiketi } from "../types/ekoag";
import { Icon, type IconName } from "./Icon";
import { PrimaryActionButton } from "./PrimaryActionButton";
import { StatusBadge } from "./StatusBadge";
import { cardClass } from "./styles";

export function CareCard({
  title,
  subtitle,
  meta,
  status,
  icon,
  actionLabel,
  onAction,
  onOpen,
  badgeText,
}: {
  title: string;
  subtitle: string;
  meta: string;
  status: DurumEtiketi;
  icon: IconName;
  actionLabel: string;
  onAction: () => void;
  onOpen?: () => void;
  badgeText?: string;
}) {
  return (
    <article className={`${cardClass} p-4 sm:p-5`}>
      <div className="flex items-start gap-3.5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EC] text-[#2F7D4F]">
          <Icon name={icon} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <button
              type="button"
              onClick={onOpen}
              className="min-h-12 flex-1 text-left focus-visible:outline-2 focus-visible:outline-[#2F7D4F]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold leading-snug text-[#183025]">{title}</h3>
                {badgeText && (
                  <span className="rounded-md bg-[#E8F3EC] px-2 py-0.5 text-[11px] font-semibold text-[#256640]">
                    {badgeText}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-[#65736B]">{subtitle}</p>
            </button>
            <StatusBadge status={status} />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF0EC] pt-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A867F]">
              <Icon name="clock" className="size-4" />
              {meta}
            </span>
            <PrimaryActionButton icon={icon === "leaf" ? "water" : "check"} onClick={onAction}>
              {actionLabel}
            </PrimaryActionButton>
          </div>
        </div>
      </div>
    </article>
  );
}
