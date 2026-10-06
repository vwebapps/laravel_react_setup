import { useEffect } from 'react';
import { useLocation, Outlet } from 'react-router';
import { authNavigate } from '@/hooks/authNavigate';
import { useAuthStore } from '@/store/auth';

export default function AuthProvider() {

    const navigate = authNavigate()
    const location = useLocation();

    const fetchUser = useAuthStore((s) => s.fetchUser);
    const loading = useAuthStore((s) => s.loading);
    const user = useAuthStore((s) => s.user);

    useEffect(() => {
        fetchUser();
    }, []);

    // Redirects must run in an effect to avoid updating RouterProvider during render
    useEffect(() => {
        if (loading) return;

        // Pages that only unauthenticated (guest) users should access
        const guestOnlyPaths = ['/auth/login', '/auth/forgot-password', '/auth/reset-password'];

        // Unauthenticated → redirect to login (unless already on a guest-only page)
        if (!user && !guestOnlyPaths.includes(location.pathname)) {
            navigate('login', { replace: true });
        }

        // Authenticated → redirect away from guest-only pages to dashboard
        if (user && guestOnlyPaths.includes(location.pathname)) {
            navigate('dashboard', { replace: true });
        }
    }, [loading, user, location.pathname, navigate]);

    // Show spinner while checking auth
    if (loading) {
        return (
            <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-background">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    <p className="text-sm text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    return <Outlet />;
}