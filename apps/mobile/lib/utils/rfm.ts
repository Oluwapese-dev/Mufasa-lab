
export type RFMSegment = 
  | 'Champions'
  | 'Loyal Customers'
  | 'Needs Attention'
  | 'At Risk'
  | 'Hibernating'
  | 'New Customers'
  | 'Unsegmented';

export function calculateRFMSegment(
  lastOrderDate: string | null | undefined, 
  totalOrders: number | null | undefined, 
  ltv: number | null | undefined
): { segment: RFMSegment, color: string, icon: string } {
  
  if (!lastOrderDate || totalOrders === undefined || totalOrders === null || totalOrders === 0) {
    return { segment: 'Unsegmented', color: '#94a3b8', icon: '?' };
  }

  const daysSinceLastOrder = Math.floor((new Date().getTime() - new Date(lastOrderDate).getTime()) / (1000 * 3600 * 24));
  const f = totalOrders;
  const m = ltv || 0;

  // Simple RFM rules
  if (daysSinceLastOrder <= 30 && f >= 3 && m >= 500) {
    return { segment: 'Champions', color: '#8b5cf6', icon: '??' }; // Purple
  }
  
  if (daysSinceLastOrder <= 60 && f >= 2) {
    return { segment: 'Loyal Customers', color: '#10b981', icon: '??' }; // Green
  }
  
  if (daysSinceLastOrder > 60 && daysSinceLastOrder <= 90 && f >= 2) {
    return { segment: 'Needs Attention', color: '#f59e0b', icon: '??' }; // Yellow
  }

  if (daysSinceLastOrder > 90 && f >= 2) {
    return { segment: 'At Risk', color: '#f97316', icon: '??' }; // Orange
  }

  if (daysSinceLastOrder > 90 && f === 1) {
    return { segment: 'Hibernating', color: '#64748b', icon: '??' }; // Slate
  }

  if (daysSinceLastOrder <= 30 && f === 1) {
    return { segment: 'New Customers', color: '#3b82f6', icon: '??' }; // Blue
  }

  return { segment: 'Unsegmented', color: '#94a3b8', icon: '?' };
}

