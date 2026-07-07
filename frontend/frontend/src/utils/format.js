/** Chuẩn hóa ngày cho input type="date" (YYYY-MM-DD) */
export function normalizeDateForInput(value) {
  if (!value || !String(value).trim()) return '';
  const s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Chuẩn hóa datetime cho input type="datetime-local" */
export function normalizeDatetimeForInput(value) {
  if (!value || !String(value).trim()) return '';
  const s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return s.slice(0, 16);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function scrollToElement(el, behavior = 'smooth') {
  if (!el) return;
  el.scrollIntoView({ behavior, block: 'start' });
}
