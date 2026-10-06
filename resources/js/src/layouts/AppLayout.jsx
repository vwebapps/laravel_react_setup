import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { useAuthStore } from "@/store/auth";
import { useAppSettingStore } from "@/store/AppSetting";
import { authNavigate } from "@/hooks/authNavigate";
import { clearAllCache } from "@/utils/cache";
import { cn } from "cn";
import { PERMISSIONS, canAny } from "@/store/directive";
import { Toaster } from "@/components/ui/sonner";
import {
    Menu, X, GraduationCap, LayoutDashboard,
    User, ChevronRight, Bell, ChevronDown, LogOut,
    Users, Settings,
} from "lucide-react";

const NAV_ITEMS = [
    {
        label: "Main",
        items: [
            { title: "Dashboard", href: "/auth/dashboard", icon: LayoutDashboard },
        ],
    },
    {
        label: "People",
        items: [
            { title: "Users", href: "/auth/users", icon: Users, any: [PERMISSIONS.ALL, PERMISSIONS.USERS_VIEW] },
            { title: "My Profile", href: "/auth/profile", icon: User },
        ],
    },
    {
        label: "Settings",
        items: [
            { title: "App Settings", href: "/auth/app-settings", icon: Settings, any: [PERMISSIONS.ALL, PERMISSIONS.APP_SETTINGS_MANAGEMENT] },
            { title: "Role & Permissions", href: "/auth/roles-permissions", icon: Users, any: [PERMISSIONS.ALL, PERMISSIONS.ROLE_AND_PERMISSIONS_MANAGEMENT] },
        ],
    },
];

