import { useState, useEffect } from "react";
import * as Yup from "yup";
import { YupValidate } from "@/utils/yupValidate";
import { apiPost } from "@/services/postApi";
import { useAuthStore } from "@/store/auth";
import VAddEditDrawer from "@/components/vui/VAddEditDrawer";
import VInput from "@/components/vui/VInput";
import VInputGroup from "@/components/vui/VInputGroup";
import VInputGroupPassword from "@/components/vui/VInputGroupPassword";
import VSelect from "@/components/vui/VSelect";
import { Camera, Trash2 } from "lucide-react";

const GENDER_OPTIONS = {
    data: [
        { label: "Male", value: "male" },
        { label: "Female", value: "female" },
        { label: "Other", value: "other" },
    ],
    label: "label",
    value: "value",
};

const EMPTY_FORM = {
    id: null,
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    gender: "",
    dob: "",
    password: "",
    role_id: "",
};

function normalizeDob(value) {
    if (!value) return "";
    const str = String(value);
    return str.includes("T") ? str.slice(0, 10) : str.slice(0, 10);
}

function buildFormFromUser(user) {
    if (!user) {
        return { ...EMPTY_FORM };
    }
    const nameParts = user.name ? user.name.split(" ") : [];
    return {
        id: user.id ?? null,
        first_name: user.first_name || nameParts[0] || "",
        last_name: user.last_name || nameParts.slice(1).join(" ") || "",
        email: user.email || "",
        phone: user.phone || "",
        gender: user.gender || "",
        dob: normalizeDob(user.dob),
        password: "",
        role_id: user.role_id != null ? String(user.role_id) : "",
    };
}

