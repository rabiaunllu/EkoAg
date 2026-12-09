import type { DurumEtiketi } from "../types/ekoag";

export function StatusBadge({ status }: { status: DurumEtiketi }) {
  const styles: Record<DurumEtiketi, string> = {
    Güncel: "bg-[#E8F3EC] text-[#256640]",
    Yaklaşıyor: "bg-[#FFF4DE] text-[#92600F]",
    Gecikmiş: "bg-[#FCEAEA] text-[#B52E2E]",
    "Hiç bakım yok": "bg-[#FCEAEA] text-[#B52E2E]",
  };

  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold ${styles[status]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
