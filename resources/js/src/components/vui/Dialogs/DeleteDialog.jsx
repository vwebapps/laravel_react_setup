import React, { useState, useEffect } from "react";
import axiosp from "@/services/axiosp";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";

export default function DeleteDialog({
    api,
    deleteId,
    show = false,
    title = "Warning",
    description = "",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
}) {
    if (!show) return null;

    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        try {
            setLoading(true);
            const response = await axiosp.post(`/${api}/${deleteId}`);
            if (response.data.code === 200) {
                toast.success(response.data.message || "Deleted successfully");
                onConfirm();
            }
            else {
                toast.error(response.data.message || "Failed to delete");
            }
        }
        catch (error) {
            toast.error("Error deleting");
            console.error("Error deleting:", error);
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                </div>
                <p className="text-gray-600 mb-3">
                    {description}
                </p>
                <div className="flex justify-end gap-3">
                    <Button
                        variant="outline"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        <X className="w-4 h-4 mr-2" />
                        {cancelLabel}
                    </Button>
                    <Button
                        onClick={handleDelete}
                        disabled={loading}
                        className="bg-red-500 hover:bg-red-600 text-white"
                    >
                        {loading ? (
                            <span className="animate-spin mr-2">⏳</span>
                        ) : (
                            <AlertTriangle className="w-4 h-4 mr-2" />
                        )}
                        {loading ? "Processing..." : confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}