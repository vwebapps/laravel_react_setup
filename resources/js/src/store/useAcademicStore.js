import { create } from 'zustand';
import axiosp from '@/services/axiosp';
import { getCache, setCache, clearCache } from '@/utils/cache';

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export const useAcademicStore = create((set, get) => ({
    universities: [],
    organizations: [],
    courses: [],
    isLoading: false,

    fetchAcademicData: async (force = false) => {
        const cachedUniversities = getCache('academic_universities');
        const cachedOrgs = getCache('academic_organizations');
        const cachedCourses = getCache('academic_courses');

        if (!force && cachedUniversities && cachedOrgs && cachedCourses) {
            set({
                universities: cachedUniversities,
                organizations: cachedOrgs,
                courses: cachedCourses,
                isLoading: false,
            });
            return;
        }

        set({ isLoading: true });
        try {
            const [uniRes, orgRes, courseRes] = await Promise.all([
                axiosp.get('get-university-options'),
                axiosp.get('get-organization-options'),
                axiosp.get('get-course-options'),
            ]);

            const universities = uniRes?.data?.data ?? [];
            const orgs = orgRes?.data?.data ?? [];
            const courses = courseRes?.data?.data ?? [];

            setCache('academic_universities', universities, CACHE_TTL);
            setCache('academic_organizations', orgs, CACHE_TTL);
            setCache('academic_courses', courses, CACHE_TTL);

            set({
                universities,
                organizations: orgs,
                courses,
                isLoading: false,
            });
        } catch (err) {
            console.error('Error loading academic data:', err);
            set({ isLoading: false });
        }
    },

    clearAcademicCache: () => {
        clearCache('academic_universities');
        clearCache('academic_organizations');
        clearCache('academic_courses');
    },

    /** Clear cache and fetch fresh options (after create/update/delete). */
    refreshAcademicData: async () => {
        get().clearAcademicCache();
        await get().fetchAcademicData(true);
    },
}));

/** College wings under a university (empty universityId = all wings). */
export const getOrgsByUniversity = (organizations = [], universityId = '') => {
    if (!universityId) {
        return organizations;
    }
    return organizations.filter(
        (org) => String(org.parent_id) === String(universityId)
    );
};

export const getCoursesByOrg = (courses = [], orgId = '') => {
    if (!orgId) return courses;
    return courses.filter((c) => String(c.organization_id) === String(orgId));
};

export const getTermsByCourse = (courses = [], courseId = '') => {
    if (!courseId) return [];
    const course = courses.find((c) => String(c.id) === String(courseId));
    return course?.terms || [];
};

/** Resolve university id from a college wing id (for edit forms). */
export const getUniversityIdForOrg = (organizations = [], organizationId = '') => {
    if (!organizationId) return '';
    const org = organizations.find((o) => String(o.id) === String(organizationId));
    return org?.parent_id ? String(org.parent_id) : '';
};
