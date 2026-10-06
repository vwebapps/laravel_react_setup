
export const slugify = (text) => {
    if (!text) return "";
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export const capitalizeFirst = (text) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1);
};

export const sanitizeInput = (value) => {
    // remove script tags and special chars
    return value
        .replace(/<[^>]*>?/gm, '')   // remove HTML tags
        .replace(/[^\w\s@._-]/gi, '') // allow only safe chars
        .slice(0, 100); // limit length
};

export const getClassSections = (classes, selectedClassId) => {
    if (classes.length > 0) {
        let selectedClass = classes.find(item => item.id == selectedClassId);

        if (selectedClass) {
            let sections = selectedClass.sections;
            return sections;
        }
        else {
            return [];
        }
    }
}

const HelperMethods = {
    slugify,
    capitalizeFirst,
    sanitizeInput,
    getClassSections
}

export default HelperMethods;