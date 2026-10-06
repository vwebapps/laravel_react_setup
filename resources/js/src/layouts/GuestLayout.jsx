import { useEffect } from "react";
import { Outlet } from "react-router";
import { LayoutDashboard, ShieldCheck, Users, Settings, LockKeyhole } from "lucide-react";

const PORTAL_FEATURES = [
    {
        icon: ShieldCheck,
        title: "Role-based access",
        text: "Granular permissions for every admin action.",
    },
    {
        icon: Users,
        title: "User management",
        text: "Create, update, and control staff accounts in one place.",
    },
    {
        icon: Settings,
        title: "App configuration",
        text: "Branding, settings, and system preferences from the panel.",
    },
    {
        icon: LockKeyhole,
        title: "Secure sign-in",
        text: "Username and password with session protection.",
    },
];

export default function GuestLayout() {
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, []);

    return (
        <div className="fixed inset-0 z-0 grid h-svh w-full max-w-full grid-cols-1 overflow-hidden bg-background text-foreground lg:grid-cols-2">
            {/* Brand panel — desktop */}
            <aside className="relative hidden h-full min-h-0 overflow-hidden bg-gradient-to-br from-brand-dark via-brand-mid to-primary lg:flex lg:flex-col lg:gap-5 lg:p-8 xl:gap-6 xl:p-10">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-16 top-0 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute -right-12 bottom-0 h-72 w-72 rounded-full bg-accent-light/10 blur-3xl" />
                </div>

                <div className="relative z-10 shrink-0">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-accent-light ring-1 ring-white/20 backdrop-blur-sm xl:h-14 xl:w-14">
                        <LayoutDashboard className="h-6 w-6 xl:h-7 xl:w-7" />
                    </div>
                    <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-accent-light/90 xl:mt-6">
                        Admin Portal
                    </p>
                    <h1 className="font-heading mt-2 text-3xl font-extrabold leading-tight tracking-tight text-white xl:mt-3 xl:text-4xl">
                        Control center
                        <span className="block text-white/90">for your application</span>
                    </h1>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75 xl:mt-3 xl:text-base">
                        Sign in to manage users, roles, and settings. Built with Laravel and React for teams that ship fast.
                    </p>
                </div>

                <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-center gap-2 overflow-hidden xl:gap-2.5">
                    {PORTAL_FEATURES.map(({ icon: Icon, title, text }) => (
                        <div
                            key={title}
                            className="flex shrink-0 items-start gap-2.5 rounded-xl bg-white/5 px-2.5 py-2 ring-1 ring-white/10 xl:gap-3 xl:px-3 xl:py-2.5"
                        >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15 xl:h-9 xl:w-9 xl:rounded-xl">
                                <Icon className="h-3.5 w-3.5 text-accent-light xl:h-4 xl:w-4" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs font-semibold text-white xl:text-sm">{title}</p>
                                <p className="mt-0.5 text-[11px] leading-snug text-white/70 xl:text-xs xl:leading-relaxed">
                                    {text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <p className="relative z-10 shrink-0 text-xs text-white/50">
                    &copy; {new Date().getFullYear()} Admin Portal
                </p>
            </aside>

            {/* Form panel */}
            <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-gradient-to-b from-background via-primary/[0.03] to-secondary/40">
                <header className="flex shrink-0 items-center gap-3 border-b border-border/60 bg-card px-5 py-3 lg:hidden">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-dark to-brand-mid text-accent-light shadow-sm">
                        <LayoutDashboard className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="font-heading text-sm font-bold leading-tight text-foreground">
                            Admin Portal
                        </p>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                            Secure staff access
                        </p>
                    </div>
                </header>

                <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 py-4 sm:px-6">
                    <Outlet />
                </main>

                <footer className="shrink-0 px-4 pb-4 pt-1 text-center text-[11px] text-muted-foreground sm:px-6">
                    <div className="mb-2 flex items-center justify-center gap-1.5 text-xs">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-success" />
                        <span>Protected admin area — authorized users only</span>
                    </div>
                    <p className="lg:hidden">
                        &copy; {new Date().getFullYear()} Admin Portal. All rights reserved.
                    </p>
                </footer>
            </div>
        </div>
    );
}
