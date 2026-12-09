import { Icon } from "./Icon";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`${compact ? "size-9" : "size-11"} flex items-center justify-center rounded-xl bg-[#2F7D4F] text-white`}
      >
        <Icon name="leaf" />
      </span>
      <div>
        <p className={`${compact ? "text-lg" : "text-xl"} font-bold tracking-[-0.03em]`}>EkoAğ</p>
        {!compact && <p className="text-xs text-[#75837A]">Birlikte iyileştir</p>}
      </div>
    </div>
  );
}
