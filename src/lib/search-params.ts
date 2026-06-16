import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsFloat,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs";

export const gelSearchParams = {
  brand: parseAsArrayOf(parseAsString).withDefault([]),
  flavour: parseAsArrayOf(parseAsString).withDefault([]),
  country: parseAsArrayOf(parseAsString).withDefault([]),
  caffeinated: parseAsBoolean,
  hydrogel: parseAsBoolean,
  minPrice: parseAsFloat,
  maxPrice: parseAsFloat,
  search: parseAsString.withDefault(""),
  sort: parseAsStringLiteral([
    "priceAsc",
    "priceDesc",
    "brandAsc",
    "brandDesc",
  ] as const).withDefault("brandAsc"),
  page: parseAsInteger.withDefault(1),
};
