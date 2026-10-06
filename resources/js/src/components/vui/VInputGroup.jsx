import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupText,
} from "@/components/ui/input-group";

export default function VInputGroup({
    type,
    label,
    labelClass,
    icon,
    id,
    name,
    value,
    onChange,
    error,
    placeholder,
    ...props
}) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={id} className={`text-sm font-medium text-muted-foreground ${labelClass ?? ""}`}>
                    {label}
                </label>
            )}
            <InputGroup aria-invalid={!!error}>
                <InputGroupAddon align="inline-start">
                    <InputGroupText>{icon}</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                    id={id}
                    name={name}
                    type={type || "text"}
                    placeholder={placeholder || ""}
                    value={value ?? ""}
                    onChange={onChange}
                    autoComplete="off"
                    aria-invalid={!!error}
                    {...props}
                />
            </InputGroup>
            {error && (
                <p className="text-xs text-destructive">{error}</p>
            )}
        </div>
    );
}