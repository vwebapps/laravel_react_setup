import React from "react";
import Select from "@/components/vui/Select";
import { useAcademicOptions } from "@/hooks/useAcademicOptions";
import { useAcademicStore } from "@/store/useAcademicStore";

export { useAcademicOptions };

const DEFAULT_LABELS = {
    university: "University",
    organization: "College Wing",
    course: "Course",
    term: "Course Term",
};

const DEFAULT_FORM_PLACEHOLDERS = {
    university: "Select university",
    organization: "Select Organization",
    course: "Select Course",
    term: "Select Term",
};

const DEFAULT_FILTER_PLACEHOLDERS = {
    university: "All Universities",
    organization: "All Wings",
    course: "All Courses",
    term: "All Terms",
};

/**
 * Reusable Academic Scope Selector for:
 * Organization -> Course -> Course Term
 *
 * Supports:
 * - Full 3-tier cascade or partial fields: ['organization'], ['organization', 'course']
 * - Form mode (required, validation errors, drawers)
 * - Filter mode (isFilter=true, All option, compact, DataTable filters)
 */
export default function AcademicScopeSelect({
    fields = ["organization", "course", "term"],
    values = {},
    onChange = () => {},
    isFilter = false,
    required = false,
    errors = {},
    labels = true,
    labelClass = "",
    placeholders = {},
    disabled = false,
    gridClassName = "",
    className = "",
}) {
    const uniId = values.university_id || "";
    const orgId = values.organization_id || "";
    const courseId = values.course_id || "";
    const termId = values.course_term_id || "";

    const { universities } = useAcademicStore();

    const {
        orgOptions,
        courseOptions,
        termOptions,
        loadingOrgs,
        loadingCourses,
        loadingTerms,
        fetchTermOptions,
    } = useAcademicOptions({
        university_id: uniId,
        organization_id: orgId,
        course_id: courseId,
        autoFetch: true,
    });

    const showUniversity = fields.includes("university");
    const showOrg = fields.includes("organization");
    const showCourse = fields.includes("course");
    const showTerm = fields.includes("term");

    // Dynamic grid columns based on number of visible fields
    const visibleCount = [showUniversity, showOrg, showCourse, showTerm].filter(Boolean).length;
    const defaultGridClass =
        visibleCount === 1
            ? "grid grid-cols-1 gap-3"
            : visibleCount === 2
            ? "grid grid-cols-1 sm:grid-cols-2 gap-3"
            : visibleCount === 3
            ? "grid grid-cols-1 sm:grid-cols-3 gap-3"
            : "grid grid-cols-1 sm:grid-cols-2 gap-3";

    const containerClass = gridClassName || defaultGridClass;

    // Helper for required check
    const isRequired = (field) => {
        if (isFilter) return false;
        if (typeof required === "boolean") return required;
        if (typeof required === "object" && required !== null) {
            return Boolean(required[field]);
        }
        return false;
    };

    // Helper for disabled check
    const isDisabled = (field) => {
        if (typeof disabled === "boolean" && disabled) return true;
        if (typeof disabled === "object" && disabled[field]) return true;

        if (field === "course" && showOrg && !orgId && !isFilter) return true;
        if (field === "term" && !courseId && !isFilter) return true;
        return false;
    };

    // Helper for label
    const getLabel = (field) => {
        if (labels === false) return "";
        if (typeof labels === "object" && labels[field] !== undefined) {
            return labels[field];
        }
        return DEFAULT_LABELS[field] || "";
    };

    // Helper for placeholder
    const getPlaceholder = (field) => {
        if (placeholders[field]) return placeholders[field];

        if (isFilter) {
            return DEFAULT_FILTER_PLACEHOLDERS[field] || "All";
        }

        if (field === "term" && !courseId) {
            return "Select Course First";
        }
        return DEFAULT_FORM_PLACEHOLDERS[field] || "Select";
    };

    const finalLabelClass =
        labelClass ||
        (isFilter
            ? "text-xs font-medium text-muted-foreground"
            : "text-sm font-medium text-muted-foreground");

    const handleUniversityChange = (e) => {
        const newUniId = e.target.value;
        onChange(
            {
                ...values,
                university_id: newUniId,
                organization_id: "",
                course_id: "",
                course_term_id: "",
            },
            "university_id"
        );
    };

    // Event Handlers
    const handleOrgChange = (e) => {
        const newOrgId = e.target.value;
        onChange(
            {
                ...values,
                organization_id: newOrgId,
                course_id: "",
                course_term_id: "",
            },
            "organization_id"
        );
    };

    const handleCourseChange = (e) => {
        const newCourseId = e.target.value;
        fetchTermOptions(newCourseId, courseOptions);
        onChange(
            {
                ...values,
                course_id: newCourseId,
                course_term_id: "",
            },
            "course_id"
        );
    };

    const handleTermChange = (e) => {
        const newTermId = e.target.value;
        onChange(
            {
                ...values,
                course_term_id: newTermId,
            },
            "course_term_id"
        );
    };

    return (
        <div className={containerClass}>
            {showUniversity && (
                <div>
                    <Select
                        label={getLabel("university")}
                        id="scope_university_id"
                        required={isRequired("university")}
                        labelClass={finalLabelClass}
                        value={uniId}
                        onChange={handleUniversityChange}
                        placeholder={getPlaceholder("university")}
                        options={{ data: universities, label: "name", value: "id" }}
                        isAllOption={isFilter}
                        disabled={isDisabled("university")}
                        error={errors.university_id}
                        className={className}
                    />
                </div>
            )}

            {showOrg && (
                <div>
                    <Select
                        label={getLabel("organization")}
                        id="scope_organization_id"
                        required={isRequired("organization")}
                        labelClass={finalLabelClass}
                        value={orgId}
                        onChange={handleOrgChange}
                        placeholder={getPlaceholder("organization")}
                        options={{ data: orgOptions, label: "name", value: "id" }}
                        isAllOption={isFilter}
                        disabled={isDisabled("organization") || loadingOrgs}
                        error={errors.organization_id}
                        className={className}
                    />
                </div>
            )}

            {showCourse && (
                <div>
                    <Select
                        label={getLabel("course")}
                        id="scope_course_id"
                        required={isRequired("course")}
                        labelClass={finalLabelClass}
                        value={courseId}
                        onChange={handleCourseChange}
                        placeholder={getPlaceholder("course")}
                        options={{ data: courseOptions, label: "name", value: "id" }}
                        isAllOption={isFilter}
                        disabled={isDisabled("course") || loadingCourses}
                        error={errors.course_id}
                        className={className}
                    />
                </div>
            )}

            {showTerm && (
                <div>
                    <Select
                        label={getLabel("term")}
                        id="scope_course_term_id"
                        required={isRequired("term")}
                        labelClass={finalLabelClass}
                        value={termId}
                        onChange={handleTermChange}
                        placeholder={getPlaceholder("term")}
                        options={{ data: termOptions, label: "label", value: "id" }}
                        isAllOption={isFilter}
                        disabled={isDisabled("term") || loadingTerms}
                        error={errors.course_term_id}
                        className={className}
                    />
                </div>
            )}
        </div>
    );
}
