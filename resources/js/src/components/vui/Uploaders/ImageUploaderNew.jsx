import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, CircleAlert } from "lucide-react";

const IMAGE_ACCEPT =
    "image/jpeg,image/png,image/jpg,image/webp,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.svg";

const IMAGE_PDF_ACCEPT =
    "image/jpeg,image/png,image/jpg,image/webp,image/gif,image/svg+xml,application/pdf,.jpg,.jpeg,.png,.webp,.gif,.svg,.pdf";

function isFileAccepted(file, accept) {
    if (!file || !accept) return true;

    const name = file.name.toLowerCase();
    const type = (file.type || "").toLowerCase();

    return accept.split(",").some((rule) => {
        const trimmed = rule.trim().toLowerCase();
        if (!trimmed) return false;

        if (trimmed.startsWith(".")) {
            return name.endsWith(trimmed);
        }

        if (trimmed.endsWith("/*")) {
            const prefix = trimmed.slice(0, -1);
            return type.startsWith(prefix);
        }

        return type === trimmed;
    });
}

export default function ImageUploaderNew({
    label = "Upload Image",
    accept = IMAGE_ACCEPT,
    acceptMessage = "JPG, PNG, WebP or SVG only",
    preview,
    onChange,
    onRemove,
    id = "image-upload",
    error = "",
}) {
    const inputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState("");
    const [image, setImage] = useState(null);
    const [localError, setLocalError] = useState("");

    useEffect(() => {
        if (preview && preview !== "undefined" && preview !== "null") {
            setImagePreview(preview);
        } else {
            setImagePreview("");
        }
    }, [preview]);

    const handleChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!isFileAccepted(file, accept)) {
            setLocalError(acceptMessage);
            e.target.value = "";
            return;
        }

        setLocalError("");
        setImage(file);

        if (file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setImagePreview(file.name);
        }

        onChange(file);
    };

    const handleRemove = () => {
        setImage(null);
        setImagePreview("");
        setLocalError("");
        if (inputRef.current) {
            inputRef.current.value = "";
        }
        onRemove();
    };

    const displayError = error || localError;
    const isImagePreview =
        imagePreview &&
        (imagePreview.startsWith("data:image") ||
            imagePreview.startsWith("blob:") ||
            /\.(jpe?g|png|gif|webp|svg)(\?|$)/i.test(imagePreview));

    return (
        <div className="space-y-1.5">
            {label && (
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
            )}

            {imagePreview ? (
                <div className="relative">
                    <div className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/30">
                        {isImagePreview ? (
                            <img
                                src={imagePreview}
                                alt={`${label} preview`}
                                className="size-16 rounded object-cover"
                            />
                        ) : (
                            <div className="flex size-16 items-center justify-center rounded bg-muted text-xs font-medium text-muted-foreground">
                                PDF
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">
                                {image?.name || `${label} file`}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {image?.size
                                    ? `${(image.size / 1024).toFixed(2)} KB`
                                    : "File selected"}
                            </p>
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
                            <X className="size-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="relative">
                    <input
                        ref={inputRef}
                        type="file"
                        id={id}
                        accept={accept}
                        onChange={handleChange}
                        className="hidden"
                    />
                    <label
                        htmlFor={id}
                        className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border transition-colors hover:bg-muted/30"
                    >
                        <Upload className="mb-2 size-8 text-muted-foreground" />
                        <p className="text-sm font-medium text-foreground">
                            Click to upload {label}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{acceptMessage}</p>
                    </label>
                </div>
            )}

            {displayError && (
                <p className="flex items-center gap-1 text-xs text-destructive">
                    <CircleAlert className="size-3 shrink-0" />
                    {displayError}
                </p>
            )}
        </div>
    );
}

const APK_ACCEPT =
    "application/vnd.android.package-archive,.apk,application/octet-stream";

export { IMAGE_ACCEPT, IMAGE_PDF_ACCEPT, APK_ACCEPT };