import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, childrenOf, matchesCategory, selectedPath, categoryCount } from '../src/shared/catalog/categories.mjs';

test('category paths are unique and repeated leaf labels remain distinct', () => {
  assert.equal(new Set(CATEGORIES.map(c => c.path)).size, CATEGORIES.length);
  assert.equal(childrenOf().length, 4);
  assert.equal(CATEGORIES.filter(c => c.label === 'Бізнес').length, 1);
  assert.equal(CATEGORIES.filter(c => c.label === 'Драматургія').length, 2);
  assert.equal(CATEGORIES.filter(c => c.label === 'Підручники').length, 3);
});
test('a school leaf matches all ancestors, but no sibling branch', () => {
  const genres = ['Шкільна література › Початкова школа › Підручники'];
  for (const path of ['Шкільна література', 'Шкільна література › Початкова школа', genres[0]]) assert.equal(matchesCategory(genres, path), true);
  assert.equal(matchesCategory(genres, 'Шкільна література › Старша школа'), false);
  assert.equal(matchesCategory(['Шкільна література'], genres[0]), false);
});
test('old names and URLs resolve without rewriting books; ambiguous names do not guess a single path', () => {
  assert.equal(matchesCategory(['Детектив'], 'Художня література › Детективи'), true);
  assert.equal(matchesCategory(['Біографія'], 'Нонфікшн'), true);
  assert.equal(matchesCategory(['Фантастика', 'Роман'], 'Художня література'), true);
  assert.equal(matchesCategory(['Роман'], 'Художня література › Любовні романи'), false);
  assert.equal(matchesCategory(['Фентезі'], 'Роман'), false);
  assert.equal(matchesCategory(['Роман'], 'Роман'), true);
  assert.equal(matchesCategory(['Фентезі'], 'Фентезі'), true);
  assert.equal(selectedPath('Драматургія'), '');
  assert.equal(matchesCategory(['невідомий жанр'], 'невідомий жанр'), true);
});
test('counts include each book once even with several matching tags and ignore malformed genres', () => {
  const books = [{genres:['Фентезі', 'Детектив']}, {genres:['Художня література › Поезія']}, {genres:[]}];
  assert.equal(categoryCount(books, 'Художня література'), 2);
  assert.equal(matchesCategory(null, 'Нонфікшн'), false);
  assert.equal(matchesCategory([], '__defineGetter__'), false);
  assert.equal(matchesCategory([], ''), true);
});
