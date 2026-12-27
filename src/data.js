/* Sample portfolio. Amounts are in lakh rupees; pts = [GST, bureau, filings, legal]. */
export const SOURCES = [['GST signals', 30], ['Credit bureau', 25], ['Financial filings', 25], ['Legal records', 20]];
export const CHECKS = ['GST registration active', 'PAN matches GST', 'Drug licence on file', 'Bank account verified', 'Directors verified'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const y = true, n = false;
export const BUSINESSES = [
  { id: 'varnika', name: 'Varnika Medicos', kind: 'Stockist, Jaipur', pts: [12, 8, 9, 9], due: 42.6, limit: 40, late: 47, sug: 15, terms: 0, trend: [66, 65, 65, 62, 61, 58, 57, 53, 49, 46, 41, 38], checks: [y, y, y, y, y], signal: '2 late GST returns', lic: 'Mar 2027', gst: 'Late', cases: 2, why: 'Payments have slipped from 12 to 47 days late since July, and a supplier has filed a recovery case. Collect before the next dispatch.' },
  { id: 'kelvora', name: 'Kelvora Lifesciences', kind: 'API vendor, Ahmedabad', pts: [17, 13, 12, 6], due: 88, limit: 90, late: 21, sug: 45, terms: 15, trend: [63, 64, 62, 61, 61, 60, 58, 57, 55, 52, 50, 48], checks: [y, y, y, n, y], signal: 'Insolvency petition', lic: 'Jan 2027', gst: 'On time', cases: 3, why: 'An operational creditor has filed an insolvency petition. You have ₹88 L in advances with this vendor, so line up a second source.' },
  { id: 'nirvela', name: 'Nirvela Drug House', kind: 'Distributor, Lucknow', pts: [19, 14, 15, 14], due: 31.2, limit: 50, late: 18, sug: 35, terms: 21, trend: [70, 71, 70, 69, 69, 68, 67, 66, 66, 64, 63, 62], checks: [y, y, y, y, y], signal: 'Turnover down 14%', lic: 'Aug 2028', gst: 'On time', cases: 1, why: 'Sales reported in GST returns are down 14% over two quarters. Payments still arrive, but later each month.' },
  { id: 'sundhara', name: 'Sundhara Surgicals', kind: 'Stockist, Kochi', pts: [22, 15, 14, 16], due: 12.4, limit: 20, late: 9, sug: 18, terms: 21, trend: [64, 64, 65, 65, 66, 65, 66, 66, 67, 66, 67, 67], checks: [y, y, y, n, n], signal: 'Director changed', lic: 'Nov 2027', gst: 'On time', cases: 0, why: 'Steady payer, but a director changed this month and two onboarding checks are open. Finish them before raising the limit.' },
  { id: 'tamrasi', name: 'Tamrasi Chemicals', kind: 'Excipient vendor, Vadodara', pts: [23, 18, 17, 15], due: 26.5, limit: 40, late: 4, sug: 40, terms: 30, trend: [70, 70, 71, 71, 72, 71, 72, 72, 73, 72, 73, 73], checks: [y, y, y, y, y], signal: 'Annual filing received', lic: 'Jun 2028', gst: 'On time', cases: 1, why: 'Margins held up in the latest filing and debt is falling. One old tax dispute is still open and is small.' },
  { id: 'ashtaven', name: 'Ashtaven Agencies', kind: 'Distributor, Chennai', pts: [25, 19, 18, 17], due: 54.3, limit: 75, late: 3, sug: 80, terms: 30, trend: [74, 74, 75, 75, 76, 76, 77, 77, 78, 78, 79, 79], checks: [y, y, y, y, y], signal: 'Bureau score up', lic: 'Feb 2029', gst: 'On time', cases: 0, why: 'Turnover is growing and every payment this year came within a week of its due date. There is room for a slightly higher limit.' },
  { id: 'pelikar', name: 'Pelikar Logistics', kind: 'C&F agent, Indore', pts: [26, 20, 22, 19], due: 18.7, limit: 30, late: 0, sug: 35, terms: 30, trend: [83, 83, 84, 84, 85, 85, 86, 86, 86, 87, 87, 87], checks: [y, y, y, y, y], signal: 'No change', lic: 'Jul 2028', gst: 'On time', cases: 0, why: 'Clean legal record, steady filings and nothing overdue. No action needed beyond regular monitoring.' },
  { id: 'orvani', name: 'Orvani Healthcare', kind: 'Distributor, Pune', pts: [27, 22, 21, 18], due: 61.8, limit: 100, late: 0, sug: 120, terms: 45, trend: [82, 83, 83, 84, 85, 85, 86, 86, 87, 87, 88, 88], checks: [y, y, y, y, y], signal: 'No change', lic: 'Oct 2028', gst: 'On time', cases: 0, why: 'The strongest account in this portfolio. Low debt, on-time returns and no overdue invoices.' },
].map(b => ({ ...b, held: false, score: b.pts.reduce((a, c) => a + c, 0), change: b.trend[11] - b.trend[8] }));

export const DUE = [
  ['This week', [['varnika', 'Collect overdue balance', 'Today'], ['sundhara', 'Verify new director', '30 Dec']]],
  ['January', [['nirvela', 'Review credit limit', '8 Jan'], ['kelvora', 'Drug licence ends', '31 Jan']]],
];
export const ACTIVITY = [
  ['ashtaven', 'Bureau score went up', 'Yesterday'],
  ['varnika', 'GST returns filed late', '25 Dec'],
  ['kelvora', 'Insolvency petition filed', '22 Dec'],
];

export const band = s => (s < 50 ? 'risk' : s < 70 ? 'watch' : 'good');
export const BAND = { risk: 'At risk', watch: 'Watch', good: 'Healthy' };
export const lakh = v => `₹${Number.isInteger(+v.toFixed(1)) ? +v.toFixed(1) : v.toFixed(1)} L`;
export const sum = (list, f) => list.reduce((a, b) => a + f(b), 0);
