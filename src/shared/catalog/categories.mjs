/** Category paths are stored in the existing genres array. Full paths distinguish
 * identical leaf names in different school levels without a database migration. */
const schoolTypes = ['Підручники', 'Робочі зошити', 'Збірники завдань', 'Хрестоматії'];
const secondaryTypes = ['Підручники', 'Робочі зошити', 'Атласи та контурні карти', 'Збірники завдань', 'Хрестоматії'];
/** @typedef {{label: string, children: CategoryNode[]}} CategoryNode */
/** @typedef {{label: string, path: string, labels: string[], depth: number}} CategoryEntry */
/** @param {string} label @param {CategoryNode[]} children @returns {CategoryNode} */
const node = (label, children = []) => ({ label, children });
/** @param {string[]} labels @returns {CategoryNode[]} */
const leaves = labels => labels.map(label => node(label));
export const CATEGORY_TREE = [
  node('Шкільна література', [
    node('Початкова школа', leaves(schoolTypes)),
    node('Середня школа', leaves(secondaryTypes)),
    node('Старша школа', leaves([...secondaryTypes, 'НМТ'])),
    node('Для вчителів', leaves(['Управління школою', 'Підготовка до уроків', 'Плакати та демонстраційні матеріали', 'Дипломи. Грамоти. Подяки'])),
    node('Словники. Довідники. Енциклопедії'),
  ]),
  node('Художня література', leaves(['Дитячі книжки', 'Підліткова література', 'Українська проза', 'Зарубіжна проза', 'Детективи', 'Історичні романи', 'Любовні романи', 'Фентезі', 'Трилери', 'Хоррор', 'Манґа та комікси', 'Поезія', 'Драматургія', 'Книжки іноземними мовами'])),
  node('Нонфікшн', leaves(['Драматургія', 'Науково-популярні книжки', 'Бізнес', 'Психологія', 'Економіка. Фінанси', 'Саморозвиток та мотивація', 'Суспільство та політика', 'Історія та культура', 'Мистецтво', 'Мовознавство', 'Філософія', 'Біографія та мемуари', 'Довідкова література', 'Хобі', 'Побут', 'Здоровʼя'])),
  node('Подарункова книга'),
];
export const SEPARATOR = ' › ';
/** @param {CategoryNode[]} nodes @param {string[]} parents @returns {CategoryEntry[]} */
function flatten(nodes, parents = []) {
  return nodes.flatMap(n => {
    const labels = [...parents, n.label];
    return [{ label: n.label, path: labels.join(SEPARATOR), labels, depth: parents.length }, ...flatten(n.children, labels)];
  });
}
export const CATEGORIES = flatten(CATEGORY_TREE);
/** @param {string} parent @returns {CategoryEntry[]} */
export function childrenOf(parent = '') {
  return CATEGORIES.filter(c => parent ? c.labels.slice(0, -1).join(SEPARATOR) === parent : c.depth === 0);
}
const aliases = {
  'Детектив': ['Художня література › Детективи'],
  'Біографія': ['Нонфікшн › Біографія та мемуари'],
  // Broad old tags have no precise equivalent: keep them at the parent level.
  'Фантастика': ['Художня література'],
  'Роман': ['Художня література'],
};
export function resolveCategories(value) {
  if (typeof value !== 'string') return [];
  if (CATEGORIES.some(c => c.path === value)) return [value];
  if (Object.prototype.hasOwnProperty.call(aliases, value)) return aliases[value];
  return CATEGORIES.filter(c => c.label === value).map(c => c.path);
}
export function matchesCategory(genres, selected) {
  if (!selected || selected === 'all') return true;
  if (selected === 'Роман' || selected === 'Фантастика') return Array.isArray(genres) && genres.includes(selected);
  const targets = resolveCategories(selected);
  if (!targets.length) return Array.isArray(genres) && genres.includes(selected);
  return (Array.isArray(genres) ? genres : []).some(genre => resolveCategories(genre).some(path => targets.some(target => path === target || path.startsWith(target + SEPARATOR))));
}
export function selectedPath(value) {
  if (value === 'Роман' || value === 'Фантастика') return '';
  const resolved = resolveCategories(value);
  return resolved.length === 1 ? resolved[0] : '';
}
export function categoryHref(path) { return `/catalog?genre=${encodeURIComponent(path)}`; }
export function categoryCount(books, path) { return books.filter(b => matchesCategory(b.genres, path)).length; }
