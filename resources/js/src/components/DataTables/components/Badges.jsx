export const Gender = (gender) => {
    const g = gender?.toLowerCase();
    if (g === "male")   return "bg-blue-50 text-blue-600 border-blue-200/50 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
    if (g === "female") return "bg-pink-50 text-pink-600 border-pink-200/50 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20";
    return "bg-slate-50 text-slate-600 border-slate-200/50 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
};

const REGISTRATION_STATUS_LABELS = {
    approved: "Approved",
    pending_approval: "Pending Approval",
    pending_payment: "Pending Payment",
    pending_document_upload: "Pending Document Upload",
    pending_organization_mapping: "Pending Organization Mapping",
    rejected: "Rejected",
};

export const RegistrationStatusStyle = (status = "") => {
    const s = status?.toLowerCase();
    if (s === "approved") {
        return "bg-green-50 text-green-600 border-green-200/50 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20";
    }
    if (s === "rejected") {
        return "bg-red-50 text-red-600 border-red-200/50 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
    }
    if (s?.startsWith("pending") || s === "pending") {
        return "bg-yellow-50 text-yellow-600 border-yellow-200/50 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20";
    }
    return "bg-slate-50 text-slate-600 border-slate-200/50 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
};

export const Status = (status='') => {
    const s = status?.toLowerCase();
    if (s === "pending")   return "bg-yellow-50 text-yellow-600 border-yellow-200/50 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20";
    if (s === "approved") return "bg-green-50 text-green-600 border-green-200/50 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20";
    if (s === "rejected") return "bg-red-50 text-red-600 border-red-200/50 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
    if (s === "published") return "bg-green-50 text-green-600 border-green-200/50 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20";
    if (s === "draft") return "bg-yellow-50 text-yellow-600 border-yellow-200/50 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20";
    if (s === "expired") return "bg-slate-50 text-slate-600 border-slate-200/50 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
    return "bg-slate-50 text-slate-600 border-slate-200/50 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
};

export default function Badges({ type, value }) {
    let badgeClass = '';

    switch (type) {
        case "gender":
            badgeClass = Gender(value);
            break;
        case "status":
            badgeClass = Status(value);
            break;
        case "is_active": {
            const on =
                value === 1 ||
                value === true ||
                value === "1" ||
                String(value).toLowerCase() === "active";
            badgeClass = on
                ? "bg-green-50 text-green-600 border-green-200/50"
                : "bg-slate-50 text-slate-600 border-slate-200/50";
            return (
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${badgeClass}`}>
                    {on ? "Active" : "Inactive"}
                </span>
            );
        }
        case "registration_status": {
            if (!value) {
                return <span className="text-muted-foreground">—</span>;
            }
            const label =
                REGISTRATION_STATUS_LABELS[String(value).toLowerCase()] ||
                String(value).replace(/_/g, " ");
            badgeClass = RegistrationStatusStyle(value);
            return (
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${badgeClass}`}>
                    {label}
                </span>
            );
        }
        case "comma_seprated": {
            const arr = typeof value === 'string' ? value.split(",") : [];
            badgeClass = Status();
            return (
                <span className="inline-flex flex-wrap gap-1">
                    {arr.map((item, index) => (
                        <span key={index} className={`capitalize inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${badgeClass}`}>
                            {item}
                        </span>
                    ))}
                </span>
            );
        }
        case "array": {
            const arr = typeof value === 'object' ? value : [];
            badgeClass = Status();
            return (
                <span className="flex gap-1">
                    {arr.map((item, index) => (
                        <span key={index} className={`capitalize inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${badgeClass}`}>
                            {item}
                        </span>
                    ))}
                </span>
            );
        }
        default:
            return value;
    }

    return (
        <span className={`capitalize inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${badgeClass}`}>
            {value}
        </span>
    );
}