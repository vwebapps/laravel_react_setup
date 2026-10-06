import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { apiGet } from "@/services/getApi";
import { useAppSettingStore } from "@/store/AppSetting";
import { PERMISSIONS, canAny } from "@/store/directive";
import PageHeader from "@/pages/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import {
    Building2,
    Layers,
    BookOpen,
    Bell,
    FileText,
    Users,
    GraduationCap,
    Library,
    ChevronRight,
    Clock,
    UserPlus,
    ArrowUpRight,
} from "lucide-react";

const STAT_CARDS = [
    { key: "universities", label: "Universities", icon: Building2, tone: "primary" },
    { key: "college_wings", label: "College Wings", icon: Building2, tone: "brand" },
    { key: "courses", label: "Courses", icon: Layers, tone: "accent" },
    { key: "subjects", label: "Subjects", icon: BookOpen, tone: "primary" },
    { key: "study_materials", label: "Study Materials", icon: FileText, tone: "brand" },
    { key: "students", label: "Students", icon: GraduationCap, tone: "success" },
    { key: "staff", label: "Staff", icon: Users, tone: "primary" },
    { key: "notifications", label: "Notifications", icon: Bell, tone: "accent" },
];

const QUICK_LINKS = [
    { title: "Universities", href: "/auth/universities", icon: Building2, any: [PERMISSIONS.ALL, PERMISSIONS.ORGANIZATION_VIEW] },
    { title: "College Wings", href: "/auth/organizations", icon: Building2, any: [PERMISSIONS.ALL, PERMISSIONS.ORGANIZATION_VIEW] },
    { title: "Courses", href: "/auth/courses", icon: Layers, any: [PERMISSIONS.ALL, PERMISSIONS.COURSE_VIEW] },
    { title: "Subjects", href: "/auth/subjects", icon: BookOpen, any: [PERMISSIONS.ALL, PERMISSIONS.SUBJECT_VIEW] },
    { title: "Study Material", href: "/auth/materials", icon: FileText, any: [PERMISSIONS.ALL, PERMISSIONS.STUDY_MATERIAL_VIEW] },
    { title: "Students", href: "/auth/students", icon: GraduationCap, any: [PERMISSIONS.ALL, PERMISSIONS.STUDENT_VIEW] },
    { title: "Staff", href: "/auth/staffs", icon: Users, any: [PERMISSIONS.ALL, PERMISSIONS.EMPLOYEE_VIEW] },
    { title: "Notifications", href: "/auth/notifications", icon: Bell, any: [PERMISSIONS.ALL, PERMISSIONS.NOTIFICATION_VIEW] },
    { title: "Course Catalog", href: "/auth/course-catalog", icon: Library, any: [PERMISSIONS.ALL, PERMISSIONS.COURSE_CATALOG_VIEW] },
];

const TONE_STYLES = {
    primary: {
        iconWrap: "bg-primary/10 text-primary",
        glow: "from-primary/10 to-transparent",
    },
    brand: {
        iconWrap: "bg-brand-mid/10 text-brand-mid",
        glow: "from-brand-mid/10 to-transparent",
    },
    accent: {
        iconWrap: "bg-accent-muted text-accent",
        glow: "from-accent-muted to-transparent",
    },
    success: {
        iconWrap: "bg-success-muted text-success",
        glow: "from-success-muted to-transparent",
    },
};

function statusVariant(status) {
    const value = String(status || "").toLowerCase();
    if (value === "approved" || value === "published") return "success";
    if (value === "pending" || value === "draft") return "accent";
    if (value === "rejected" || value === "expired") return "secondary";
    return "primary";
}

