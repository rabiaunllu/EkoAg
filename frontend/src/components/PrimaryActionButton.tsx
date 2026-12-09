import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export function PrimaryActionButton({
  children,
  icon = "plus",
  onClick,
  type = "button",
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  icon?: IconName;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2F7D4F] px-5 font-semibold text-white shadow-[0_1px_2px_rgba(30,80,50,.18),0_6px_14px_rgba(47,125,79,.14)] transition-[background-color,scale,opacity] hover:bg-[#286B44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7D4F] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${className}`}
    >
      <Icon name={icon} />
      {children}
    </button>
  );
}
