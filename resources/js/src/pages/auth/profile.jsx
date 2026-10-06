import React, { useState } from "react";
import PageHeader from "@/pages/components/PageHeader.jsx";
import AddEditUser from "@/pages/components/AddEditUser";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import {
    UserCircle,
    Phone,
    Mail,
    Calendar,
    CreditCard,
    Shield,
    Briefcase,
    Hash,
    Users,
    Edit3,
} from "lucide-react";

// Clean, unified InfoField strictly using theme tokens
function InfoField({ icon: Icon, label, value }) {
    if (!value && value !== 0) return null;
    return (
        <div className="flex items-center gap-3 py-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-3.5" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                    {label}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-foreground break-words">
                    {value}
                </p>
            </div>
        </div>
    );
}

// Section card matching UI-THEME.md specification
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

export default function Profile() {
    const user = useAuthStore((s) => s.user);

    const [showDrawer, setShowDrawer] = useState(false);

    if (!user) return null;

    const displayName = user.full_name || user.name || "User Profile";

    const fmtDate = (d) =>
        d
            ? new Date(d).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
              })
            : null;

    return (
        <div className="space-y-6">
            <PageHeader
                title="My Profile"
                subtitle="Manage and view your account information"
                buttons={[
                    {
                        label: "Edit Profile",
                        icon: Edit3,
                        variant: "brand",
                        size: "sm",
                        onClick: () => setShowDrawer(true),
                    },
                ]}
            />

            {/* ── Modern Premium Profile Summary Card ── */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    {/* Left: Avatar, Name & Key Info */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 text-center sm:text-left">
                        {/* Avatar with Status Pulse */}
                        <div className="relative shrink-0">
                            <div className="flex size-18 sm:size-20 items-center justify-center rounded-2xl border border-border/80 bg-muted/40 p-1 shadow-2xs">
                                {user.profile_image ? (
                                    <img
                                        src={user.profile_image}
                                        alt={displayName}
                                        className="size-full rounded-xl object-cover"
                                    />
                                ) : (
                                    <div className="flex size-full items-center justify-center rounded-xl bg-primary/10 font-heading text-2xl font-bold text-primary">
                                        {displayName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-card ring-2 ring-card">
                                <span className="size-2.5 rounded-full bg-success" />
                            </span>
                        </div>

                        {/* Identity & Badges */}
                        <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                                    {displayName}
                                </h2>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-success-border bg-success-muted px-2.5 py-0.5 text-[11px] font-semibold text-success-foreground">
                                    <span className="size-1.5 rounded-full bg-success animate-pulse" />
                                    Active
                                </span>
                            </div>

                            {/* Designation & Roles */}
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                                {user.designation && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                                        <Briefcase className="size-3" />
                                        {user.designation}
                                    </span>
                                )}
                                {user.base_role && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground capitalize">
                                        <Shield className="size-3" />
                                        {user.base_role}
                                    </span>
                                )}
                                {user.roles?.map((role) => (
                                    <span
                                        key={role}
                                        className="inline-flex items-center gap-1 rounded-md bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                                    >
                                        {role}
                                    </span>
                                ))}
                            </div>

                            {/* Quick Contact Links */}
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 pt-0.5 text-xs text-muted-foreground">
                                {user.email && (
                                    <a
                                        href={`mailto:${user.email}`}
                                        className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                                    >
                                        <Mail className="size-3.5 text-primary/70" />
                                        <span>{user.email}</span>
                                    </a>
                                )}
                                {user.phone && (
                                    <a
                                        href={`tel:${user.phone}`}
                                        className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                                    >
                                        <Phone className="size-3.5 text-primary/70" />
                                        <span>{user.phone}</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Quick Metadata Strip & Edit Button */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 border-t sm:border-t-0 sm:border-l border-border/60 pt-4 sm:pt-0 sm:pl-6 shrink-0">
                        <div className="text-center sm:text-right">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Employee ID
                            </span>
                            <p className="font-heading text-base font-bold text-foreground">
                                #{user.id}
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowDrawer(true)}
                            className="gap-1.5 text-xs font-semibold hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors"
                        >
                            <Edit3 className="size-3.5" />
                            <span>Edit Profile</span>
                        </Button>
                    </div>
                </div>
            </div>

            {/* ── Details Grid ── */}
            <div className="grid gap-5 sm:grid-cols-2">
                {/* Personal Information */}
                <Section title="Personal Information" icon={UserCircle}>
                    <div className="divide-y divide-border/40">
                        <InfoField icon={Hash} label="User / Employee ID" value={user.id} />
                        <InfoField icon={UserCircle} label="Full Name" value={displayName} />
                        <InfoField icon={UserCircle} label="Gender" value={user.gender} />
                        <InfoField icon={Calendar} label="Date of Birth" value={fmtDate(user.dob)} />
                        <InfoField icon={CreditCard} label="Aadhaar Number" value={user.aadhaar_no} />
                    </div>
                </Section>

                {/* Contact & Account Details */}
                <Section title="Contact & Account" icon={Mail}>
                    <div className="divide-y divide-border/40">
                        <InfoField icon={Mail} label="Email Address" value={user.email} />
                        <InfoField icon={Phone} label="Phone Number" value={user.phone} />
                        <InfoField icon={Briefcase} label="Designation" value={user.designation} />
                        <InfoField icon={Shield} label="Base Role" value={user.base_role} />
                    </div>
                </Section>

                {/* Family Information (if available) */}
                {(user.father_name || user.mother_name) && (
                    <Section title="Family Information" icon={Users}>
                        <div className="divide-y divide-border/40">
                            <InfoField icon={UserCircle} label="Father's Name" value={user.father_name} />
                            <InfoField icon={UserCircle} label="Mother's Name" value={user.mother_name} />
                        </div>
                    </Section>
                )}

                {/* Roles & Permissions */}
                {(user.roles?.length > 0 || user.permissions?.length > 0) && (
                    <Section
                        title="Roles & Permissions"
                        icon={Shield}
                        className={!(user.father_name || user.mother_name) ? "sm:col-span-2" : ""}
                    >
                        <div className="space-y-4">
                            {user.roles?.length > 0 && (
                                <div>
                                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Assigned Roles
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {user.roles.map((role) => (
                                            <span
                                                key={role}
                                                className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
                                            >
                                                <Shield className="size-3" />
                                                {role}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {user.permissions?.length > 0 && (
                                <div>
                                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Permissions
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {user.permissions.map((perm) => (
                                            <span
                                                key={perm}
                                                className="inline-flex items-center rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground"
                                            >
                                                {perm}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Section>
                )}
            </div>

            <AddEditUser
                open={showDrawer}
                onClose={() => setShowDrawer(false)}
                mode="profile"
                user={user}
                displayNameFallback={displayName}
            />
        </div>
    );
}
