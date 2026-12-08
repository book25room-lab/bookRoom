import type {
  BookCover,
  BookFormData,
  BookIllustrations,
  BookLanguage,
} from "./types";

export const GENRES = [
  "Фантастика",
  "Детектив",
  "Роман",
  "Хоррор",
  "Біографія",
  "Фентезі",
  "Психологія",
];

export const COVER_OPTIONS: {
  value: BookCover;
  label: string;
}[] = [
  {
    value: "hard",
    label: "Тверда",
  },
  {
    value: "soft",
    label: "М'яка",
  },
];

export const ILLUSTRATION_OPTIONS: {
  value: BookIllustrations;
  label: string;
}[] = [
  {
    value: "without",
    label: "Без ілюстрацій",
  },
  {
    value: "black-white",
    label: "Чорно-білі",
  },
  {
    value: "colored",
    label: "Кольорові",
  },
];

export const LANGUAGE_OPTIONS: {
  value: BookLanguage;
  label: string;
}[] = [
  {
    value: "ukrainian",
    label: "Українська",
  },
  {
    value: "english",
    label: "Англійська",
  },
  {
    value: "italian",
    label: "Італійська",
  },
  {
    value: "polish",
    label: "Польська",
  },
  {
    value: "german",
    label: "Німецька",
  },
];

export const DEFAULT_FORM: BookFormData = {
  title: "",
  author: "",
  description: "",
  genres: [],
  badges: [],
  cover: "hard",
  illustrations: "without",
  language: "ukrainian",
  publishYear: "",
  isbn: "",
  pages: 1,
  price: 1,
  discountPrice: "",
  stockQuantity: 0,
  image: undefined,
};
