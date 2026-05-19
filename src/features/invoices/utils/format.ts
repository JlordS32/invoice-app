export const fmtMoney = (n: number) =>
  "$" +
  Number(n).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const fmtMoneyShort = (n: number) => {
  const v = Number(n);
  if (v >= 1000)
    return "$" + (v / 1000).toLocaleString("en-AU", { maximumFractionDigits: 1 }) + "k";
  return "$" + v.toLocaleString("en-AU", { maximumFractionDigits: 0 });
};

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const fmtDateShort = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

export const daysUntil = (iso: string) => {
  const target = new Date(iso).getTime();
  const now = Date.now();
  return Math.round((target - now) / 86400000);
};

export const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
