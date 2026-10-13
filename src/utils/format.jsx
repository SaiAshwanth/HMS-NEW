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

export function getUserDisplayName(user) {
    if (!user) return 'Pharmacist';
    if (typeof user === 'string') return user;
    if (user.name) return user.name;
    if (user.firstName || user.lastName) {
        return `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }
    if (user.username || user.Username) return user.username || user.Username;
    if (user.email || user.Email) return user.email || user.Email;
    return 'Pharmacist';
}

export function getUserEmail(user) {
    if (!user) return '';
    if (typeof user === 'string') return user.includes('@') ? user : '';
    return user.email || user.Email || '';
}

export function getUserInitials(name) {
    if (!name || typeof name !== 'string') return 'P';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
}
