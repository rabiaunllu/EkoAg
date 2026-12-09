import { Icon } from "./Icon";
import { PrimaryActionButton } from "./PrimaryActionButton";
import { cardClass } from "./styles";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className={`${cardClass} px-6 py-10 text-center`}>
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#EAF3EC] text-[#2F7D4F]">
        <Icon name="leaf" className="size-7" />
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#65736B]">{description}</p>
      <PrimaryActionButton onClick={onAction} className="mt-5">
        {actionLabel}
      </PrimaryActionButton>
    </div>
  );
}