function StatCard({ label, value, icon: Icon, tone, loading }) {
    const styles = TONE_STYLES[tone] || TONE_STYLES.primary;

    return (
        <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b", styles.glow)} />
            <div className="relative flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
                    {loading ? (
                        <div className="mt-3 h-8 w-16 animate-pulse rounded-lg bg-muted" />
                    ) : (
                        <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground">
                            {value ?? 0}
                        </p>
                    )}
                </div>
                <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", styles.iconWrap)}>
                    <Icon className="size-5" />
                </div>
            </div>
        </div>
    );
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const siteName = useAppSettingStore((s) => s.settings.site_name);

    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        (async () => {
            const data = await apiGet("get-dashboard-data", { setLoading });
            if (data) setStats(data);
        })();
    }, []);

    const totals = stats?.totals || {};
    const recentNotifications = stats?.recent_notifications || [];
    const recentStudents = stats?.recent_students || [];
    const pendingStudents = totals.pending_students ?? 0;

    const visibleQuickLinks = QUICK_LINKS.filter((item) => !item.any || canAny(item.any));

    return (
        <div className="space-y-6">
            <PageHeader
                title="Dashboard"
                subtitle={`${siteName || "Admin Panel"} — institute overview`}
                divider={false}
                buttons={[
                    pendingStudents > 0 && canAny([PERMISSIONS.ALL, PERMISSIONS.STUDENT_VIEW]) && {
                        label: `${pendingStudents} Pending Approval${pendingStudents !== 1 ? "s" : ""}`,
                        icon: UserPlus,
                        variant: "outline",
                        onClick: () => navigate("/auth/students"),
                    },
                ]}
            />

            {/* Stats */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {STAT_CARDS.map((card) => (
                    <StatCard
                        key={card.key}
                        label={card.label}
                        value={totals[card.key]}
                        icon={card.icon}
                        tone={card.tone}
                        loading={loading}
                    />
                ))}
            </section>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Quick Access */}
                <section className="xl:col-span-1">
                    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="font-heading text-base font-bold text-foreground">Quick Access</h2>
                                <p className="text-xs text-muted-foreground">Jump to your most used modules</p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            {visibleQuickLinks.map(({ title, href, icon: Icon }) => (
                                <Link
                                    key={href}
                                    to={href}
                                    className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 transition hover:border-border hover:bg-muted/60"
                                >
                                    <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground transition group-hover:bg-primary/10 group-hover:text-primary">
                                        <Icon className="size-4" />
                                    </div>
                                    <span className="flex-1 text-sm font-medium text-foreground">{title}</span>
                                    <ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Recent Notifications */}
                <section className="xl:col-span-1">
                    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-heading text-base font-bold text-foreground">Recent Notifications</h2>
                                <p className="text-xs text-muted-foreground">Latest campus announcements</p>
                            </div>
                            {canAny([PERMISSIONS.ALL, PERMISSIONS.NOTIFICATION_VIEW]) && (
                                <Button variant="ghost" size="sm" asChild>
                                    <Link to="/auth/notifications" className="gap-1">
                                        View all
                                        <ArrowUpRight className="size-3.5" />
                                    </Link>
                                </Button>
                            )}
                        </div>

                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
                                ))}
                            </div>
                        ) : recentNotifications.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center">
                                <Bell className="size-8 text-muted-foreground/60" />
                                <p className="mt-3 text-sm font-medium text-foreground">No notifications yet</p>
                                <p className="mt-1 text-xs text-muted-foreground">Published announcements will appear here.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {recentNotifications.map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-xl border border-border/70 bg-background/60 px-3.5 py-3"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="line-clamp-1 text-sm font-semibold text-foreground">{item.title}</p>
                                            <Badge variant={statusVariant(item.status)}>
                                                {item.status}
                                            </Badge>
                                        </div>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                            <span>{item.organization_name || "All Colleges"}</span>
                                            <span>•</span>
                                            <span className="inline-flex items-center gap-1">
                                                <Clock className="size-3" />
                                                {item.publish_at_label}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Recent Students */}
                <section className="xl:col-span-1">
                    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-heading text-base font-bold text-foreground">Recent Students</h2>
                                <p className="text-xs text-muted-foreground">Newly registered student profiles</p>
                            </div>
                            {canAny([PERMISSIONS.ALL, PERMISSIONS.STUDENT_VIEW]) && (
                                <Button variant="ghost" size="sm" asChild>
                                    <Link to="/auth/students" className="gap-1">
                                        View all
                                        <ArrowUpRight className="size-3.5" />
                                    </Link>
                                </Button>
                            )}
                        </div>

                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
                                ))}
                            </div>
                        ) : recentStudents.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center">
                                <GraduationCap className="size-8 text-muted-foreground/60" />
                                <p className="mt-3 text-sm font-medium text-foreground">No students yet</p>
                                <p className="mt-1 text-xs text-muted-foreground">New registrations will show up here.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {recentStudents.map((student) => (
                                    <Link
                                        key={student.id}
                                        to={`/auth/students/${student.id}`}
                                        className="group flex items-center gap-3 rounded-xl border border-border/70 bg-background/60 px-3.5 py-3 transition hover:border-primary/20 hover:bg-muted/40"
                                    >
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-xs font-bold text-primary">
                                            {(student.name || "S").charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                                                {student.name || "Student"}
                                            </p>
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {student.reg_no ? `Reg ${student.reg_no}` : "Registration pending"} • {student.joined_at_label}
                                            </p>
                                        </div>
                                        {student.registration_status && (
                                            <Badge variant={statusVariant(student.registration_status)}>
                                                {student.registration_status}
                                            </Badge>
                                        )}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
