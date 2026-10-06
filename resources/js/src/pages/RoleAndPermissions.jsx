import { useState, useEffect, useCallback, useMemo } from 'react';
import axiosp from "@/services/axiosp";
import { PERMISSIONS, canAny } from '@/store/directive';
import { toast } from "sonner";
import PageHeader from "@/pages/components/PageHeader";
import VInput from "@/components/vui/VInput";
import VAddEditDrawer from "@/components/vui/VAddEditDrawer";
import DeleteDialog from "@/components/vui/Dialogs/DeleteDialog";
import { Button } from "@/components/ui/button";
import { 
    Shield, Plus, Pencil, Trash2, Loader2, Check, Search, 
    ChevronDown, ChevronRight, Users, Key, CheckSquare, Square
} from 'lucide-react';

// ─── Module Label & Action Formatters ────
const MODULE_NAMES = {
    '*': 'System Administration',
    'college': 'College Wing',
    'course': 'Courses',
    'course_catalog': 'Course Catalog',
    'subject': 'Subjects',
    'study_material': 'Study Material',
    'employee': 'Staff & Faculty',
    'student': 'Students',
    'role': 'Roles & Permissions',
    'announcement': 'Notifications',
    'app_settings': 'App Settings',
    'promo_code': 'Promo Codes',
};

