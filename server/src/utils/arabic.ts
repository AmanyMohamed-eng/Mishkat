const marks = /[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g;
const unify = (s: string) => s.replace(marks, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي");
export const normalizeArabic = (s: string) => unify(s.replace(/\u0670/g, ""));
export const searchableArabic = (s: string) =>
  `${normalizeArabic(s)} | ${unify(s.replace(/\u0670/g, "ا"))}`;
export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
