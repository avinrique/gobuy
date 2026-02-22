export function formatNPR(amount: number): string {
  const formatted = amount.toLocaleString('en-IN');
  return `Rs. ${formatted}`;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateOrderNumber(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `SUB-${y}${m}${d}-${rand}`;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-500/15 text-yellow-400',
    processing: 'bg-blue-500/15 text-blue-400',
    completed: 'bg-green-500/15 text-green-400',
    cancelled: 'bg-red-500/15 text-red-400',
    refunded: 'bg-gray-500/15 text-gray-400',
    failed: 'bg-red-500/15 text-red-400',
    verified: 'bg-green-500/15 text-green-400',
    available: 'bg-green-500/15 text-green-400',
    assigned: 'bg-blue-500/15 text-blue-400',
    expired: 'bg-gray-500/15 text-gray-400',
  };
  return colors[status] || 'bg-gray-500/15 text-gray-400';
}
