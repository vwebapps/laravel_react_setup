import { useState, useEffect, useCallback } from "react";
import { apiGet } from "@/services/getApi";
import { apiPost } from "@/services/postApi";
import Select from "@/components/vui/Select";
import VInput from "@/components/vui/VInput";
import ImageUploaderNew, {
    IMAGE_ACCEPT,
    IMAGE_PDF_ACCEPT,
    APK_ACCEPT,
} from "@/components/vui/Uploaders/ImageUploaderNew";
import StateAndDistrict from "@/components/StateAndDistrict";
import PageLoader from "@/components/vui/Loaders/PageLoader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Building2,
    Landmark,
    MapPin,
    Share2,
    Plus,
    Minus,
    Loader2,
    Save,
    Smartphone,
    ExternalLink,
} from "lucide-react";

const YES_NO_OPTIONS = {
    data: [
        { label: "Yes", value: "1" },
        { label: "No", value: "0" },
    ],
    label: "label",
    value: "value",
};

const SOCIAL_FIELDS = [
    { key: "instagram", label: "Instagram" },
    { key: "facebook", label: "Facebook" },
    { key: "twitter", label: "Twitter" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "youtube", label: "YouTube" },
];

const DEFAULT_ADDRESS = {
    country: "India",
    state: "",
    district: "",
    city: "",
    address: "",
    pin_code: "",
};

const DEFAULT_SOCIAL = {
    instagram: "",
    facebook: "",
    twitter: "",
    linkedin: "",
    youtube: "",
};

function parseJson(value, fallback) {
    if (!value) return fallback;
    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
}

function SectionIcon({ icon: Icon }) {
    return (
        <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-3.5" />
        </div>
    );
}

