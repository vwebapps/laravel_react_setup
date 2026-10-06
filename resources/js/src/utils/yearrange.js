const currentYear = new Date().getFullYear();
function generateYearRange(start, end) {
    const tempYears = [];
    for (let i = start; i>=end; i--) {
        tempYears.push(i);
    }
    return tempYears;
}

export const years = generateYearRange(currentYear, currentYear - 20);

/** First calendar year of session (April rollover — matches Helper::currentAcademicYear). */
export function getCurrentAcademicYearStart() {
    const now = new Date();
    let startYear = now.getFullYear();
    if (now.getMonth() < 3) {
        startYear -= 1;
    }
    return startYear;
}

export function formatAcademicYear(startYear) {
    return `${startYear}-${startYear + 1}`;
}

export function getDefaultAcademicYear() {
    return formatAcademicYear(getCurrentAcademicYearStart());
}

/** Options from firstStartYear (e.g. 2025) through current session; newest first. */
export function getAcademicYearOptions(firstStartYear = 2025) {
    const currentStart = getCurrentAcademicYearStart();
    const options = [];
    for (let y = firstStartYear; y <= currentStart; y++) {
        const value = formatAcademicYear(y);
        options.push({ label: value, value });
    }
    return options.reverse();
}