import React, { useRef, useState } from "react";
import { CheckCircle2, FileText, Video, File, Image, Upload, X, ExternalLink } from "lucide-react";
import { cn } from "cn";

/**
 * Detect media type from filename or extension
 */
export function detectMediaType(filename = "") {
    if (!filename) return "pdf";
    const ext = filename.split(".").pop().toLowerCase();

    if (["mp4", "mkv", "webm", "mov", "avi", "3gp", "m4v"].includes(ext)) {
        return "video";
    }
    if (["pdf"].includes(ext)) {
        return "pdf";
    }
    if (["doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt"].includes(ext)) {
        return "doc";
    }
    if (["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(ext)) {
        return "image";
    }
    return "doc";
}

const DEFAULT_ACCEPT =
    ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.mp4,.mkv,.webm,.mov,image/*";

function formatAcceptHint(accept) {
    const raw = (accept || DEFAULT_ACCEPT).toLowerCase().replace(/\s/g, "");

    const hasVideo =
        raw.includes("mp4") ||
        raw.includes("mkv") ||
        raw.includes("webm") ||
        raw.includes("video");
    const hasOffice =
        raw.includes(".doc") ||
        raw.includes(".ppt") ||
        raw.includes(".xls") ||
        raw.includes(".txt");
    const hasPdf = raw.includes("pdf");
    const hasImage = raw.includes("image") || raw.includes(".jpg") || raw.includes(".png");

    if (hasVideo || hasOffice) {
        return "PDF, Video MP4, Word, PPT or Image";
    }
    if (hasImage && hasPdf) {
        return "JPG, PNG, WebP or PDF (max 5MB)";
    }
    if (hasImage && !hasPdf) {
        return "JPG, PNG or WebP (max 5MB)";
    }
    if (hasPdf && !hasImage) {
        return "PDF only (max 5MB)";
    }

    return "Choose a supported file type";
}

/**
 * Reusable Modern Document & Video File Uploader with drag & drop
 * Strictly follows UI-THEME.md tokens
 */
export default function DocumentUploader({
    id,
    label = "Upload File (PDF, Video, DOC, PPT)",
    description = "",
    file = null,
    fileName = "",
    fileUrl = "",
    preview = "",
    mediaType = "",
    accept = DEFAULT_ACCEPT,
    onChange = () => {},
    onRemove,
    error = "",
    disabled = false,
    className = "",
}) {
    const dropzoneHint = description || formatAcceptHint(accept);
    const inputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFile = (selected) => {
        if (selected) {
            const detected = detectMediaType(selected.name);
            onChange(selected, detected);
        } else {
            onChange(null, "pdf");
        }
    };

    const handleFileChange = (e) => {
        const selected = e.target.files?.[0] || null;
        handleFile(selected);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (disabled) return;
        const droppedFile = e.dataTransfer.files?.[0] || null;
        handleFile(droppedFile);
    };

    const resolvedUrl = fileUrl || preview || "";
    const activeName = file ? file.name : (fileName || (resolvedUrl ? resolvedUrl.split("/").pop() : ""));
    const hasExistingFile = Boolean((fileName || resolvedUrl) && !file);
    const activeType = mediaType || detectMediaType(activeName);

    const renderTypeIcon = (type) => {
        switch (type) {
            case "video":
                return <Video className="size-4 text-accent" />;
            case "image":
                return <Image className="size-4 text-primary" />;
            case "doc":
                return <File className="size-4 text-primary" />;
            default:
                return <FileText className="size-4 text-destructive" />;
        }
    };

    return (
        <div className={`space-y-1.5 ${className}`}>
            {label && (
                <label
                    htmlFor={id}
                    className="block text-sm font-medium text-muted-foreground"
                >
                    {label}
                </label>
            )}

            {/* Hidden native input */}
            <input
                ref={inputRef}
                type="file"
                id={id}
                accept={accept}
                disabled={disabled}
                onChange={handleFileChange}
                className="hidden"
            />

            {/* Active file preview (newly selected or existing file) */}
            {file || hasExistingFile ? (
                <div className="group relative flex items-center justify-between rounded-xl border border-border/80 bg-card p-2.5 shadow-xs transition-all hover:border-primary/40">
                    <div className="flex min-w-0 items-center gap-2.5 pr-2">
                        {/* Type Icon Badge */}
                        <div
                            className={cn(
                                "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                                activeType === "video" && "bg-accent/15",
                                activeType === "pdf" && "bg-destructive/10",
                                activeType === "image" && "bg-primary/10",
                                activeType === "doc" && "bg-primary/10"
                            )}
                        >
                            {renderTypeIcon(activeType)}
                        </div>

                        {/* File Details */}
                        <div className="min-w-0">
                            <p
                                className="truncate text-xs font-semibold text-foreground"
                                title={activeName}
                            >
                                {activeName}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                <span
                                    className={cn(
                                        "inline-flex items-center rounded px-1.5 py-0.2 text-[9.5px] font-bold uppercase tracking-wider",
                                        activeType === "video" && "bg-accent/10 text-accent",
                                        activeType === "pdf" && "bg-destructive/10 text-destructive",
                                        (activeType === "doc" || activeType === "image") && "bg-primary/10 text-primary"
                                    )}
                                >
                                    {activeType}
                                </span>

                                {file?.size && (
                                    <span>
                                        {file.size > 1024 * 1024
                                            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                                            : `${(file.size / 1024).toFixed(0)} KB`}
                                    </span>
                                )}

                                {hasExistingFile && (
                                    <span className="inline-flex items-center gap-1 font-medium text-success-foreground">
                                        <CheckCircle2 className="size-3 text-success" />
                                        Saved
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex shrink-0 items-center gap-1">
                        {resolvedUrl && (
                            <a
                                href={resolvedUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-primary hover:bg-primary/10 transition-colors"
                                title="View uploaded file"
                            >
                                <ExternalLink className="size-3" />
                                <span className="hidden sm:inline">View</span>
                            </a>
                        )}

                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            disabled={disabled}
                            className="inline-flex h-7 items-center rounded-lg px-2 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50"
                            title="Replace file"
                        >
                            Change
                        </button>

                        {onRemove && (
                            <button
                                type="button"
                                onClick={onRemove}
                                disabled={disabled}
                                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50"
                                title="Remove file"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                /* Premium Drag & Drop Empty State */
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => !disabled && inputRef.current?.click()}
                    className={cn(
                        "group relative flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed px-3.5 py-2.5 transition-all duration-200",
                        isDragging
                            ? "border-primary bg-primary/10 ring-2 ring-primary/20 scale-[0.99]"
                            : "border-border/80 bg-card hover:border-primary/50 hover:bg-primary/[0.03] hover:shadow-xs",
                        disabled && "cursor-not-allowed opacity-50"
                    )}
                >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105 group-hover:bg-primary/15">
                        <Upload className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-foreground">
                            <span className="font-semibold text-primary underline-offset-2 group-hover:underline">
                                Choose file
                            </span>{" "}
                            or drag & drop here
                        </p>
                        <p className="truncate text-[10.5px] text-muted-foreground">
                            {dropzoneHint}
                        </p>
                    </div>
                </div>
            )}

            {error && (
                <p className="text-[11px] font-medium text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
