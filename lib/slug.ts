const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

/** Транслитерация и slug для URL (кириллица → латиница). */
export function slugifyText(text: string): string {
  const lower = text.trim().toLowerCase();
  let result = "";
  for (const char of lower) {
    if (CYRILLIC_TO_LATIN[char] !== undefined) {
      result += CYRILLIC_TO_LATIN[char];
    } else if (/[a-z0-9]/.test(char)) {
      result += char;
    } else if (/\s|[-_]/.test(char)) {
      result += "-";
    }
  }
  return result.replace(/-+/g, "-").replace(/^-|-$/g, "");
}
