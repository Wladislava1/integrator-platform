import type { Gender } from "./types";

const MALE_ENDING_A = new Set([
  "никита",
  "илья",
  "кузьма",
  "лука",
  "фома",
  "савва",
  "данила",
  "гаврила",
]);

const AMBIGUOUS = new Set(["саша", "женя", "валя", "шура"]);

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/ё/g, "е");
}

export function detectGender(firstName: string, middleName: string): Gender {
  const middle = normalize(middleName);
  if (middle) {
    if (/(овна|евна|ична|инична)$/.test(middle) || middle.endsWith("кызы")) return "female";
    if (/(ович|евич|ич)$/.test(middle) || middle.endsWith("оглы")) return "male";
  }

  const first = normalize(firstName);
  if (!first || AMBIGUOUS.has(first)) return "";
  if (MALE_ENDING_A.has(first)) return "male";
  if (first.endsWith("а") || first.endsWith("я")) return "female";
  return "male";
}