function formatModuleLabel(key) {
    return MODULE_NAMES[key] || key.replace(/[-_.]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatPermissionAction(name) {
    if (name === '*') return 'Full Access (*)';
    const parts = name.split('.');
    if (parts.length <= 1) return name.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const action = parts.slice(1).join(' ');
    return action.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function groupPermissions(permissions) {
    const groups = {};
    (permissions || []).forEach((p) => {
        const modKey = p.name === '*' ? '*' : (p.name.split('.')[0] || 'General');
        if (!groups[modKey]) groups[modKey] = [];
        groups[modKey].push(p);
    });
    return groups;
}

// ─── Add/Edit Role Drawer ────
function AddEditRoleDrawer({ open, role, allPermissions, onClose, onSuccess }) {
    const isEdit = !!role;

    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});
    const [permSearch, setPermSearch] = useState('');
    const [name, setName] = useState('');
    const [selectedPerms, setSelectedPerms] = useState(new Set());

    useEffect(() => {
        if (open) {
            setName(role?.name ?? '');
            setSelectedPerms(new Set(role?.permissions ? role.permissions.map((p) => p.name) : []));
            setErrors({});
            setPermSearch('');
        }
    }, [open, role]);

    const grouped = useMemo(() => groupPermissions(allPermissions), [allPermissions]);

    const togglePermission = (permName) => {
        setSelectedPerms((prev) => {
            const next = new Set(prev);
            if (next.has(permName)) next.delete(permName);
            else next.add(permName);
            return next;
        });
    };

    const toggleModule = (perms) => {
        const allSelected = perms.every((p) => selectedPerms.has(p.name));
        setSelectedPerms((prev) => {
            const next = new Set(prev);
            perms.forEach((p) => {
                if (allSelected) next.delete(p.name);
                else next.add(p.name);
            });
            return next;
        });
    };

    const toggleAll = () => {
        if (selectedPerms.size === allPermissions.length) {
            setSelectedPerms(new Set());
        } else {
            setSelectedPerms(new Set(allPermissions.map((p) => p.name)));
        }
    };

    const handleSave = async () => {
        if (!name.trim()) {
            setErrors({ role_name: 'Role name is required' });
            return;
        }

        setSaving(true);
        setErrors({});

        try {
            const payload = {
                id: isEdit ? role.id : null,
                role_name: name.trim(),
                permissions: Array.from(selectedPerms),
            };

            const res = await axiosp.post('save-role', payload);
            if (res.data.code === 200) {
                toast.success(res.data.message || (isEdit ? 'Role updated successfully' : 'Role created successfully'));
                onSuccess();
                onClose();
            } else if (res.data.code === 400 && res.data.message === 'Validation error') {
                setErrors(res.data.data || {});
            } else {
                toast.error(res.data.message || 'Failed to save role');
            }
        } catch (err) {
            console.error('Error saving role:', err);
            toast.error(err?.response?.data?.message || 'Error saving role. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    // Filter grouped permissions by search
    const filteredGrouped = useMemo(() => {
        const result = {};
        const q = permSearch.toLowerCase().trim();

        Object.entries(grouped).forEach(([modKey, perms]) => {
            const label = formatModuleLabel(modKey);
            const filtered = perms.filter(
                (p) =>
                    !q ||
                    p.name.toLowerCase().includes(q) ||
                    label.toLowerCase().includes(q) ||
                    formatPermissionAction(p.name).toLowerCase().includes(q)
            );
            if (filtered.length) result[modKey] = filtered;
        });

        return result;
    }, [grouped, permSearch]);

    if (!open) return null;

    return (
        <VAddEditDrawer
            title1="Roles & Permissions"
            title2={isEdit ? `Edit Role: ${role?.name}` : "Create New Role"}
            onClose={onClose}
            handleSubmit={handleSave}
            loading={saving}
            okButton={isEdit ? "Update Role" : "Create Role"}
            cancelButton="Cancel"
            maxWidth="640px"
        >
            <div className="space-y-5">
                {/* Role Name Input */}
                <VInput
                    id="role_name"
                    label="Role Name"
                    required
                    placeholder="e.g. Teacher, HOD, Admission Officer"
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        if (errors.role_name) setErrors((prev) => ({ ...prev, role_name: undefined }));
                    }}
                    error={Array.isArray(errors.role_name) ? errors.role_name[0] : errors.role_name}
                />

                {/* Permissions Section */}
                {allPermissions.length > 0 && (
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Permissions
                            </label>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={toggleAll}
                                    className="text-xs font-medium text-primary hover:underline"
                                >
                                    {selectedPerms.size === allPermissions.length ? 'Deselect All' : 'Select All'}
                                </button>
                                <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                                    {selectedPerms.size} of {allPermissions.length} selected
                                </span>
                            </div>
                        </div>

                        {/* Search Permissions */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <input
                                type="text"
                                value={permSearch}
                                onChange={(e) => setPermSearch(e.target.value)}
                                placeholder="Search permissions..."
                                className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                            />
                        </div>

                        {/* Module Groups */}
                        <div className="space-y-3">
                            {Object.entries(filteredGrouped).map(([modKey, perms]) => {
                                const allInGroupSelected = perms.every((p) => selectedPerms.has(p.name));
                                const someInGroupSelected = perms.some((p) => selectedPerms.has(p.name));
                                const groupSelectedCount = perms.filter((p) => selectedPerms.has(p.name)).length;

                                return (
                                    <div
                                        key={modKey}
                                        className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs"
                                    >
                                        {/* Module Header */}
                                        <button
                                            type="button"
                                            onClick={() => toggleModule(perms)}
                                            className="w-full flex items-center justify-between px-4 py-2.5 bg-muted/40 hover:bg-muted/70 transition-colors border-b border-border/60 text-left"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <div
                                                    className={`flex size-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                                                        allInGroupSelected
                                                            ? 'border-primary bg-primary text-primary-foreground'
                                                            : someInGroupSelected
                                                            ? 'border-primary bg-primary/20 text-primary'
                                                            : 'border-input bg-background'
                                                    }`}
                                                >
                                                    {allInGroupSelected && <Check className="size-3" />}
                                                    {someInGroupSelected && !allInGroupSelected && (
                                                        <div className="size-2 rounded-xs bg-primary" />
                                                    )}
                                                </div>
                                                <span className="text-xs font-semibold text-foreground">
                                                    {formatModuleLabel(modKey)}
                                                </span>
                                            </div>
                                            <span className="text-[11px] font-medium text-muted-foreground">
                                                {groupSelectedCount} / {perms.length}
                                            </span>
                                        </button>

                                        {/* Permission Items */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border/40 p-px">
                                            {perms.map((perm) => {
                                                const active = selectedPerms.has(perm.name);
                                                return (
                                                    <button
                                                        key={perm.id || perm.name}
                                                        type="button"
                                                        onClick={() => togglePermission(perm.name)}
                                                        className={`flex items-center gap-2.5 px-3.5 py-2 text-left text-xs transition-colors bg-card ${
                                                            active
                                                                ? 'bg-primary/5 text-primary font-medium'
                                                                : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                                                        }`}
                                                    >
                                                        <div
                                                            className={`flex size-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                                                active
                                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                                    : 'border-input bg-background'
                                                            }`}
                                                        >
                                                            {active && <Check className="size-2.5" />}
                                                        </div>
                                                        <span className="truncate">
                                                            {formatPermissionAction(perm.name)}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </VAddEditDrawer>
    );
}

// ─── Role Card ────
function RoleCard({ role, totalPermissions, onEdit, onDelete }) {
    const [expanded, setExpanded] = useState(false);

    const moduleMap = useMemo(() => {
        const map = {};
        (role.permissions || []).forEach((p) => {
            const modKey = p.name === '*' ? '*' : (p.name.split('.')[0] || 'General');
            const modLabel = formatModuleLabel(modKey);
            (map[modLabel] ??= []).push(p);
        });
        return map;
    }, [role.permissions]);

    const moduleCount = Object.keys(moduleMap).length;
    const permCount = (role.permissions || []).length;
    const pct = totalPermissions > 0 ? Math.round((permCount / totalPermissions) * 100) : 0;
    const isSuperAdmin = role.name.toLowerCase() === 'super admin' || (role.permissions || []).some(p => p.name === '*');

    return (
        <div className="rounded-xl border border-border bg-card shadow-xs hover:border-primary/40 transition-all overflow-hidden">
            {/* Card Header */}
            <div className="flex items-center gap-3.5 px-5 py-4">
                {/* Icon Box */}
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Shield className="size-5" />
                </div>

                {/* Title & Meta */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <h3 className="font-heading text-base font-semibold text-foreground tracking-tight truncate">
                            {role.name}
                        </h3>
                        {isSuperAdmin && (
                            <span className="inline-flex items-center rounded-md bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                                Super Access
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground flex-wrap">
                        <span>
                            {isSuperAdmin ? 'Full System Access' : `${permCount} permission${permCount !== 1 ? 's' : ''}`}
                        </span>
                        {!isSuperAdmin && moduleCount > 0 && (
                            <>
                                <span>•</span>
                                <span>{moduleCount} module{moduleCount !== 1 ? 's' : ''}</span>
                            </>
                        )}
                    </div>
                </div>

                {/* Coverage Bar (hidden on mobile) */}
                {!isSuperAdmin && (
                    <div className="hidden sm:flex flex-col items-end gap-1 shrink-0 w-28">
                        <span className="text-[11px] font-medium text-muted-foreground">{pct}% coverage</span>
                        <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                                className="h-full rounded-full bg-primary transition-all duration-500"
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-1 shrink-0 ml-2">
                    {canAny([PERMISSIONS.ALL, PERMISSIONS.ROLE_AND_PERMISSIONS_MANAGEMENT]) && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={onEdit}
                            className="text-muted-foreground hover:bg-primary/10 hover:text-primary"
                            title="Edit Role & Permissions"
                        >
                            <Pencil className="size-4" />
                        </Button>
                    )}

                    {canAny([PERMISSIONS.ALL, PERMISSIONS.ROLE_AND_PERMISSIONS_MANAGEMENT]) && !isSuperAdmin && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={onDelete}
                            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            title="Delete Role"
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    )}

                    {moduleCount > 0 && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setExpanded((prev) => !prev)}
                            className="text-muted-foreground hover:bg-muted hover:text-foreground"
                            title={expanded ? "Collapse permissions" : "Expand permissions"}
                        >
                            {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                        </Button>
                    )}
                </div>
            </div>

            {/* Compact Module Badges (when collapsed) */}
            {moduleCount > 0 && !expanded && (
                <div className="px-5 pb-4 pt-1 flex flex-wrap gap-1.5">
                    {Object.entries(moduleMap).map(([mod, perms]) => (
                        <span
                            key={mod}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                            {mod}
                            <span className="inline-flex items-center justify-center rounded bg-background px-1.5 py-0.2 text-[10px] font-bold text-muted-foreground shadow-2xs">
                                {perms.length}
                            </span>
                        </span>
                    ))}
                </div>
            )}

            {/* No permissions message */}
            {moduleCount === 0 && (
                <div className="px-5 pb-4">
                    <p className="text-xs text-muted-foreground italic">No specific permissions assigned to this role.</p>
                </div>
            )}

            {/* Expanded Detailed Permissions */}
            {expanded && moduleCount > 0 && (
                <div className="border-t border-border bg-muted/20">
                    <div className="divide-y divide-border">
                        {Object.entries(moduleMap).map(([mod, perms]) => (
                            <div key={mod} className="px-5 py-3 flex flex-col sm:flex-row items-start gap-2 sm:gap-4">
                                <div className="w-full sm:w-40 shrink-0 pt-0.5">
                                    <p className="text-xs font-semibold text-foreground">{mod}</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        {perms.length} permission{perms.length !== 1 ? 's' : ''}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-1.5 flex-1">
                                    {perms.map((p) => (
                                        <span
                                            key={p.id || p.name}
                                            className="inline-flex items-center rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs"
                                        >
                                            {formatPermissionAction(p.name)}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Main Page Component ────
export default function RoleAndPermissions() {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);

    const [editRoleData, setEditRoleData] = useState(null);
    const [isAddMode, setIsAddMode] = useState(false);

    const [deleteDialog, setDeleteDialog] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    const fetchRoleAndPermissions = useCallback(async () => {
        setLoading(true);
        try {
            const response = await axiosp.get('/get-role-and-permissions');
            if (response.data.code === 200) {
                const resData = response.data.data;
                setRoles(resData.roles || []);
                setPermissions(resData.permissions || []);
            }
        } catch (error) {
            toast.error("Error fetching roles and permissions");
            console.error("Error fetching roles:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRoleAndPermissions();
    }, [fetchRoleAndPermissions]);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <PageHeader
                title="Roles & Permissions"
                subtitle="Manage user roles and configure access control permissions"
                divider={false}
                buttons={[
                    canAny([PERMISSIONS.ALL, PERMISSIONS.ROLE_AND_PERMISSIONS_MANAGEMENT]) && {
                        label: "Add Role",
                        icon: Plus,
                        onClick: () => setIsAddMode(true),
                    },
                ]}
            />

            {/* Stats Bar */}
            {roles.length > 0 && (
                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card px-5 py-3.5 shadow-xs">
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Users className="size-4" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">Total Roles</p>
                            <p className="font-heading text-lg font-bold text-foreground">{roles.length}</p>
                        </div>
                    </div>

                    <div className="h-8 w-px bg-border hidden sm:block" />

                    <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                            <Key className="size-4" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">Total Permissions</p>
                            <p className="font-heading text-lg font-bold text-foreground">{permissions.length}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Roles List */}
            {loading ? (
                <div className="flex items-center justify-center rounded-xl border border-border bg-card p-16">
                    <div className="flex flex-col items-center gap-3">
                        <Loader2 className="size-8 animate-spin text-primary" />
                        <p className="text-sm font-medium text-muted-foreground">Loading roles & permissions...</p>
                    </div>
                </div>
            ) : roles.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                        <Shield className="size-7" />
                    </div>
                    <h3 className="font-heading text-base font-semibold text-foreground mb-1">No roles found</h3>
                    <p className="text-xs text-muted-foreground max-w-sm mb-4">
                        Create your first role to start configuring system access control.
                    </p>
                    {canAny([PERMISSIONS.ALL, PERMISSIONS.ROLE_AND_PERMISSIONS_MANAGEMENT]) && (
                        <Button variant="brand" size="sm" onClick={() => setIsAddMode(true)}>
                            <Plus className="size-4" />
                            Add First Role
                        </Button>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {roles.map((role) => (
                        <RoleCard
                            key={role.id}
                            role={role}
                            totalPermissions={permissions.length}
                            onEdit={() => setEditRoleData(role)}
                            onDelete={() => {
                                setDeleteId(role.id);
                                setDeleteDialog(true);
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Add / Edit Drawer */}
            <AddEditRoleDrawer
                open={isAddMode || !!editRoleData}
                role={editRoleData}
                allPermissions={permissions}
                onClose={() => {
                    setIsAddMode(false);
                    setEditRoleData(null);
                }}
                onSuccess={fetchRoleAndPermissions}
            />

            {/* Delete Dialog */}
            <DeleteDialog
                api="delete-role"
                deleteId={deleteId}
                show={deleteDialog}
                title="Delete Role"
                description="Are you sure you want to delete this role? Users assigned to this role will lose their mapped permissions."
                confirmLabel="Delete Role"
                cancelLabel="Cancel"
                onConfirm={() => {
                    setDeleteDialog(false);
                    setDeleteId(null);
                    fetchRoleAndPermissions();
                }}
                onCancel={() => {
                    setDeleteDialog(false);
                    setDeleteId(null);
                }}
            />
        </div>
    );
}