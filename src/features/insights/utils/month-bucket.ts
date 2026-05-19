export interface MonthBucket {
  key: string;
  label: string;
  paid: number;
  outstanding: number;
}

export const buildEmptyMonths = (count: number, reference: Date = new Date()): MonthBucket[] => {
  const months: MonthBucket[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(reference.getFullYear(), reference.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("en-US", { month: "short" }),
      paid: 0,
      outstanding: 0,
    });
  }
  return months;
};

export const monthKeyOf = (iso: string) => iso.slice(0, 7);
