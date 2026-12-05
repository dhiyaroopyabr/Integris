import { getAllReports, getReport, deleteReport, clearReports } from '../core/db.js';
import { downloadCSV, downloadJSON } from '../core/downloads.js';
import { escapeHTML } from '../core/file-utils.js';
import { dateLabel, notify, statusPill } from '../app.js';
const $ = selector => document.querySelector(selector);
const host = $('#report-list');
let reports = [];
function renderDetail(report) {
  const existing = $('#report-detail'); if (existing) existing.remove();
  if (!report) return;
  const section = document.createElement('section'); section.id = 'report-detail'; section.className = 'mt-5 border-t border-light-outline-variant pt-5';
  section.innerHTML = `<div class="flex flex-wrap justify-between gap-3"><div><h3 class="font-headline text-headline-md">${escapeHTML(report.snapshotName)}</h3><p class="text-xs text-light-on-surface-variant">${dateLabel(report.verifiedAt)}</p></div><div class="flex gap-2"><button id="report-csv" class="text-sm underline text-light-primary">Export CSV</button><button id="report-json" class="text-sm underline text-light-primary">Export JSON</button></div></div><div class="overflow-x-auto mt-4"><table class="w-full text-left text-sm"><thead><tr class="border-b"><th class="p-2">Path</th><th class="p-2">Status</th><th class="p-2">Baseline hash</th><th class="p-2">Current hash</th></tr></thead><tbody>${report.results.map(row => `<tr class="border-b"><td class="p-2 break-all">${escapeHTML(row.path)}</td><td class="p-2">${statusPill(row.status)}</td><td class="p-2 font-mono text-xs break-all">${row.originalHash || '—'}</td><td class="p-2 font-mono text-xs break-all">${row.currentHash || '—'}</td></tr>`).join('')}</tbody></table></div>`;
  host.after(section);
  $('#report-csv').onclick = () => downloadCSV(report.results, `integris-${report.id}.csv`);
  $('#report-json').onclick = () => downloadJSON(report, `integris-${report.id}.json`);
}
async function render() {
  reports = await getAllReports(); host.replaceChildren();
  if (!reports.length) { host.innerHTML = '<p class="py-4 text-sm text-light-on-surface-variant">No verification reports yet. Run a verification to create your first report.</p>'; renderDetail(null); return; }
  reports.forEach(report => {
    const row = document.createElement('div'); row.className = 'py-4 flex flex-wrap items-center justify-between gap-3';
    const c = report.counts || {};
    row.innerHTML = `<div><p class="font-medium">${escapeHTML(report.snapshotName || 'Unnamed snapshot')}</p><p class="text-xs text-light-on-surface-variant">${dateLabel(report.verifiedAt)} · ${report.resultCount ?? report.results.length} paths · ${c.modified || 0} modified · ${c.missing || 0} missing · ${c.new || 0} new</p></div><div class="flex gap-3"><button class="view text-sm underline text-light-primary">View</button><button class="remove text-sm underline text-light-error">Delete</button></div>`;
    row.querySelector('.view').onclick = () => renderDetail(report);
    row.querySelector('.remove').onclick = async () => { if (confirm('Delete this verification report?')) { await deleteReport(report.id); await render(); notify('Report deleted.'); } };
    host.append(row);
  });
  renderDetail(reports[0]);
}
$('#clear-reports').addEventListener('click', async () => { if (reports.length && confirm('Delete all saved verification history? This cannot be undone.')) { await clearReports(); await render(); notify('Verification history cleared.'); } });
await render();
