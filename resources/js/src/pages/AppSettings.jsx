import PageHeader from "@/pages/components/PageHeader";
import SiteDetail from "./components/settings/SiteDetail";
import { PERMISSIONS, canAny } from "@/store/directive";
import { apiPost } from "@/services/postApi";
import { useAcademicStore } from "@/store/useAcademicStore";
import { RefreshCw, ExternalLink } from "lucide-react";

const APP_DOWNLOAD_PAGE_PATH = "/app-download";

export default function AppSettings() {
    const { clearAcademicCache } = useAcademicStore();

    const handleClearCache = async () => {
        const result = await apiPost("clear-cache", {}, {
            successMessage: "Cache cleared successfully",
        });

        if (result.ok) {
            clearAcademicCache();
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="App Settings"
                subtitle="Manage institute branding, contact details, and payment information"
                divider={false}
                buttons={[
                    canAny([PERMISSIONS.ALL, PERMISSIONS.APP_SETTINGS_MANAGEMENT]) && {
                        label: "App Download Page",
                        icon: ExternalLink,
                        variant: "outline",
                        onClick: () => window.open(APP_DOWNLOAD_PAGE_PATH, "_blank", "noopener,noreferrer"),
                    },
                    canAny([PERMISSIONS.ALL, PERMISSIONS.APP_SETTINGS_MANAGEMENT]) && {
                        label: "Clear Cache",
                        icon: RefreshCw,
                        variant: "outline",
                        onClick: handleClearCache,
                    },
                ]}
            />

            <SiteDetail />
        </div>
    );
}
