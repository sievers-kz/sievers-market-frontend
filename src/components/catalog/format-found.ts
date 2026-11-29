const plural = new Intl.PluralRules("ru-RU");

const FORMS: Record<string, string> = {
  one: "объявление",
  few: "объявления",
  many: "объявлений",
  other: "объявления",
};

/** «1 объявление», «3 объявления», «12 объявлений». */
export function formatListingCount(total: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(total)} ${FORMS[plural.select(total)]}`;
}

/** «Найдено 1 объявление», «Найдено 3 объявления», «Найдено 12 объявлений». */
export function formatFound(total: number): string {
  return `Найдено ${formatListingCount(total)}`;
}
