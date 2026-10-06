import { useAuthStore } from '@/store/auth';
import { permissions } from "./permissions";

// ── Imperative helpers (use outside React components) ──

export const PERMISSIONS = permissions;

// simple permission check
export function can(permission) {
    const permissions = useAuthStore.getState().permissions;
    return permissions.includes(permission);
}

// check multiple permissions (ANY)
export function canAny(perms = []) {
    if (!perms.length) return true;
    const permissions = useAuthStore.getState().permissions;
    return perms.some(p => permissions.includes(p));
}

// check ALL permissions
export function canAll(perms = []) {
    if (!perms.length) return true;
    const permissions = useAuthStore.getState().permissions;
    return perms.every(p => permissions.includes(p));
}

// role check
export function hasRole(role) {
    const roles = useAuthStore.getState().roles;
    return roles.includes(role);
}

// ── Reactive hooks (use inside React components for re-renders) ──

export function useCan(permission) {
    const permissions = useAuthStore((s) => s.permissions);
    return permissions.includes(permission);
}

export function useCanAny(perms = []) {
    const permissions = useAuthStore((s) => s.permissions);
    if (!perms.length) return true;
    return perms.some(p => permissions.includes(p));
}

export function useCanAll(perms = []) {
    const permissions = useAuthStore((s) => s.permissions);
    if (!perms.length) return true;
    return perms.every(p => permissions.includes(p));
}

export function useHasRole(role) {
    const roles = useAuthStore((s) => s.roles);
    return roles.includes(role);
}