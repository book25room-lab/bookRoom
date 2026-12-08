type HrefGetterFn = (slug: string) => string;

type StaticRoute = {
  href: string;
  label: string;
};

type DynamicRoute = {
  href: HrefGetterFn;
  label: string;
};

const HOME: StaticRoute = {
  href: "/",
  label: "Home",
};

const LOGIN: StaticRoute = {
  href: "/login",
  label: "Login",
};

const ADD_BOOK_FORM: StaticRoute = {
  href: "/studio/addBookForm",
  label: "Додати книгу",
};

const ORDERS: StaticRoute = {
  href: "/studio/orders",
  label: "Замовлення",
};

const STATISTICS: StaticRoute = {
  href: "/studio/statistics",
  label: "Статистика",
};

const BOOK_INFO: DynamicRoute = {
  href: (bookStoreId) => `/studio/bookStoreInfo/${bookStoreId}`,
  label: "Scenarios",
};
const EDIT_BOOK_FORM: DynamicRoute = {
  href: (bookId) => `/studio/editBookForm/${bookId}`,
  label: "Scenarios",
};

const BOOK_STORE: StaticRoute = {
  href: "/studio/bookStore",
  label: "Бібліотека книг",
};

// const SCENARIOS_USE: DynamicRoute = {
//   href: (id) => `/scenarios/${id}`,
//   label: "Scenarios use",
// };

const NO_ACCESS: StaticRoute = {
  href: "/no-access",
  label: "No access",
};
const NOT_FOUND: StaticRoute = {
  href: "/404",
  label: "Not found",
};

export const PUBLIC_ROUTES = {
  HOME,
  LOGIN,
};

// export const AUTH_ROUTES = {
//   SCENARIOS_USE,
// };

export const ADMIN_ROUTES = {
  SUBSCRIBERS: { href: "/studio/subscribers", label: "Підписники" },
  ADD_BOOK_FORM,
  BOOK_INFO,
  BOOK_STORE,
  EDIT_BOOK_FORM,
  ORDERS,
  STATISTICS,
};

export const FALLBACK_ROUTES = {
  NO_ACCESS,
  NOT_FOUND,
};

// admin
//   admin: () => "/admin",
//   adminUsers: () => "/admin/users",
//   adminUser: (id: string) => `/admin/users/${id}`,
// } as const;
