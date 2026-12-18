const assert = require('node:assert/strict');
const { loadData, validateData } = require('../tools/check_cards');
const { data, id, questionKey } = loadData();
assert.equal(validateData(data).ok, true, 'текущая база проходит проверку');
for (const cat of data.quizCats) {
  for (let l = 1; l <= 5; l++) {
    assert.ok(data.quiz.filter(q => q.c === cat.id && q.l === l).length >= 8, cat.name + ', уровень ' + l);
  }
}
for (const type of ['Книга', 'Сказка', 'Сериал', 'Фильм', 'Мультфильм']) {
  for (let l = 1; l <= 3; l++) {
    const titles = data.emoji.filter(x => x.t === type && x.l === l).map(x => x.n);
    assert.ok(new Set(titles).size >= 11, type + ', уровень ' + l);
  }
}
for (const [place, roles] of data.spyPlaces) {
  const names = roles.split(',').map(r => r.trim());
  assert.ok(names.every(Boolean) && new Set(names).size >= 8, place);
}
for (const { w, f } of data.taboo) {
  assert.ok(w.trim() && f.length === 5 && f.every(t => t.trim()) && new Set(f).size === 5, w);
}
for (const { w, c, l } of data.draw) {
  assert.ok(w.trim() && c.trim() && [1, 2, 3].includes(l), w);
}
const themes = [...data.jeopardy, ...data.jeopardyHard];
assert.equal(new Set(themes.map(x => x.t)).size, themes.length, 'названия тем на смешанном табло уникальны');
for (const theme of themes) {
  assert.deepEqual(Array.from(theme.q, q => q[0]), [100, 200, 300, 400, 500], theme.t);
  assert.ok(theme.q.every(([, q, a]) => q.trim() && a.trim()), theme.t);
}
assert.equal(id('geo', 'Что это?'), id('geo', 'Что — это?'), 'пунктуация не меняет ID');
assert.notEqual(questionKey('Буква Ѳ'), questionKey('Буква Ѵ'), 'исторические буквы не исчезают при нормализации');
const fixture = () => ({ quizCats: [{ id: 'sci' }], quiz: [{ id: 'quiz-00000001', c: 'sci', l: 1, q: 'Температура?', a: ['0 °C', '10 °C', '−10 °C', '32 °C'] }], memory: { Test: Array.from({ length: 18 }, (_, i) => ['Термин ' + i, 'Определение ' + i]) } });
assert.equal(validateData(fixture()).ok, true, 'минус в числе имеет значение');
const stress = fixture(); stress.quiz[0].a = ['бухгАлтеров', 'бухгалтЕров', 'бухгалтерОв', 'бУхгалтеров'];
assert.equal(validateData(stress).ok, true, 'регистр может обозначать ударение');
for (const mutate of [
  f => { f.quiz.push({ ...f.quiz[0] }); },
  f => { f.quiz[0].a = ['a', 'a', 'b', 'c']; },
  f => { f.quiz[0].a = ['', 'a', 'b', 'c']; },
  f => { f.quiz[0].c = 'unknown'; },
  f => { f.quiz[0].l = 6; },
  f => { f.quiz[0].reviewed = true; },
  f => { f.quiz[0].checkedAt = '2026-02-31'; },
  f => { f.memory.Test = [['a', 'b']]; }
]) { const f = fixture(); mutate(f); assert.equal(validateData(f).ok, false, 'дефект карточки найден'); }

// Контрольные ответы для всех пяти уровней, включая переходы через полночь и границы столетий.
const time = data.quiz.filter(c => c.c === 'time');
const expected = [
  '120 15 Среда 180 22 Пятница 240 29 Воскресенье 300 36 Вторник'.split(' '),
  ['09:30','12:15','16:25','21:00','Четверг','Понедельник','Среда','Понедельник','1 ч 15 мин','1 ч 45 мин','2 ч 15 мин','2 ч 45 мин'],
  ['200','275','485','625','12','18','24','30','1900','3','4','1 июня'],
  'Суббота Суббота Среда Среда 45° 130° 80° 115° 17:42 19:20 20:24 22:36'.split(' '),
  ['8','8,57','9','7,64', ...[[1897,1905],[1998,2005],[2096,2106],[2399,2411]].map(([a,b]) =>
    String((Date.UTC(b,0,1)-Date.UTC(a,0,1))/86400000)), '90','48','40','60']
];
expected.forEach((answers,i) => assert.deepEqual(Array.from(time.filter(c => c.l === i+1), c => c.a[0]), answers));
console.log('ALL OK: база, уровни, ID, структура и контрольные ответы');
