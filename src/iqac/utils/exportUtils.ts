export function exportToCSV<T extends Record<string, unknown>>(
  rows: T[],
  filename: string
): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getStatusColorClass(status: string): string {
  switch (status) {
    case 'Completed':
    case 'Approved':
    case 'Accredited':
    case 'Verified':
    case 'Attained':
    case 'Published':
    case 'Granted':
    case 'Sanctioned':
    case 'Institutionalized':
    case 'Minutes Published':
    case 'Closed':
    case 'Active':
    case 'Compliant':
      return 'text-emerald-700 dark:text-emerald-400 font-medium';
    case 'In Progress':
    case 'Pending Review':
    case 'Pending':
    case 'SAR Submitted':
    case 'Under Evaluation':
    case 'Submitted':
    case 'Scheduled':
    case 'Upcoming':
    case 'Ongoing':
    case 'Draft MoM':
    case 'Scaling':
    case 'Under Review':
    case 'Action Planned':
    case 'Drafting':
    case 'Preparation':
      return 'text-blue-700 dark:text-blue-400 font-medium';
    case 'Clarification Raised':
    case 'Revision Needed':
    case 'Revision Requested':
    case 'Gap Identified':
    case 'Under Documentation':
      return 'text-amber-700 dark:text-amber-400 font-medium';
    case 'Overdue':
    case 'Action Required':
      return 'text-rose-700 dark:text-rose-400 font-medium';
    default:
      return 'text-slate-600 dark:text-slate-400 font-medium';
  }
}
