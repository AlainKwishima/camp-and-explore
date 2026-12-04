export function toLocalDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysToDateInputValue(value: string, days: number) {
  const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const [year, month, day] = parts ? parts.slice(1).map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()];
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return toLocalDateInputValue(date);
}

export function formatDateInputLabel(value: string, options?: Intl.DateTimeFormatOptions) {
  const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parts) return "Select a date";
  const [, year, month, day] = parts;
  return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("en-GB", options || {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