function displayInitial(user, fallback) {
    if (!user) return fallback.charAt(0).toUpperCase();
    const name =
        user.full_name ||
        user.name ||
        `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
        fallback;
    return name.charAt(0).toUpperCase();
}

/**
 * @param {"profile"|"users"} mode — profile → update-profile; users → save-user (+ role)
 */
export default function AddEditUser({
    open,
    onClose,
    mode = "users",
    user = null,
    roleOptions = [],
    onSuccess,
    displayNameFallback = "User",
}) {
    const isProfile = mode === "profile";
    const isEdit = isProfile ? Boolean(user?.id) : Boolean(user?.id);

    const [form, setForm] = useState(() => buildFormFromUser(user));
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;
        setForm(buildFormFromUser(user));
        setImageFile(null);
        setRemoveImage(false);
        setErrors({});
        const preview =
            user?.profile_image_url ||
            user?.profile_image ||
            null;
        setImagePreview(preview);
    }, [open, user]);

    if (!open) {
        return null;
    }

    const handleClose = () => {
        if (saving) return;
        onClose?.();
    };

    const setField = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handlePhoneChange = (e) => {
        const val = e.target.value.replace(/\D/g, "").slice(0, 10);
        setField("phone", val);
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            setErrors((prev) => ({ ...prev, profile_image: "Image must be under 5MB" }));
            return;
        }
        setImageFile(file);
        setRemoveImage(false);
        setErrors((prev) => ({ ...prev, profile_image: undefined }));
        const reader = new FileReader();
        reader.onload = (ev) => setImagePreview(ev.target.result);
        reader.readAsDataURL(file);
    };

    const handleRemovePhoto = () => {
        setImageFile(null);
        setImagePreview(null);
        setRemoveImage(true);
    };

    const buildPayload = () => {
        const payload = new FormData();
        if (!isProfile && form.id) {
            payload.append("user_id", String(form.id));
        }
        payload.append("first_name", form.first_name.trim());
        payload.append("last_name", form.last_name?.trim() || "");
        payload.append("email", form.email.trim().toLowerCase());
        payload.append("phone", form.phone.trim());
        if (form.gender) payload.append("gender", form.gender);
        if (form.dob) payload.append("dob", form.dob);
        if (form.password?.trim()) {
            payload.append("password", form.password);
        }
        if (!isProfile && form.role_id) {
            payload.append("role_id", String(form.role_id));
        }
        if (imageFile) {
            payload.append("profile_image", imageFile);
        } else if (removeImage) {
            payload.append("remove_image", "1");
        }
        return payload;
    };

    const validate = async () => {
        const schema = {
            first_name: Yup.string().required("First name is required"),
            email: Yup.string().email().required("Email is required"),
            phone: Yup.string()
                .matches(/^[0-9]{10}$/, "Phone must be exactly 10 digits")
                .required("Phone is required"),
            gender: Yup.string().nullable(),
            dob: Yup.string().nullable(),
        };

        if (!isProfile) {
            schema.role_id = Yup.string().required("Role is required");
            if (!isEdit) {
                schema.password = Yup.string()
                    .min(6, "Password must be at least 6 characters")
                    .required("Password is required");
            } else if (form.password?.trim()) {
                schema.password = Yup.string().min(6, "Password must be at least 6 characters");
            }
        } else if (form.password?.trim()) {
            schema.password = Yup.string().min(6, "Password must be at least 6 characters");
        }

        return YupValidate(schema, form);
    };

    const handleSubmit = async () => {
        setErrors({});
        const vres = await validate();
        if (!vres.is_valid) {
            setErrors(vres.errors);
            return;
        }

        const payload = buildPayload();
        const endpoint = isProfile ? "update-profile" : "save-user";
        const successMessage = isProfile
            ? "Profile updated successfully"
            : isEdit
              ? "User updated successfully"
              : "User created successfully";

        const res = await apiPost(endpoint, payload, {
            setLoading: setSaving,
            successMessage,
        });

        if (!res.ok) {
            if (res.errors && typeof res.errors === "object") {
                setErrors(res.errors);
            }
            return;
        }

        if (isProfile) {
            await useAuthStore.getState().fetchUser();
        }
        onSuccess?.(res.data);
        onClose?.();
    };

    const title1 = isProfile
        ? "Edit Profile"
        : isEdit
          ? "Edit User"
          : "Add User";
    const title2 = isProfile
        ? "Update your personal information"
        : isEdit
          ? `Update account for ${form.first_name} ${form.last_name || ""}`.trim()
          : "Create a new admin user account";

    return (
        <VAddEditDrawer
            title1={title1}
            title2={title2}
            onClose={handleClose}
            handleSubmit={handleSubmit}
            loading={saving}
            okButton={isProfile ? "Save Changes" : isEdit ? "Update User" : "Save User"}
            maxWidth={isProfile ? "520px" : "560px"}
        >
            <div className="space-y-5">
                <div className="flex flex-col items-center gap-4 rounded-xl border border-border/80 bg-muted/20 p-4 sm:flex-row sm:items-center">
                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-border bg-card shadow-2xs">
                        {imagePreview ? (
                            <img src={imagePreview} alt="Preview" className="size-full object-cover" />
                        ) : (
                            <div className="flex size-full items-center justify-center bg-primary/10 font-heading text-2xl font-bold text-primary">
                                {displayInitial(user, displayNameFallback)}
                            </div>
                        )}
                    </div>
                    <div className="flex-1 space-y-1.5 text-center sm:text-left">
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-2xs transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary">
                                <Camera className="size-3.5" />
                                <span>Upload Photo</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="hidden"
                                    onChange={handleImageChange}
                                />
                            </label>
                            {imagePreview && (
                                <button
                                    type="button"
                                    onClick={handleRemovePhoto}
                                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                                >
                                    <Trash2 className="size-3.5" />
                                    Remove
                                </button>
                            )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                            JPG, PNG or WebP. Max 5MB.
                        </p>
                        {errors.profile_image && (
                            <p className="text-xs text-destructive">{errors.profile_image}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <VInput
                        id="user_first_name"
                        label="First Name *"
                        value={form.first_name}
                        onChange={(e) => setField("first_name", e.target.value)}
                        error={errors.first_name}
                        placeholder="First name"
                    />
                    <VInput
                        id="user_last_name"
                        label="Last Name"
                        value={form.last_name}
                        onChange={(e) => setField("last_name", e.target.value)}
                        error={errors.last_name}
                        placeholder="Last name"
                    />
                    <div className="sm:col-span-2">
                        <VInput
                            id="user_email"
                            type="email"
                            label="Email *"
                            value={form.email}
                            onChange={(e) => setField("email", e.target.value)}
                            error={errors.email}
                            placeholder="user@example.com"
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <VInputGroup
                            id="user_phone"
                            label="Phone *"
                            icon={<span className="text-xs font-semibold text-muted-foreground">+91</span>}
                            placeholder="1234567890"
                            value={form.phone}
                            onChange={handlePhoneChange}
                            error={errors.phone}
                        />
                    </div>
                    <VSelect
                        id="user_gender"
                        label="Gender"
                        placeholder="Select gender"
                        options={GENDER_OPTIONS}
                        value={form.gender}
                        onChange={(e) => setField("gender", e.target.value)}
                        error={errors.gender}
                    />
                    <VInput
                        id="user_dob"
                        type="date"
                        label="Date of Birth"
                        value={form.dob}
                        onChange={(e) => setField("dob", e.target.value)}
                        error={errors.dob}
                    />
                    {!isProfile && (
                        <div className="sm:col-span-2">
                            <VSelect
                                id="user_role"
                                label="Role *"
                                required
                                placeholder="Select role"
                                options={{
                                    data: roleOptions,
                                    label: "name",
                                    value: "id",
                                }}
                                value={form.role_id}
                                onChange={(e) => setField("role_id", e.target.value)}
                                error={errors.role_id}
                            />
                        </div>
                    )}
                    <div className="sm:col-span-2">
                        <VInputGroupPassword
                            id="user_password"
                            label={
                                isProfile
                                    ? "New password"
                                    : isEdit
                                      ? "Password (leave blank to keep current)"
                                      : "Password *"
                            }
                            placeholder={
                                isProfile || isEdit ? "Optional" : "Minimum 6 characters"
                            }
                            value={form.password}
                            onChange={(e) => setField("password", e.target.value)}
                            error={errors.password}
                        />
                        {isProfile && (
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                Leave blank to keep your current password.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </VAddEditDrawer>
    );
}
