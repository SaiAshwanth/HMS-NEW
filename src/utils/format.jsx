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

export function formatRoleLabel(role) {
  if (!role) return 'Authorized User';
  const clean = String(role).toLowerCase().replace(/[-_]/g, ' ').trim();
  switch (clean) {
    case 'super admin':
    case 'superadmin':
      return 'Super Admin';
    case 'admin':
      return 'Hospital Admin';
    case 'doctor':
      return 'Doctor';
    case 'pharmacist':
      return 'Pharmacist';
    case 'patient':
      return 'Patient';
    case 'staff':
      return 'Nursing Staff';
    default:
      return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
}

// Backend login responses use inconsistent casing per role (Username/Email for admin & superadmin,
// lowercase for others) — check both so the display layer doesn't silently fall back to "User".
const pickField = (user, keys) => {
  for (const key of keys) {
    const value = user?.[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
};

export function getUserEmail(user) {
  return pickField(user, ['email', 'Email']);
}

export function getUserDisplayName(user) {
  if (!user) return 'User';
  const name = pickField(user, ['name', 'Name', 'fullName', 'FullName', 'username', 'Username']);
  if (name) return name;
  const email = getUserEmail(user);
  return email ? email.split('@')[0] : 'User';
}

export function getUserInitials(name) {
  if (!name || typeof name !== 'string') return 'LH';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}