export default function SiteDetail() {
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [dataLoader, setDataLoader] = useState(true);

    const [siteName, setSiteName] = useState("");
    const [email, setEmail] = useState("");
    const [primaryPhone, setPrimaryPhone] = useState("");
    const [secondaryPhone, setSecondaryPhone] = useState("");
    const [whatsappNumber, setWhatsappNumber] = useState("");
    const [userPaidLeaveApplicable, setUserPaidLeaveApplicable] = useState("0");

    const [siteLogo, setSiteLogo] = useState(null);
    const [siteLogoPreview, setSiteLogoPreview] = useState("");
    const [isLogoUpdated, setIsLogoUpdated] = useState(false);

    const [siteFavicon, setSiteFavicon] = useState(null);
    const [siteFaviconPreview, setSiteFaviconPreview] = useState("");
    const [isFaviconUpdated, setIsFaviconUpdated] = useState(false);

    const [scanner, setScanner] = useState(null);
    const [scannerPreview, setScannerPreview] = useState("");
    const [isScannerUpdated, setIsScannerUpdated] = useState(false);

    const [signature, setSignature] = useState(null);
    const [signaturePreview, setSignaturePreview] = useState("");
    const [isSignatureUpdated, setIsSignatureUpdated] = useState(false);

    const [appApk, setAppApk] = useState(null);
    const [appApkPreview, setAppApkPreview] = useState("");
    const [isAppApkUpdated, setIsAppApkUpdated] = useState(false);
    const [appApkDownloadUrl, setAppApkDownloadUrl] = useState("");
    const [appApkLandingUrl, setAppApkLandingUrl] = useState("");
    const [appApkFilename, setAppApkFilename] = useState("");

    const [bankName, setBankName] = useState("");
    const [accountNumber, setAccountNumber] = useState("");
    const [ifscCode, setIfscCode] = useState("");
    const [upiId, setUpiId] = useState("");

    const [cinNumber, setCinNumber] = useState("");
    const [panNumber, setPanNumber] = useState("");
    const [reg80G, setReg80G] = useState("");
    const [validFrom, setValidFrom] = useState("");
    const [validTill, setValidTill] = useState("");

    const [addresses, setAddresses] = useState([{ ...DEFAULT_ADDRESS }]);
    const [socialAccounts, setSocialAccounts] = useState({ ...DEFAULT_SOCIAL });

    const applySettings = useCallback((data) => {
        setSiteName(data.site_name || "");
        setEmail(data.email || "");
        setPrimaryPhone(data.primary_phone || "");
        setSecondaryPhone(data.secondary_phone || "");
        setWhatsappNumber(data.whatsapp_number || "");
        setUserPaidLeaveApplicable(
            ["1", 1, true, "true"].includes(data.user_paid_leave_applicable) ? "1" : "0"
        );

        setSiteLogoPreview(data.site_logo || "");
        setSiteFaviconPreview(data.site_favicon || "");
        setScannerPreview(data.scanner || "");
        setSignaturePreview(data.signature || "");

        setAppApkDownloadUrl(data.app_apk_download_url || "");
        setAppApkLandingUrl(data.app_apk_landing_url || "");
        setAppApkFilename(data.app_apk_filename || "");
        setAppApkPreview(data.app_apk_filename || "");

        setBankName(data.bank_name || "");
        setAccountNumber(data.account_number || "");
        setIfscCode(data.ifsc_code || "");
        setUpiId(data.upi_id || "");

        setCinNumber(data.cin_number || "");
        setPanNumber(data.pan_number || "");
        setReg80G(data.reg_80G || "");
        setValidFrom(data.valid_from || "");
        setValidTill(data.valid_till || "");

        const parsedAddresses = parseJson(data.addresses, [{ ...DEFAULT_ADDRESS }]);
        setAddresses(Array.isArray(parsedAddresses) && parsedAddresses.length ? parsedAddresses : [{ ...DEFAULT_ADDRESS }]);
        setSocialAccounts({ ...DEFAULT_SOCIAL, ...parseJson(data.social_accounts, DEFAULT_SOCIAL) });

        setIsLogoUpdated(false);
        setIsFaviconUpdated(false);
        setIsScannerUpdated(false);
        setIsSignatureUpdated(false);
        setIsAppApkUpdated(false);
        setSiteLogo(null);
        setSiteFavicon(null);
        setScanner(null);
        setSignature(null);
        setAppApk(null);
    }, []);

    const fetchSettings = useCallback(async () => {
        const data = await apiGet("get-app-settings", {
            setLoading: setDataLoader,
            showError: true,
        });
        if (data) {
            applySettings(data);
        }
    }, [applySettings]);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const handleAddressChange = (name, index, value) => {
        setAddresses((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [name]: value };
            return updated;
        });
    };

    const handleSocialChange = (key, value) => {
        setSocialAccounts((prev) => ({ ...prev, [key]: value }));
    };

    const clearFieldError = (field) => {
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        const payload = new FormData();
        payload.append("site_name", siteName.trim());
        payload.append("email", email.trim());
        payload.append("primary_phone", primaryPhone.trim());
        payload.append("secondary_phone", secondaryPhone.trim());
        payload.append("whatsapp_number", whatsappNumber.trim());
        payload.append("cin_number", cinNumber.trim());
        payload.append("pan_number", panNumber.trim());
        payload.append("reg_80G", reg80G.trim());
        payload.append("valid_from", validFrom);
        payload.append("valid_till", validTill);
        payload.append("addresses", JSON.stringify(addresses));
        payload.append("social_accounts", JSON.stringify(socialAccounts));
        payload.append("bank_name", bankName.trim());
        payload.append("account_number", accountNumber.trim());
        payload.append("ifsc_code", ifscCode.trim());
        payload.append("upi_id", upiId.trim());
        payload.append("user_paid_leave_applicable", userPaidLeaveApplicable);

        if (isLogoUpdated && siteLogo) {
            payload.append("is_logo_updated", "1");
            payload.append("site_logo", siteLogo);
        }
        if (isFaviconUpdated && siteFavicon) {
            payload.append("is_favicon_updated", "1");
            payload.append("site_favicon", siteFavicon);
        }
        if (isScannerUpdated && scanner) {
            payload.append("is_scanner_updated", "1");
            payload.append("scanner", scanner);
        }
        if (isSignatureUpdated && signature) {
            payload.append("is_signature_updated", "1");
            payload.append("signature", signature);
        }
        if (isAppApkUpdated && appApk) {
            payload.append("is_app_apk_updated", "1");
            payload.append("app_apk", appApk);
        }

        const result = await apiPost("save-app-settings", payload, {
            setLoading: setSaving,
            successMessage: "App settings updated successfully",
        });

        if (result.ok) {
            fetchSettings();
            return;
        }

        if (result.errors && typeof result.errors === "object") {
            setErrors(result.errors);
        }
    };

    if (dataLoader) {
        return <PageLoader show />;
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
                <CardHeader className="border-b border-border/60 pb-4">
                    <div className="flex items-center gap-2">
                        <SectionIcon icon={Building2} />
                        <div>
                            <CardTitle>Basic Details</CardTitle>
                            <CardDescription>
                                Brand name, contact information and branding assets
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <VInput
                            id="site_name"
                            label="Brand Name"
                            required
                            value={siteName}
                            onChange={(e) => {
                                setSiteName(e.target.value);
                                clearFieldError("site_name");
                            }}
                            placeholder="Enter Brand name"
                            error={errors.site_name}
                        />

                        <VInput
                            id="email"
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                clearFieldError("email");
                            }}
                            placeholder="Enter email address"
                            error={errors.email}
                        />

                        <VInput
                            id="primary_phone"
                            label="Primary Phone"
                            value={primaryPhone}
                            onChange={(e) => setPrimaryPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                            placeholder="10-digit mobile number"
                            error={errors.primary_phone}
                        />

                        <VInput
                            id="secondary_phone"
                            label="Secondary Phone"
                            value={secondaryPhone}
                            onChange={(e) => setSecondaryPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                            placeholder="10-digit mobile number"
                            error={errors.secondary_phone}
                        />

                        <VInput
                            id="whatsapp_number"
                            label="WhatsApp Number"
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                            placeholder="10-digit WhatsApp number"
                            error={errors.whatsapp_number}
                        />

                        <Select
                            id="user_paid_leave_applicable"
                            label="Paid Leave Applicable"
                            labelClass="text-sm font-medium text-muted-foreground"
                            placeholder="Select option"
                            options={YES_NO_OPTIONS}
                            value={userPaidLeaveApplicable}
                            onChange={(e) => setUserPaidLeaveApplicable(e.target.value)}
                            error={errors.user_paid_leave_applicable}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <ImageUploaderNew
                            label="Logo"
                            id="site_logo"
                            accept={IMAGE_ACCEPT}
                            acceptMessage="Only JPG, PNG, WebP or SVG files are allowed"
                            preview={siteLogoPreview}
                            onChange={(file) => {
                                setSiteLogo(file);
                                setIsLogoUpdated(true);
                                clearFieldError("site_logo");
                            }}
                            onRemove={() => {
                                setSiteLogo(null);
                                setSiteLogoPreview("");
                                setIsLogoUpdated(false);
                            }}
                            error={errors.site_logo}
                        />

                        <ImageUploaderNew
                            label="Favicon"
                            id="site_favicon"
                            accept={`${IMAGE_ACCEPT},image/x-icon,image/vnd.microsoft.icon,.ico`}
                            acceptMessage="Only image files (JPG, PNG, WebP, SVG, ICO) are allowed"
                            preview={siteFaviconPreview}
                            onChange={(file) => {
                                setSiteFavicon(file);
                                setIsFaviconUpdated(true);
                                clearFieldError("site_favicon");
                            }}
                            onRemove={() => {
                                setSiteFavicon(null);
                                setSiteFaviconPreview("");
                                setIsFaviconUpdated(false);
                            }}
                            error={errors.site_favicon}
                        />

                        <ImageUploaderNew
                            label="Payment QR / Scanner"
                            id="scanner"
                            accept={IMAGE_ACCEPT}
                            acceptMessage="Only JPG, PNG, WebP or SVG files are allowed"
                            preview={scannerPreview}
                            onChange={(file) => {
                                setScanner(file);
                                setIsScannerUpdated(true);
                                clearFieldError("scanner");
                            }}
                            onRemove={() => {
                                setScanner(null);
                                setScannerPreview("");
                                setIsScannerUpdated(false);
                            }}
                            error={errors.scanner}
                        />

                        <ImageUploaderNew
                            label="Authorized Signature"
                            id="signature"
                            accept={IMAGE_PDF_ACCEPT}
                            acceptMessage="Only image or PDF files are allowed"
                            preview={signaturePreview}
                            onChange={(file) => {
                                setSignature(file);
                                setIsSignatureUpdated(true);
                                clearFieldError("signature");
                            }}
                            onRemove={() => {
                                setSignature(null);
                                setSignaturePreview("");
                                setIsSignatureUpdated(false);
                            }}
                            error={errors.signature}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b border-border/60 pb-4">
                    <div className="flex items-center gap-2">
                        <SectionIcon icon={Smartphone} />
                        <div>
                            <CardTitle>Mobile App (APK)</CardTitle>
                            <CardDescription>
                                Upload the Android app package for public download
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                window.open(
                                    appApkLandingUrl || `${window.location.origin}/app-download`,
                                    "_blank",
                                    "noopener,noreferrer"
                                )
                            }
                        >
                            <ExternalLink className="size-4" />
                            View download page
                        </Button>
                        {appApkDownloadUrl && (
                            <a
                                href={appApkDownloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-7 items-center justify-center gap-1 rounded-[min(var(--radius-md),12px)] bg-primary px-2.5 text-[0.8rem] font-medium text-primary-foreground hover:bg-primary/80"
                            >
                                Download APK file
                            </a>
                        )}
                    </div>

                    {appApkDownloadUrl && !isAppApkUpdated && (
                        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
                            <p className="font-medium text-foreground">Current APK</p>
                            {appApkFilename && (
                                <p className="mt-1 text-xs text-muted-foreground">{appApkFilename}</p>
                            )}
                            <p className="mt-2 text-xs text-muted-foreground">
                                Public page:{" "}
                                <a
                                    href={appApkLandingUrl || "/app-download"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-primary hover:underline"
                                >
                                    {appApkLandingUrl || `${window.location.origin}/app-download`}
                                </a>
                            </p>
                        </div>
                    )}

                    <ImageUploaderNew
                        label="Android APK"
                        id="app_apk"
                        accept={APK_ACCEPT}
                        acceptMessage="Only .apk files are allowed (max 50MB)"
                        preview={appApkPreview}
                        onChange={(file) => {
                            setAppApk(file);
                            setIsAppApkUpdated(true);
                            setAppApkPreview(file.name);
                            clearFieldError("app_apk");
                        }}
                        onRemove={() => {
                            setAppApk(null);
                            setAppApkPreview("");
                            setIsAppApkUpdated(false);
                        }}
                        error={errors.app_apk}
                    />
                    <p className="text-xs text-muted-foreground">
                        Share the public page{" "}
                        <span className="font-medium text-foreground">/app-download</span> (QR +
                        download button). The APK file is served from{" "}
                        <span className="font-medium text-foreground">/download-app</span>.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b border-border/60 pb-4">
                    <div className="flex items-center gap-2">
                        <SectionIcon icon={Landmark} />
                        <div>
                            <CardTitle>Account Details</CardTitle>
                            <CardDescription>Bank and UPI payment information for fee collection</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <VInput
                            id="bank_name"
                            label="Bank Name"
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            placeholder="Enter bank name"
                            error={errors.bank_name}
                        />
                        <VInput
                            id="account_number"
                            label="Account Number"
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                            placeholder="Enter account number"
                            error={errors.account_number}
                        />
                        <VInput
                            id="ifsc_code"
                            label="IFSC Code"
                            value={ifscCode}
                            onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                            placeholder="Enter IFSC code"
                            error={errors.ifsc_code}
                        />
                        <VInput
                            id="upi_id"
                            label="UPI ID"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="Enter UPI ID"
                            error={errors.upi_id}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b border-border/60 pb-4">
                    <div className="flex items-center gap-2">
                        <SectionIcon icon={MapPin} />
                        <div>
                            <CardTitle>Address</CardTitle>
                            <CardDescription>Institute location and branch addresses</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    {addresses.map((address, index) => (
                        <div key={index} className="space-y-4">
                            {index > 0 && <div className="border-t border-border/60" />}
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-foreground">
                                    Address {index + 1}
                                </p>
                                {index > 0 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                            setAddresses((prev) => prev.filter((_, i) => i !== index))
                                        }
                                    >
                                        <Minus className="size-4" />
                                        Remove
                                    </Button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <StateAndDistrict
                                    stateValue={address.state}
                                    districtValue={address.district}
                                    labelState="State"
                                    labelDistrict="District"
                                    stateError={errors.state}
                                    districtError={errors.district}
                                    onStateChange={({ state, district }) => {
                                        setAddresses((prev) => {
                                            const updated = [...prev];
                                            updated[index] = {
                                                ...updated[index],
                                                state,
                                                district,
                                            };
                                            return updated;
                                        });
                                        clearFieldError("state");
                                        clearFieldError("district");
                                    }}
                                    onDistrictChange={({ district }) => {
                                        handleAddressChange("district", index, district);
                                        clearFieldError("district");
                                    }}
                                />
                                <VInput
                                    id={`city_${index}`}
                                    label="City"
                                    value={address.city}
                                    onChange={(e) => handleAddressChange("city", index, e.target.value)}
                                    placeholder="Enter city"
                                    error={errors.city}
                                />
                                <VInput
                                    id={`address_${index}`}
                                    label="Street Address"
                                    value={address.address}
                                    onChange={(e) => handleAddressChange("address", index, e.target.value)}
                                    placeholder="Enter full address"
                                    error={errors.address}
                                />
                                <VInput
                                    id={`pin_code_${index}`}
                                    label="Pin Code"
                                    value={address.pin_code}
                                    onChange={(e) =>
                                        handleAddressChange("pin_code", index, e.target.value.replace(/\D/g, "").slice(0, 6))
                                    }
                                    placeholder="6-digit pin code"
                                    error={errors.pin_code}
                                />
                            </div>
                        </div>
                    ))}

                    <div className="flex justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setAddresses((prev) => [...prev, { ...DEFAULT_ADDRESS }])}
                        >
                            <Plus className="size-4" />
                            Add Address
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b border-border/60 pb-4">
                    <div className="flex items-center gap-2">
                        <SectionIcon icon={Share2} />
                        <div>
                            <CardTitle>Social Accounts</CardTitle>
                            <CardDescription>Public profile links for the institute</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {SOCIAL_FIELDS.map(({ key, label }) => (
                            <VInput
                                key={key}
                                id={key}
                                label={label}
                                value={socialAccounts[key] || ""}
                                onChange={(e) => handleSocialChange(key, e.target.value)}
                                placeholder={`Enter ${label} URL`}
                                error={errors[key]}
                            />
                        ))}
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" variant="brand" disabled={saving}>
                    {saving ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="size-4" />
                            Save Settings
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
