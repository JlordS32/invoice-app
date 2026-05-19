export const currentQuarterLabel = (now: Date = new Date()) => {
  const q = Math.floor(now.getMonth() / 3) + 1;
  return `Q${q} ${now.getFullYear()}`;
};
