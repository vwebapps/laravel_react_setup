import { cn } from "@/lib/utils";
import { CircleAlert } from "lucide-react";

export default function VSelect({ label, id, name, labelClass = '', placeholder, options = {}, value, onChange, error, required = false, disabled = false, isAllOption = false, style = {} }) {
    
    const selectCls = 'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500/30 transition-colors appearance-none';

    return (
        <div>
            {
                label && (
                    <label htmlFor={id} className={labelClass}>
                        {label}
                        {
                            required &&
                            <span className="font-bold text-red-500">*</span>
                        }
                    </label>
                )
            }
            <select
                id={id}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                disabled={disabled}
                style={style}
                className={cn(selectCls)}
            >
                {isAllOption && <option value="">All</option>}
                {placeholder && <option value="">{placeholder}</option>}
                {options.label && options.value && options.data && options.data.length > 0 &&
                    options.data.map((option, index) => (
                        <option key={index} value={option[options.value]}>{option[options.label]}</option>
                    ))
                }
                {
                    !options.label && !options.value && options.data && options.data.length > 0 &&
                    options.data.map((option, index) => (
                        <option key={index} value={option}>{option}</option>
                    ))
                }

            </select>
            {
                error &&
                <p className="text-red-500 text-xs flex items-center gap-1 mt-1">
                    <CircleAlert className="w-3 h-3 text-red-500" />
                    {error}
                </p>
            }
        </div >
    )
}