import {
  Cog,
  Cpu,
  Droplets,
  Forklift,
  Shovel,
  SprayCan,
  Sprout,
  Tractor,
  Truck,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/**
 * Иконки категорий техники на главной (`docs/pages/catalog-index.md`, раздел 1). Ключ — название
 * категории из `getCategoryTree()` в нижнем регистре. У категорий в API нет `slug`, поэтому
 * сопоставление по названию: переименованная или новая категория получает `DEFAULT_CATEGORY_ICON`.
 */
const CATEGORY_ICONS: Readonly<Record<string, LucideIcon>> = {
  тракторы: Tractor,
  комбайны: Wheat,
  "почвообрабатывающая техника": Shovel,
  "посевная и посадочная техника": Sprout,
  "техника для защиты растений": SprayCan,
  "техника для полива и орошения": Droplets,
  автотранспорт: Truck,
  "погрузочная техника": Forklift,
  "инновационная техника": Cpu,
};

const DEFAULT_CATEGORY_ICON: LucideIcon = Cog;

/** Иконка категории по названию (без учёта регистра и пробелов по краям). */
export function getCategoryIcon(categoryName: string): LucideIcon {
  const key = categoryName.trim().toLowerCase();
  return Object.hasOwn(CATEGORY_ICONS, key) ? CATEGORY_ICONS[key] : DEFAULT_CATEGORY_ICON;
}
