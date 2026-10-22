// Aggregate series that aren't naturally derivable from the small demo
// dataset (e.g. trailing weekly/monthly rollups). Inventory-status counts and
// top-dispensed medicines ARE derived live from medicines.js — see
// utils/pharmacyHelpers.js — so they stay in sync with dispensing/stock
// actions instead of drifting from a second copy of the numbers.
export const weeklyActivity = [
  { day: 'Mon', received: 14, dispensed: 12 },
  { day: 'Tue', received: 19, dispensed: 17 },
  { day: 'Wed', received: 16, dispensed: 15 },
  { day: 'Thu', received: 22, dispensed: 18 },
  { day: 'Fri', received: 25, dispensed: 21 },
  { day: 'Sat', received: 12, dispensed: 11 },
  { day: 'Sun', received: 8, dispensed: 8 },
];

export const monthlySpend = [
  { month: 'Apr', amount: 182000 },
  { month: 'May', amount: 164500 },
  { month: 'Jun', amount: 210300 },
  { month: 'Jul', amount: 196800 },
  { month: 'Aug', amount: 224100 },
  { month: 'Sep', amount: 178900 },
];

export const expiryLosses = [
  { month: 'Apr', amount: 3200 },
  { month: 'May', amount: 1800 },
  { month: 'Jun', amount: 4100 },
  { month: 'Jul', amount: 2600 },
  { month: 'Aug', amount: 1200 },
  { month: 'Sep', amount: 2000 },
];
