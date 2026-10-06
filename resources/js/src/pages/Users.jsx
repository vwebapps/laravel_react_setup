import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { PERMISSIONS, canAny } from "@/store/directive";
import { apiGet } from "@/services/getApi";
import PageHeader from "@/pages/components/PageHeader";
import AddEditUser from "@/pages/components/AddEditUser";
import DataTable from "@/components/DataTables/DataTable";
import DeleteDialog from "@/components/vui/Dialogs/DeleteDialog";
import { Plus, Eye } from "lucide-react";

export default function Users() {
    const pageLabel = "User";
    const navigate = useNavigate();
    const location = useLocation();

    const [refresh, setRefresh] = useState(false);
    const [roleOptions, setRoleOptions] = useState([]);
    const [showDrawer, setShowDrawer] = useState(false);
    const [editUser, setEditUser] = useState(null);

    const [deleteDialog, setDeleteDialog] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => {
        apiGet("get-role-options").then((res) => {
            if (res) setRoleOptions(res);
        });
    }, []);

    const openEditById = useCallback(async (id) => {
        const data = await apiGet(`get-user-details/${id}`, { showError: true });
        if (!data) return;
        setEditUser(data);
        setShowDrawer(true);
    }, []);

    useEffect(() => {
        const editId = location.state?.userEditId ?? location.state?.staffEditId;
        if (!editId) return;
        openEditById(Number(editId)).finally(() => {
            navigate(location.pathname, { replace: true, state: {} });
        });
    }, [location.state?.userEditId, location.state?.staffEditId, location.pathname, navigate, openEditById]);

    const handleOpenAdd = () => {
        setEditUser(null);
        setShowDrawer(true);
    };

    const handleOpenEdit = (row) => {
        openEditById(row.id);
    };

    const handleCloseDrawer = () => {
        setShowDrawer(false);
        setEditUser(null);
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="User Management"
                subtitle="Manage users"
                divider={false}
                buttons={[
                    canAny([PERMISSIONS.ALL, PERMISSIONS.USERS_CREATE]) && {
                        label: `Add ${pageLabel}`,
                        icon: Plus,
                        onClick: handleOpenAdd,
                    },
                ]}
            />

            <DataTable
                dataSet={{
                    loader: true,
                    api: "get-users",
                    export: true,
                    exportFileName: "users",
                    refresh: refresh,
                    globalFilter: false,
                    columnFilter: true,
                    mobileViewCard: "card2",
                    rows: [
                        {
                            column: "profile_image_url",
                            title: "Photo",
                            type: "image",
                            filter: "",
                        },
                        {
                            column: "name",
                            title: "User Name",
                            filter: "search",
                        },
                        {
                            column: "base_role",
                            filter_column: "role_id",
                            title: "Role",
                            filter: "select",
                            filter_options: {
                                data: roleOptions,
                                label: "name",
                                value: "id",
                            },
                        },
                        {
                            column: "email",
                            title: "Email",
                            filter: "search",
                        },
                        {
                            column: "phone",
                            title: "Phone",
                            filter: "search",
                        },
                        {
                            column: "gender",
                            title: "Gender",
                            filter: "select",
                            filter_options: {
                                data: ['Male', 'Female', 'Other'],
                                label: "",
                                value: "",
                            },
                        },
                        {
                            column: "dob",
                            title: "DOB",
                            filter: "date_range",
                        },
                    ],
                    actions: {
                        type: "",
                        align: "right",
                        actions: [
                            canAny([PERMISSIONS.ALL, PERMISSIONS.USERS_VIEW]) && {
                                type: "emit",
                                title: "View",
                                iconBtn: true,
                                icon: <Eye size="20" />,
                                emit: (row) => navigate(`/auth/users/${row.id}`),
                                rules: () => true,
                            },
                            canAny([PERMISSIONS.ALL, PERMISSIONS.USERS_EDIT]) && {
                                type: "emit",
                                title: "Edit",
                                iconBtn: true,
                                emit: (row) => handleOpenEdit(row),
                                rules: () => true,
                            },
                            canAny([PERMISSIONS.ALL, PERMISSIONS.USERS_DELETE]) && {
                                type: "emit",
                                title: "Delete",
                                iconBtn: true,
                                emit: (row) => {
                                    setDeleteDialog(true);
                                    setDeleteId(row.id);
                                },
                                rules: () => true,
                            },
                        ],
                    },
                }}
            />

            <AddEditUser
                open={showDrawer}
                onClose={handleCloseDrawer}
                mode="users"
                user={editUser}
                roleOptions={roleOptions}
                onSuccess={() => setRefresh((prev) => !prev)}
            />

            <DeleteDialog
                api="delete-user"
                deleteId={deleteId}
                show={deleteDialog}
                title="Delete User"
                description="Are you sure you want to delete this user? This will revoke their access to the portal."
                confirmLabel="Delete User"
                cancelLabel="Cancel"
                onConfirm={() => {
                    setRefresh((prev) => !prev);
                    setDeleteDialog(false);
                    setDeleteId(null);
                }}
                onCancel={() => setDeleteDialog(false)}
            />
        </div>
    );
}
