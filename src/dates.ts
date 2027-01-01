export function dateLabel(s: string) {
  if (!s) return "—";
  const [year, month, date] = s.split("-");
  return (
    Number(date) +
    " " +
    "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[+month - 1] +
    " " +
    year
  );
}
export function timeLabel(s: string) {
  const [h, m] = s.split(":");
  return (
    String(+h % 12 || 12).padStart(2, "0") +
    ":" +
    m +
    (+h >= 12 ? " PM" : " AM")
  );
}
export const stamp = (date: string, time: string) =>
  dateLabel(date) + ", " + timeLabel(time);
