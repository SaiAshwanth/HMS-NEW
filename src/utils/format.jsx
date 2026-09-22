/**
 * Utility formatting functions for Aurelia Nova frontend
 */
export function formatExperienceYears(years) {
    return `${years}+ Years Experience`;
}
export function formatPrice(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
}
export function formatTimeSlot(time) {
    return time;
}
export function truncateText(text, maxLength) {
    if (text.length <= maxLength)
        return text;
    return `${text.slice(0, maxLength)}...`;
}
