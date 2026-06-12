import "server-only";

import { formatPriceAmount } from "@/lib/prices";
import { fetchPricesPageData } from "@/lib/prices-server";
import type { PriceListItem } from "@/lib/prices";

export type ServiceLandingDiagnostic = {
  label: string;
  price: string;
  time: string;
};

export type ServiceLandingPrices = {
  priceFrom: string;
  diagnostics: ServiceLandingDiagnostic[];
};

type LandingPriceConfig = {
  categorySlugs: string[];
  preferredTitles: string[];
  /** Для «Анализы» — дополнительный поиск по ключевым словам во всём прайсе */
  keywordPattern?: RegExp;
};

/** Лендинг услуги → категории и приоритетные позиции прайса (до 4 шт.) */
const SERVICE_LANDING_PRICE_CONFIG: Record<string, LandingPriceConfig> = {
  nevrologiya: {
    categorySlugs: [
      "priem-konsultaciya",
      "manipulyacii",
      "funkcionalnaya-diagnostika",
      "ultrazvukovaya-diagnostika",
    ],
    preferredTitles: [
      "Консультация врача-специалиста",
      "Электромиография с исследованием моторных волокон 1 нерва",
      "УЗИ БЦА",
      "Внутрисуставная блокада",
    ],
  },
  "uzi-diagnostika": {
    categorySlugs: ["ultrazvukovaya-diagnostika"],
    preferredTitles: [
      "УЗИ БЦА",
      "УЗИ органов брюшной полости",
      "УЗИ щитовидной железы с лимфатическими поверхностными узлами",
      "УЗИ вен нижних конечностей",
    ],
  },
  "elektronejromiografiya-enmg": {
    categorySlugs: ["funkcionalnaya-diagnostika"],
    preferredTitles: [
      "Электромиография с исследованием моторных волокон 1 нерва",
      "Электромиография с исследованием сенсорных волокон 1 нерва",
      "Электромиография игольчатая 1 мышца",
      "Вызванный потенциал одной модальности",
    ],
  },
  analizy: {
    categorySlugs: ["priem-konsultaciya"],
    preferredTitles: ["Консультация врача-специалиста"],
    keywordPattern: /анализ|кров|биохим|гормон|витамин|лаборатор/i,
  },
};

function findBestMatch(
  pool: PriceListItem[],
  preferred: string,
): PriceListItem | undefined {
  const norm = preferred.toLowerCase().trim();
  const exact = pool.find((i) => i.name.toLowerCase().trim() === norm);
  if (exact) return exact;

  const contains = pool.find((i) => i.name.toLowerCase().includes(norm));
  if (contains) return contains;

  const reverse = pool.find((i) => norm.includes(i.name.toLowerCase().trim()));
  return reverse;
}

function pickLandingItems(
  pool: PriceListItem[],
  config: LandingPriceConfig,
  limit = 4,
): PriceListItem[] {
  const selected: PriceListItem[] = [];
  const usedIds = new Set<string>();

  for (const title of config.preferredTitles) {
    if (selected.length >= limit) break;
    const match = findBestMatch(pool, title);
    if (match && !usedIds.has(match.id)) {
      selected.push(match);
      usedIds.add(match.id);
    }
  }

  for (const item of pool) {
    if (selected.length >= limit) break;
    if (!usedIds.has(item.id)) {
      selected.push(item);
      usedIds.add(item.id);
    }
  }

  return selected;
}

export async function fetchServiceLandingPrices(
  slug: string,
): Promise<ServiceLandingPrices | null> {
  const config = SERVICE_LANDING_PRICE_CONFIG[slug];
  if (!config) return null;

  const { items } = await fetchPricesPageData();

  let pool = items.filter((i) =>
    config.categorySlugs.includes(i.categorySlug),
  );

  if (config.keywordPattern) {
    const keywordHits = items.filter((i) => config.keywordPattern!.test(i.name));
    const seen = new Set(pool.map((i) => i.id));
    for (const item of keywordHits) {
      if (!seen.has(item.id)) {
        pool.push(item);
        seen.add(item.id);
      }
    }
  }

  if (pool.length === 0) return null;

  const selected = pickLandingItems(pool, config);
  if (selected.length === 0) return null;

  const minPrice = Math.min(...selected.map((s) => s.price));
  const currency = selected[0].currency;

  return {
    priceFrom: `от ${formatPriceAmount(minPrice, currency)}`,
    diagnostics: selected.map((s) => ({
      label: s.name,
      price: formatPriceAmount(s.price, s.currency),
      time: "",
    })),
  };
}
