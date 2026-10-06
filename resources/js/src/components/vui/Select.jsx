import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

export default function Select({
    label,
    id,
    name,
    labelClass = '',
    placeholder,
    options = {},
    value,
    onChange,
    error,
    required = false,
    disabled = false,
    isAllOption = false,
    style = {},
    className = '',
}) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={id} className={cn("block text-sm font-medium text-muted-foreground", labelClass)}>
                    {label}
                    {required && <span className="font-bold text-destructive ml-0.5">*</span>}
                </label>
            )}
            <div className="relative">
                <select
                    id={id}
                    name={name}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    style={style}
                    className={cn(
                        "h-9 w-full appearance-none rounded-lg border border-input bg-transparent px-2.5 pr-8 text-sm text-foreground transition-colors focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
                        className
                    )}
                >
                    {isAllOption && <option value="" className="bg-white">All</option>}
                    {placeholder && <option value="" className="bg-white">{placeholder}</option>}
                    {options.label && options.value && options.data && options.data.length > 0 &&
                        options.data.map((option, index) => (
                            <option key={index} value={option[options.value]} className="bg-white">
                                {option[options.label]}
                            </option>
                        ))
                    }
                    {!options.label && !options.value && options.data && options.data.length > 0 &&
                        options.data.map((option, index) => (
                            <option key={index} value={option} className="bg-white">
                                {option}
                            </option>
                        ))
                    }
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted-foreground">
                    <ChevronDown className="size-4" />
                </div>
            </div>
            {error && (
                <p className="mt-1 text-xs text-destructive flex items-center gap-1">
                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {error}
                </p>
            )}
        </div>
    );
}