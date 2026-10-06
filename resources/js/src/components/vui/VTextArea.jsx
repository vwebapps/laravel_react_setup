import * as React from "react"
import {Textarea} from "@/components/ui/textarea";

export default function VTextArea({ label, labelClass, icon, id, name, value, onChange, error, placeholder, height='' }) {

    return (<>
        <div className="space-y-1.5">
            {
                label && (
                    <label htmlFor={id} className={`text-sm font-medium text-muted-foreground ${labelClass ?? ""}`}>
                        {label}
                    </label>
                )
            }

            <Textarea
                id={id}
                name={name}
                placeholder={placeholder || ""}
                value={value || ''}
                onChange={onChange}
                autoComplete="off"
                aria-invalid={!!error}
                style={{height}}
            />
 
            {error && (
                <p className="text-xs text-destructive">{error}</p>
            )}
        </div>
    </>)
}