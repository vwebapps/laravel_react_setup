import { Input } from "@/components/ui/input";

export default function VInput({
    type,
    label,
    labelClass,
    id,
    name,
    value,
    onChange,
    error,
    placeholder,
    className,
    ...props
}) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={id} className={`block text-sm font-medium text-muted-foreground ${labelClass ?? ""}`}>
                    {label}
                </label>
            )}
            <Input
                id={id}
                name={name}
                type={type || "text"}
                placeholder={placeholder || ""}
                value={value ?? ""}
                onChange={onChange}
                autoComplete="off"
                aria-invalid={!!error}
                className={className}
                {...props}
            />
            {error && (
                <p className="text-xs text-destructive">{error}</p>
            )}
        </div>
    );
}
