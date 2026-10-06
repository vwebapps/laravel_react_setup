import * as React from "react"
import { useState } from 'react';
import {InputGroup, InputGroupAddon, InputGroupInput, InputGroupText, InputGroupButton} from "@/components/ui/input-group";
import {Eye, EyeOff} from "lucide-react";

export default function VInputGroupPassword({ label, labelClass, icon, id, name, value, onChange, error, placeholder, ...props }) {

    const [showPassword, setShowPassword] = useState(false);

    return (<>
        <div className="space-y-1.5">
            {
                label && (
                    <label htmlFor={id} className={`text-sm font-medium text-muted-foreground ${labelClass ?? ""}`}>
                        {label}
                    </label>
                )
            }
            <InputGroup aria-invalid={!!error}>
                <InputGroupAddon align="inline-start">
                    <InputGroupText>
                        {icon && icon}
                    </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                    id={id}
                    name={name}
                    type={showPassword ? 'text' : 'password'}
                    placeholder={placeholder || ""}
                    value={value || ''}
                    onChange={onChange}
                    autoComplete="current-password"
                    aria-invalid={!!error}
                    {...props}
                />
                <InputGroupAddon align="inline-end">
                    <InputGroupButton
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? (
                            <EyeOff className="text-muted-foreground" />
                        ) : (
                            <Eye className="text-muted-foreground" />
                        )}
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
            {error && (
                <p className="text-xs text-destructive">{error}</p>
            )}
        </div>
    </>)
}