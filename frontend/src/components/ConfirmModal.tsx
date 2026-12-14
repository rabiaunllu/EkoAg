import { Icon } from "./Icon";
import { PrimaryActionButton } from "./PrimaryActionButton";
import { cardClass } from "./styles";

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Yine de kaydet",
  cancelLabel = "Vazgeç",
  loading = false,
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#183025]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className={`${cardClass} w-full max-w-md p-6`}>
        <div className="flex items-start gap-3">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
              danger ? "bg-[#FCEAEA] text-[#B52E2E]" : "bg-[#FFF4DE] text-[#92600F]"
            }`}
          >
            <Icon name="warning" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#183025]">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#65736B]">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-12 rounded-xl border border-[#DCE3DD] bg-white px-5 text-sm font-semibold text-[#35493D] hover:bg-[#F7F8F5] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <PrimaryActionButton
            icon={danger ? "trash" : "check"}
            disabled={loading}
            onClick={onConfirm}
            className={danger ? "bg-[#B52E2E] hover:bg-[#992424]" : ""}
          >
            {loading ? "İşleniyor..." : confirmLabel}
          </PrimaryActionButton>
        </div>
      </div>
    </div>
  );
}
