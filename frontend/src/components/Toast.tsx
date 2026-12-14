import { Icon } from "./Icon";

export type ToastType = "success" | "warning" | "error";

export function Toast({
  message,
  type = "success",
  onClose,
}: {
  message: string;
  type?: ToastType;
  onClose: () => void;
}) {
  const bg =
    type === "error"
      ? "bg-[#A52F2F]"
      : type === "warning"
        ? "bg-[#805614]"
        : "bg-[#183025]";

  const iconName = type === "error" || type === "warning" ? "warning" : "check";

  return (
    <div
      role="status"
      className={`fixed bottom-24 left-4 right-4 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-2xl p-3 text-sm font-medium text-white shadow-xl md:bottom-6 md:left-auto md:right-6 ${bg}`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15">
        <Icon name={iconName} className="size-4" />
      </span>
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="flex size-12 items-center justify-center rounded-xl hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
        aria-label="Bildirimi kapat"
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
