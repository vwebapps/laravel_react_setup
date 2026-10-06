import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import { PERMISSIONS, canAny } from "@/store/directive";
import { apiGet } from "@/services/getApi";
import PageHeader from "@/pages/components/PageHeader";
import PageLoader from "@/components/vui/Loaders/PageLoader";
import DocViewModal from "@/components/vui/Dialogs/DocViewModal";
import { Badge } from "@/components/ui/badge";
import {
    User,
    Phone,
    Mail,
    Shield,
    Building2,
    GraduationCap,
    BookOpen,
    Edit3,
    Calendar,
    Ticket,
} from "lucide-react";

function InfoField({ icon: Icon, label, value }) {
    if (value === null || value === undefined || value === "") return null;
    return (
        <div className="flex items-center gap-3 py-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-3.5" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
                <p className="mt-0.5 text-xs font-semibold text-foreground break-words">{value}</p>
            </div>
        </div>
    );
}

function Section({ title, icon: Icon, children, className = "" }) {
    return (
        <div className={`rounded-xl border border-border bg-card shadow-xs ${className}`}>
            <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3.5">
                <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-3.5" />
                </div>
                <h3 className="text-[13px] font-semibold text-foreground">{title}</h3>
            </div>
            <div className="p-4 sm:p-5">{children}</div>
        </div>
    );
}

function EmptyState({ message }) {
    return (
        <p className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
            {message}
        </p>
    );
}

