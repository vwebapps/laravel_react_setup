import { createBrowserRouter, RouterProvider, Navigate, Outlet } from "react-router"
import { PERMISSIONS, canAny, canAll } from '@/store/directive';
import AuthProvider from '@/services/AuthProvider.jsx';
import AppLayout from './layouts/AppLayout';
import GuestLayout from './layouts/GuestLayout';
import NotFound from "./pages/NotFound";

import Login from './pages/auth/login';
import ForgotPasswordLink from './pages/auth/ForgotPasswordLink';
import ResetPassword from './pages/auth/ResetPassword';
import Profile from './pages/auth/profile';

import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import UserDetail from './pages/UserDetail';

import RoleAndPermissions from './pages/RoleAndPermissions';
import AppSettings from './pages/AppSettings';

function ProtectedRoute({ any = [], all = [], children }) {
    if (any.length && !canAny(any)) return <NotFound />;
    if (all.length && !canAll(all)) return <NotFound />;
    return children;
}

const router = createBrowserRouter([
    {
        element: <AuthProvider />,
        children: [
            {
                path: "/auth",
                children: [
                    {
                        element: <GuestLayout />,
                        children: [
                            {
                                path: "login",
                                element: <Login />
                            },
                            {
                                path: "forgot-password",
                                element: <ForgotPasswordLink />
                            },
                            {
                                path: "reset-password",
                                element: <ResetPassword />
                            },
                        ]
                    },
                    {
                        element: (
                            <ProtectedRoute>
                                <AppLayout>
                                    <Outlet />
                                </AppLayout>
                            </ProtectedRoute>
                        ),
                        children: [
                            {
                                index: true,
                                element: <Navigate to="dashboard" replace />
                            },
                            {
                                path: "dashboard",
                                element: <Dashboard />
                            },
                            {
                                path: "profile",
                                element: <Profile />
                            },
                            {
                                path: "users/:userId",
                                element: (
                                    <ProtectedRoute any={[PERMISSIONS.ALL, PERMISSIONS.USER_VIEW]}>
                                        <UserDetail />
                                    </ProtectedRoute>
                                )
                            },
                            {
                                path: "users",
                                element: (
                                    <ProtectedRoute any={[PERMISSIONS.ALL, PERMISSIONS.USER_VIEW]}>
                                        <Users />
                                    </ProtectedRoute>
                                )
                            },
                            {
                                path: "roles-permissions",
                                element: (
                                    <ProtectedRoute any={[PERMISSIONS.ALL, PERMISSIONS.ROLE_AND_PERMISSIONS_MANAGEMENT]}>
                                        <RoleAndPermissions />
                                    </ProtectedRoute>
                                )
                            },
                            {
                                path: "app-settings",
                                element: (
                                    <ProtectedRoute any={[PERMISSIONS.ALL, PERMISSIONS.APP_SETTINGS_MANAGEMENT]}>
                                        <AppSettings />
                                    </ProtectedRoute>
                                )
                            },
                            {
                                path: "*",
                                element: <NotFound />
                            }
                        ],
                    },
                ]
            },
            {
                path: "*",
                element: <NotFound />
            }
        ]
    }
]);

export default function Routes() {
    return <RouterProvider router={router} />;
}
