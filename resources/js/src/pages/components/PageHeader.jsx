import React from "react";
import { Link, useNavigate } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { cn } from "cn";

function renderIcon(icon, defaultClassName = "size-4") {
    if (!icon) return null;
    if (React.isValidElement(icon)) {
        return icon;
    }
    if (typeof icon === "function" || (typeof icon === "object" && icon !== null)) {
        const IconComponent = icon;
        return <IconComponent className={defaultClassName} />;
    }
    return icon;
}

function HeaderButton({ button, index }) {
    const variant = button.variant ?? "brand";
    const size = button.size ?? "sm";
    const btnContent = (
        <>
            {button.icon && (
                <span className="inline-flex shrink-0 items-center [&>svg]:size-3.5 [&_svg]:size-3.5">
                    {renderIcon(button.icon, "size-3.5")}
                </span>
            )}
            <span>{button.text || button.label}</span>
        </>
    );

    const className = cn(
        buttonVariants({ variant, size }),
        "shrink-0",
        button.disabled && "pointer-events-none opacity-50",
        button.className
    );

    if (button.to || button.href) {
        return (
            <Link
                key={index}
                to={button.to || button.href}
                className={className}
                onClick={button.onClick}
            >
                {btnContent}
            </Link>
        );
    }

    return (
        <Button
            key={index}
            onClick={button.onClick}
            variant={variant}
            size={size}
            className={cn("shrink-0", button.className)}
            disabled={button.disabled}
            type={button.type || "button"}
        >
            {btnContent}
        </Button>
    );
}

export default function PageHeader({
    title,
    subtitle = "",
    icon,
    badge,
    breadcrumbs = [],
    backUrl,
    onBack,
    buttons = [],
    actions,
    children,
    divider = true,
    className,
}) {
    const navigate = useNavigate();

    return (
        <div className={cn("mb-5 space-y-3", className)}>
            {breadcrumbs.length > 0 && (
                <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {breadcrumbs.map((crumb, idx) => {
                        const isLast = idx === breadcrumbs.length - 1;
                        return (
                            <span key={idx} className="inline-flex items-center gap-1.5">
                                {idx > 0 && <ChevronRight className="size-3.5 text-muted-foreground/60" />}
                                {crumb.href && !isLast ? (
                                    <Link to={crumb.href} className="transition-colors hover:text-primary">
                                        {crumb.label}
                                    </Link>
                                ) : (
                                    <span className={cn(isLast && "font-medium text-foreground")}>
                                        {crumb.label}
                                    </span>
                                )}
                            </span>
                        );
                    })}
                </nav>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    {(onBack || backUrl) && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={onBack ? onBack : () => navigate(backUrl)}
                            className="shrink-0 text-muted-foreground hover:text-foreground"
                            title="Go back"
                            type="button"
                        >
                            <ArrowLeft className="size-4" />
                        </Button>
                    )}

                    {icon && (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            {renderIcon(icon, "size-5")}
                        </div>
                    )}

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="truncate font-heading text-xl font-semibold tracking-tight text-foreground">
                                {title}
                            </h1>
                            {badge && (
                                typeof badge === "string" ? (
                                    <Badge variant="primary">{badge}</Badge>
                                ) : (
                                    badge
                                )
                            )}
                        </div>
                        {subtitle && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>

                {(buttons.length > 0 || actions) && (
                    <div className="flex shrink-0 items-center gap-2 overflow-x-auto">
                        {actions}
                        {buttons.map((button, index) => {
                            if (!button) return null;
                            if (React.isValidElement(button)) {
                                return <React.Fragment key={index}>{button}</React.Fragment>;
                            }
                            return <HeaderButton key={index} button={button} index={index} />;
                        })}
                    </div>
                )}
            </div>

            {children && <div>{children}</div>}

            {divider && <hr className="border-border" />}
        </div>
    );
}
