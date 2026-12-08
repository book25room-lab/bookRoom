export type CatalogSort =
  | "new"
  | "bestsellers"
  | "sale"
  | "price-asc"
  | "price-desc";

export type CatalogFiltersState = {
  search: string;
  selectedGenre: string;
  priceTo: number;
  sort: CatalogSort;
};
