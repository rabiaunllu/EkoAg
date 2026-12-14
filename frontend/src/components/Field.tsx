import { fieldClass } from "./styles";

export function Field({
  label,
  name,
  type = "text",
  autoComplete,
  placeholder,
  value,
  onChange,
  required = true,
  min,
  max,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  min?: string | number;
  max?: string | number;
}) {
  return (
    <label className="block text-sm font-semibold text-[#35493D]">
      {label}
      <input
        className={`${fieldClass} mt-2 ${type === "date" || type === "time" ? "date-time-field" : ""}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        required={required}
        min={min}
        max={max}
      />
    </label>
  );
}
