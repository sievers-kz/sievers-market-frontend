// Только сервер: вызывается из секции карты на главной.
import { getAllCities, searchListing } from "@/lib/api";

/** Кэш совпадает с `revalidate` главной. */
const MAP_COUNTS_REVALIDATE_SECONDS = 60;

export interface MapCityCount {
  cityId: string;
  count: number;
}

/**
 * Активных объявлений по городам: `facets.cities` поиска без фильтров, ключ это название
 * города из справочника (так он связан с точкой на карте). Ошибка — `null`, карта остаётся
 * декоративной.
 */
export async function loadMapCityCounts(): Promise<Map<string, MapCityCount> | null> {
  try {
    const [search, cities] = await Promise.all([
      searchListing(
        { page: 1, limit: 1, attributes: {}, attribute_ranges: {} },
        { revalidate: MAP_COUNTS_REVALIDATE_SECONDS },
      ),
      getAllCities(),
    ]);
    const counts = search.facets.cities;
    return new Map(
      cities.map((city) => [
        city.name,
        { cityId: city.id, count: Object.hasOwn(counts, city.id) ? counts[city.id] : 0 },
      ]),
    );
  } catch (error) {
    console.error("Главная: не удалось загрузить объявления по городам", error);
    return null;
  }
}