function isActive(pathname, href) {
    if (href === "/auth/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(user) {
    const f = user?.first_name?.[0] || "";
    const l = user?.last_name?.[0] || "";
    return (f + l).toUpperCase() || "S";
}

function AppLogo({ logoUrl, className = "h-10 w-10" }) {
    return (
        <div
            className={cn(
                "flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-dark shadow-lg shadow-primary/25",
                className
            )}
        >
            {logoUrl ? (
                <img
                    src={logoUrl}
                    alt="App logo"
                    className="h-full w-full object-contain bg-card p-1"
                />
            ) : (
                <GraduationCap className="h-5 w-5 text-primary-foreground" />
            )}
        </div>
    );
}

function SidebarContent({ onItemClick, logoUrl }) {
    const location = useLocation();

    return (
        <div className="flex h-screen flex-col border-r border-border bg-card">
            
            {/* Logo */}
            <div className="flex h-[78px] shrink-0 items-center gap-3 border-b border-border px-6">
                <AppLogo logoUrl={logoUrl} />
                <div>
                    <p className="font-heading text-[15px] font-extrabold leading-none tracking-wide text-brand-dark">
                        Admin Panel
                    </p>
                    <p className="mt-[3px] text-[9px] font-bold uppercase tracking-widest text-accent">
                        Learn • Grow • Achieve
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-5">
                {NAV_ITEMS.map((group, gi) => {
                    const visibleItems = group.items.filter((item) => !item.any || canAny(item.any));
                    if (!visibleItems.length) return null;

                    return (
                    <div key={gi} className={gi > 0 ? "mt-6" : ""}>
                        <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                            {group.label}
                        </p>
                        <div className="flex flex-col gap-0.5">
                            {visibleItems.map((item) => {
                                const active = isActive(location.pathname, item.href);
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.href}
                                        to={item.href}
                                        onClick={onItemClick}
                                        className={cn(
                                            "flex items-center gap-3 rounded-[10px] px-3 py-[9px] text-[13.5px] font-medium transition-all duration-150",
                                            active
                                                ? "bg-gradient-to-br from-brand-dark to-brand-mid text-primary-foreground shadow-lg shadow-primary/20"
                                                : "text-muted-foreground hover:bg-muted hover:text-primary"
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                "h-[17px] w-[17px] shrink-0",
                                                active ? "text-primary-foreground/90" : "text-muted-foreground"
                                            )}
                                        />
                                        <span className="flex-1 truncate">{item.title}</span>
                                        {active && (
                                            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                    );
                })}
            </nav>
        </div>
    );
}

function TopBar({ user, onMenuClick, onLogout }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    useEffect(() => {
        const handleKey = (e) => { if (e.key === "Escape") setDropdownOpen(false); };
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, []);

    return (
        <header className="sticky top-0 z-30 flex h-[78px] shrink-0 items-center border-b border-border bg-card px-6">
            <button
                onClick={onMenuClick}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                title="Toggle sidebar"
            >
                <Menu className="h-5 w-5" />
            </button>

            <div className="ml-3 flex items-center gap-2">
                <span className="font-heading text-[17px] font-bold text-brand-dark">
                    Admin
                </span>
                <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-accent sm:inline">
                    Portal
                </span>
            </div>

            <div className="ml-auto flex items-center gap-3">
                <button
                    className="relative flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                >
                    <Bell className="h-[17px] w-[17px]" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-accent text-[9px] font-bold text-primary-foreground">
                        3
                    </span>
                </button>

                <div ref={dropdownRef} className="relative">
                    <button
                        onClick={() => setDropdownOpen((o) => !o)}
                        className={cn(
                            "flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors",
                            dropdownOpen
                                ? "border-primary bg-secondary"
                                : "border-border bg-muted hover:bg-secondary"
                        )}
                    >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-light text-[11px] font-bold text-primary-foreground">
                            {getInitials(user)}
                        </div>
                        <div className="hidden text-left sm:block">
                            <p className="text-[13px] font-semibold leading-tight text-foreground">
                                {user?.first_name} {user?.last_name || ""}
                            </p>
                            <p className="text-[11px] leading-tight text-muted-foreground capitalize">
                                {user?.base_role}
                            </p>
                        </div>
                        <ChevronDown
                            className={cn(
                                "hidden h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 sm:block",
                                dropdownOpen && "rotate-180"
                            )}
                        />
                    </button>

                    {dropdownOpen && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-[14px] border border-border bg-popover py-1.5 shadow-xl shadow-primary/10">
                            <div className="mb-1 flex items-center gap-3 border-b border-border px-4 py-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-light text-[12px] font-bold text-primary-foreground">
                                    {getInitials(user)}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-[13px] font-semibold text-foreground">
                                        {user?.first_name} {user?.last_name}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground capitalize">{user?.base_role}</p>
                                </div>
                            </div>

                            <Link
                                to="/auth/profile"
                                onClick={() => setDropdownOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                            >
                                <User className="h-4 w-4 shrink-0" />
                                My Profile
                            </Link>

                            <div className="mx-3 my-1 h-px bg-border" />

                            <button
                                onClick={() => { setDropdownOpen(false); onLogout(); }}
                                className="flex w-full items-center gap-3 px-4 py-2.5 text-[13.5px] font-medium text-destructive transition-colors hover:bg-destructive/10"
                            >
                                <LogOut className="h-4 w-4 shrink-0" />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default function AppLayout({ children }) {
    const navigate = authNavigate();
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);
    const siteLogo = useAppSettingStore((s) => s.settings.site_logo);
    const fetchSettings = useAppSettingStore((s) => s.fetchSettings);

    const [sidebarVisible, setSidebarVisible] = useState(true);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const overlayRef = useRef(null);
    const location = useLocation();

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

    useEffect(() => {
        const handleKey = (e) => { if (e.key === "Escape") setDrawerOpen(false); };
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, []);

    const handleLogout = async () => {
        await logout();
        clearAllCache();
        await useAuthStore.getState().fetchUser();
        navigate("login", { replace: true });
    };

    const handleMenuClick = () => {
        if (window.innerWidth >= 1024) {
            setSidebarVisible((v) => !v);
        } else {
            setDrawerOpen((v) => !v);
        }
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            {sidebarVisible && (
                <aside className="sticky top-0 hidden h-screen lg:block lg:w-[260px] lg:shrink-0">
                    <SidebarContent onItemClick={() => {}} logoUrl={siteLogo} />
                </aside>
            )}

            {drawerOpen && (
                <div
                    ref={overlayRef}
                    onClick={() => setDrawerOpen(false)}
                    className="fixed inset-0 z-40 bg-brand-dark/40 backdrop-blur-sm lg:hidden"
                />
            )}

            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-[260px] shadow-2xl transition-transform duration-300 ease-in-out lg:hidden",
                    drawerOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <button
                    onClick={() => setDrawerOpen(false)}
                    className="absolute right-3 top-5 z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                >
                    <X className="h-4 w-4" />
                </button>
                <SidebarContent onItemClick={() => setDrawerOpen(false)} logoUrl={siteLogo} />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <TopBar
                    user={user}
                    onMenuClick={handleMenuClick}
                    onLogout={handleLogout}
                />
                <main className="flex-1 p-5 md:p-6">
                    <div className="max-w-8xl mx-auto space-y-8">
                        {children}
                    </div>
                </main>
            </div>

            <Toaster />
        </div>
    );
}
