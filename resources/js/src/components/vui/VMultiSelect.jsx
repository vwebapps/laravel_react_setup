import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CircleAlert, ChevronDown, Search, X, Check } from "lucide-react";

/**
 * Dropdown multi-select with chips, search, and checkboxes.
 * `value` is an array of option values (strings).
 */
export default function VMultiSelect({
    label,
    id,
    placeholder = "Select courses",
    emptyText = "No courses available",
    options = {},
    value = [],
    onChange,
    error,
    required = false,
    disabled = false,
    labelClass = "",
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const data = options.data || [];
    const labelKey = options.label;
    const valueKey = options.value;
    const selectedSet = useMemo(() => new Set((value || []).map(String)), [value]);

    const optionByValue = useMemo(() => {
        const map = new Map();
        if (!labelKey || !valueKey) {
            return map;
        }
        data.forEach((opt) => map.set(String(opt[valueKey]), opt));
        return map;
    }, [data, labelKey, valueKey]);

    const filtered = useMemo(() => {
        if (!labelKey || !valueKey) {
            return [];
        }
        const q = query.trim().toLowerCase();
        if (!q) {
            return data;
        }
        return data.filter((opt) =>
            String(opt[labelKey] ?? "")
                .toLowerCase()
                .includes(q)
        );
    }, [data, query, labelKey, valueKey]);

    const noOptions = data.length === 0;
    const isDisabled = disabled || noOptions;

    const toggle = (rawValue) => {
        const v = String(rawValue);
        const next = selectedSet.has(v)
            ? [...selectedSet].filter((x) => x !== v)
            : [...selectedSet, v];
        onChange?.(next);
    };

    const removeOne = (e, rawValue) => {
        e.preventDefault();
        e.stopPropagation();
        onChange?.([...selectedSet].filter((x) => x !== String(rawValue)));
    };

    const clearAll = () => onChange?.([]);

    const selectedItems = [...selectedSet]
        .map((v) => optionByValue.get(v))
        .filter(Boolean);

    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={id} className={cn("block text-sm font-medium text-muted-foreground", labelClass)}>
                    {label}
                    {required && <span className="font-bold text-destructive ml-0.5">*</span>}
                </label>
            )}

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                    id={id}
                    type="button"
                    disabled={isDisabled}
                    className={cn(
                        "relative flex min-h-9 w-full flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent px-2.5 py-1.5 pr-9 text-left text-sm transition-colors",
                        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                        isDisabled && "cursor-not-allowed opacity-50",
                        error && "border-destructive ring-1 ring-destructive/30"
                    )}
                >
                    {selectedItems.length === 0 ? (
                        <span className="text-muted-foreground">
                            {noOptions ? emptyText : placeholder}
                        </span>
                    ) : (
                        selectedItems.map((opt) => (
                            <Badge
                                key={opt[valueKey]}
                                variant="primary"
                                className="max-w-full truncate py-0.5 pl-2 pr-1"
                            >
                                <span className="truncate">{opt[labelKey]}</span>
                                {!disabled && (
                                    <button
                                        type="button"
                                        className="rounded p-0.5 hover:bg-primary/20"
                                        aria-label={`Remove ${opt[labelKey]}`}
                                        onClick={(e) => removeOne(e, opt[valueKey])}
                                    >
                                        <X className="size-3" />
                                    </button>
                                )}
                            </Badge>
                        ))
                    )}
                    <ChevronDown
                        className={cn(
                            "pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-transform",
                            open && "rotate-180"
                        )}
                    />
                </PopoverTrigger>

                <PopoverContent align="start" className="w-[min(100vw-2rem,22rem)] p-0">
                    <div className="border-b border-border p-2">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search courses…"
                                className="h-8 pl-8 text-sm"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="max-h-48 overflow-y-auto p-1">
                        {filtered.length === 0 ? (
                            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                                No matches
                            </p>
                        ) : (
                            filtered.map((option) => {
                                const optVal = String(option[valueKey]);
                                const checked = selectedSet.has(optVal);
                                return (
                                    <button
                                        key={optVal}
                                        type="button"
                                        className={cn(
                                            "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-muted",
                                            checked && "bg-muted/60"
                                        )}
                                        onClick={() => toggle(optVal)}
                                    >
                                        <span
                                            className={cn(
                                                "flex size-4 shrink-0 items-center justify-center rounded border border-input",
                                                checked && "border-primary bg-primary text-primary-foreground"
                                            )}
                                        >
                                            {checked && <Check className="size-3" strokeWidth={3} />}
                                        </span>
                                        <span className="truncate text-foreground">{option[labelKey]}</span>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {selectedSet.size > 0 && (
                        <div className="border-t border-border px-2 py-1.5">
                            <button
                                type="button"
                                className="text-xs font-medium text-primary hover:underline"
                                onClick={clearAll}
                            >
                                Clear all ({selectedSet.size})
                            </button>
                        </div>
                    )}
                </PopoverContent>
            </Popover>

            {error && (
                <p className="text-destructive text-xs flex items-center gap-1">
                    <CircleAlert className="w-3 h-3" />
                    {error}
                </p>
            )}
        </div>
    );
}
