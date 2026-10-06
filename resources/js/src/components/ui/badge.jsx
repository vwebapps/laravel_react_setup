import { cva } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
    "inline-flex items-center gap-1 font-semibold",
    {
        variants: {
            variant: {
                primary: "bg-primary/10 text-primary",
                success: "bg-success-muted capitalize text-success-foreground",
                accent: "bg-accent-muted text-accent-foreground",
                secondary: "bg-secondary text-secondary-foreground",
            },
            size: {
                default: "rounded-md px-2 py-0.5 text-[11px]",
                lg: "rounded-lg px-2.5 py-1 text-[11px]",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "default",
        },
    }
);

function Badge({ className, variant, size, ...props }) {
    return (
        <span
            data-slot="badge"
            className={cn(badgeVariants({ variant, size }), className)}
            {...props}
        />
    );
}

export { Badge, badgeVariants };
