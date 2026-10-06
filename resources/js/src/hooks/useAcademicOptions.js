import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { apiGet } from "@/services/getApi";
import {
    useAcademicStore,
    getCoursesByOrg,
    getTermsByCourse,
    getOrgsByUniversity,
} from "@/store/useAcademicStore";

/**
 * Cascading academic options — reads from useAcademicStore (shared cache).
 * Organization -> Course -> Course Term
 */
export function useAcademicOptions({
    university_id = "",
    organization_id = "",
    course_id = "",
    autoFetch = true,
} = {}) {
    const { organizations, courses, isLoading, fetchAcademicData } = useAcademicStore();
    const [termOptions, setTermOptions] = useState([]);
    const [loadingTerms, setLoadingTerms] = useState(false);
    const termsCache = useRef({});

    const orgOptions = useMemo(
        () => getOrgsByUniversity(organizations, university_id),
        [organizations, university_id]
    );
    const courseOptions = useMemo(
        () => getCoursesByOrg(courses, organization_id),
        [courses, organization_id]
    );

    useEffect(() => {
        if (autoFetch) {
            fetchAcademicData();
        }
    }, [autoFetch, fetchAcademicData]);

    const fetchOrgOptions = useCallback(async (force = false) => {
        await fetchAcademicData(force);
        return useAcademicStore.getState().organizations;
    }, [fetchAcademicData]);

    const fetchCourseOptions = useCallback(async (orgId = "") => {
        await fetchAcademicData();
        return getCoursesByOrg(useAcademicStore.getState().courses, orgId);
    }, [fetchAcademicData]);

    const fetchTermOptions = useCallback(async (courseId = "", currentCourseList = null) => {
        if (!courseId) {
            setTermOptions([]);
            return [];
        }

        if (termsCache.current[courseId]) {
            setTermOptions(termsCache.current[courseId]);
            return termsCache.current[courseId];
        }

        const listToCheck = currentCourseList || useAcademicStore.getState().courses;
        const embeddedTerms = getTermsByCourse(listToCheck, courseId);
        if (embeddedTerms.length > 0) {
            termsCache.current[courseId] = embeddedTerms;
            setTermOptions(embeddedTerms);
            return embeddedTerms;
        }

        setLoadingTerms(true);
        try {
            const data = await apiGet(`get-course-terms?course_id=${courseId}`, { showError: false });
            const terms = data || [];
            termsCache.current[courseId] = terms;
            setTermOptions(terms);
            return terms;
        } finally {
            setLoadingTerms(false);
        }
    }, []);

    useEffect(() => {
        if (!course_id) {
            setTermOptions([]);
            return;
        }

        const embeddedTerms = getTermsByCourse(courses, course_id);
        if (embeddedTerms.length > 0) {
            setTermOptions(embeddedTerms);
            return;
        }

        fetchTermOptions(course_id, courses);
    }, [course_id, courses, fetchTermOptions]);

    return {
        orgOptions,
        courseOptions,
        termOptions,
        loadingOrgs: isLoading,
        loadingCourses: isLoading,
        loadingTerms,
        fetchOrgOptions,
        fetchCourseOptions,
        fetchTermOptions,
        setCourseOptions: () => {},
        setTermOptions,
    };
}
