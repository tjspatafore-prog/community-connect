// Shared formatting and impact helpers for CompassionConnect

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatCurrencyCents(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

export function calcProgress(raised, goal) {
  if (!goal) return 0;
  return Math.min(100, Math.round((raised / goal) * 100));
}

// Stripe-style processing fee estimate: 2.9% + $0.30
export function calcFee(amount) {
  return Math.round((amount * 0.029 + 0.3) * 100) / 100;
};

export function totalWithFee(amount, coverFee) {
  if (!coverFee) return amount;
  return Math.round((amount + calcFee(amount)) * 100) / 100;
}

export function daysLeft(deadlineStr) {
  if (!deadlineStr) return null;
  const diff = new Date(deadlineStr).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}