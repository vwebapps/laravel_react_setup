import { X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VAddEditDrawer({
    title1,
    title2,
    onClose,
    handleSubmit,
    loading,
    children,
    maxWidth = "500px",
    footer = true,
    okButton = "Save",
    cancelButton = "Cancel",
}) {
    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div
                className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden
            />
            <div
                style={{ maxWidth }}
                className="relative flex h-full w-full flex-col overflow-y-auto border-l border-border bg-card text-foreground shadow-2xl shadow-primary/10"
            >
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-5 py-4">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {title1}
                        </p>
                        <h3 className="mt-0.5 font-heading text-base font-semibold text-foreground">
                            {title2}
                        </h3>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={onClose}
                        disabled={loading}
                        className="text-muted-foreground hover:text-foreground"
                        title="Close"
                    >
                        <X className="size-4" />
                    </Button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-4 px-5 py-3">{children}</div>

                {/* Footer */}
                {footer && (
                    <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-border bg-card px-5 py-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onClose}
                            disabled={loading}
                        >
                            {cancelButton}
                        </Button>
                        <Button
                            type="button"
                            variant="brand"
                            size="sm"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading && <Loader2 className="size-3.5 animate-spin" />}
                            {loading ? "Saving..." : okButton}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