export default function EmployeeDetail() {
    const { userId } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [employee, setEmployee] = useState(null);
    const [docPreview, setDocPreview] = useState({ open: false, url: "", type: "image" });

    const fetchEmployee = useCallback(async () => {
        if (!userId) return;
        const data = await apiGet(`get-employee-details/${userId}`, { setLoading });
        setEmployee(data);
    }, [userId]);

    useEffect(() => {
        fetchEmployee();
    }, [fetchEmployee]);

    if (loading && !employee) {
        return <PageLoader show message="Loading staff details..." />;
    }

    if (!employee) {
        return (
            <div className="space-y-6">
                <PageHeader
                    title="Staff Not Found"
                    subtitle="The requested staff record could not be loaded"
                    backUrl="/auth/staffs"
                />
                <EmptyState message="No staff member found for this ID." />
            </div>
        );
    }

    const displayName =
        employee.name?.trim() ||
        [employee.first_name, employee.last_name].filter(Boolean).join(" ") ||
        "Staff Member";
    const profileImage = employee.profile_image_url || null;
    const assignments = employee.assignments || [];
    const promoCodes = employee.promo_codes || [];

    const headerButtons = [
        canAny([PERMISSIONS.ALL, PERMISSIONS.EMPLOYEE_EDIT]) && {
            label: "Edit Staff",
            icon: Edit3,
            onClick: () =>
                navigate("/auth/staffs", { state: { staffEditId: Number(userId) } }),
        },
    ].filter(Boolean);

    return (
        <div className="space-y-6">
            <PageHeader
                title={displayName}
                subtitle="Staff profile, role and college access"
                backUrl="/auth/staffs"
                breadcrumbs={[
                    { label: "Staff", href: "/auth/staffs" },
                    { label: displayName },
                ]}
                buttons={headerButtons}
            />

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                        <button
                            type="button"
                            className="relative shrink-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={() =>
                                profileImage &&
                                setDocPreview({ open: true, url: profileImage, type: "image" })
                            }
                            disabled={!profileImage}
                        >
                            <div className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-muted/40 p-1 shadow-2xs sm:size-24">
                                {profileImage ? (
                                    <img
                                        src={profileImage}
                                        alt={displayName}
                                        className="size-full rounded-xl object-cover"
                                    />
                                ) : (
                                    <div className="flex size-full items-center justify-center rounded-xl bg-primary/10 font-heading text-2xl font-bold text-primary">
                                        {displayName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                        </button>

                        <div className="min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                                    {displayName}
                                </h2>
                                {employee.role_name && (
                                    <Badge variant="primary" size="lg">
                                        {employee.role_name}
                                    </Badge>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                <Badge variant="secondary" size="lg" className="capitalize">
                                    {employee.base_role || "staff"}
                                </Badge>
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground sm:justify-start">
                                {employee.email && (
                                    <a
                                        href={`mailto:${employee.email}`}
                                        className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                                    >
                                        <Mail className="size-3.5 text-primary/70" />
                                        {employee.email}
                                    </a>
                                )}
                                {employee.phone && (
                                    <a
                                        href={`tel:${employee.phone}`}
                                        className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                                    >
                                        <Phone className="size-3.5 text-primary/70" />
                                        +91 {employee.phone}
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-t border-border/60 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                        <div className="rounded-xl bg-muted/40 px-3 py-2.5 text-center lg:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Colleges
                            </p>
                            <p className="mt-0.5 font-heading text-lg font-bold text-foreground">
                                {employee.mapped_organization_count ?? 0}
                            </p>
                        </div>
                        <div className="rounded-xl bg-primary/5 px-3 py-2.5 text-center lg:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Courses
                            </p>
                            <p className="mt-0.5 font-heading text-lg font-bold text-primary">
                                {employee.mapped_course_count ?? 0}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <Section title="Account Details" icon={User}>
                    <div className="divide-y divide-border/60">
                        <InfoField icon={Mail} label="Email" value={employee.email} />
                        <InfoField icon={Phone} label="Phone" value={employee.phone ? `+91 ${employee.phone}` : null} />
                        <InfoField icon={Shield} label="Portal Role" value={employee.role_name} />
                        <InfoField icon={Calendar} label="Member Since" value={employee.member_since} />
                    </div>
                </Section>

                <Section title="Promo Codes" icon={Ticket}>
                    {promoCodes.length === 0 ? (
                        <EmptyState message="No promo codes mapped to this staff member." />
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {promoCodes.map((promo) => (
                                <Badge key={promo.id} variant="primary" size="lg">
                                    {promo.promocode}
                                </Badge>
                            ))}
                        </div>
                    )}
                </Section>

                <Section title="College & Course Access" icon={Building2}>
                    {assignments.length === 0 ? (
                        <EmptyState message="No college wings or courses mapped yet." />
                    ) : (
                        <div className="space-y-4">
                            {assignments.map((row) => (
                                <div
                                    key={row.organization_id}
                                    className="rounded-xl border border-border/60 bg-muted/20"
                                >
                                    <div className="border-b border-border/60 px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <GraduationCap className="size-3.5 text-primary" />
                                            <p className="text-sm font-semibold text-foreground">
                                                {row.organization_name}
                                            </p>
                                        </div>
                                        {row.university_name && (
                                            <p className="mt-1 text-[11px] text-muted-foreground">
                                                {row.university_name}
                                            </p>
                                        )}
                                    </div>
                                    <div className="px-4 py-3">
                                        {(row.courses || []).length === 0 ? (
                                            <p className="text-xs text-muted-foreground">
                                                No courses mapped for this wing.
                                            </p>
                                        ) : (
                                            <ul className="space-y-2">
                                                {row.courses.map((course) => (
                                                    <li
                                                        key={course.id}
                                                        className="flex items-center gap-2 text-xs"
                                                    >
                                                        <BookOpen className="size-3.5 shrink-0 text-muted-foreground" />
                                                        <span className="font-medium text-foreground">
                                                            {course.name}
                                                        </span>
                                                        {course.code && (
                                                            <Badge variant="primary">{course.code}</Badge>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Section>
            </div>

            <DocViewModal
                open={docPreview.open}
                onClose={() => setDocPreview({ open: false, url: "", type: "image" })}
                docData={{ type: docPreview.type, url: docPreview.url }}
            />
        </div>
    );
}
