{
  const rules = [];
  const vowels = 'аеёиоуыэюя';
  const vowel = c => vowels.includes(c);
  const number = w => [...w].filter(vowel).length;
  const add = (level, title, test) => rules.push({ id: title, q: title, level, test });
  const letters = 'аеиоклмнпрсту';
  // Две буквы дают разные гипотезы о порядке, совместном появлении и исключении.
  for (const pair of ['ан','ор','ст','ка','ен','ол','пр','ат','ос','ра','ли','те','он','ри','ар','ко','ел','ер','ма','ик']) {
    const [a,b] = pair;
    const x = '«' + a.toUpperCase() + '»', y = '«' + b.toUpperCase() + '»';
    add(1, 'Есть и ' + x + ', и ' + y, w => w.includes(a) && w.includes(b));
    add(2, 'Есть сочетание «' + pair.toUpperCase() + '» подряд', w => w.includes(pair));
    add(3, 'Есть только одна из двух букв ' + x + ' и ' + y + ' (можно несколько раз)', w => w.includes(a) !== w.includes(b));
    add(3, x + ' встречается раньше ' + y + ' хотя бы один раз', w => w.includes(a) && w.indexOf(a) < w.lastIndexOf(b));
  }
  for (const c of letters) {
    const letter = '«' + c.toUpperCase() + '»';
    add(1, 'Есть буква ' + letter, w => w.includes(c));
    add(1, 'Нет буквы ' + letter, w => !w.includes(c));
    add(2, 'Буква ' + letter + ' стоит второй', w => w[1] === c);
    add(2, 'Буква ' + letter + ' стоит предпоследней', w => w.at(-2) === c);
    add(3, 'Ровно одна буква ' + letter, w => w.split(c).length === 2);
    add(3, 'Есть ' + letter + ' и длина чётная', w => w.includes(c) && w.length % 2 === 0);
    add(3, 'Есть ' + letter + ' и хотя бы три гласные', w => w.includes(c) && number(w) >= 3);
  }
  for (let n = 3; n <= 10; n++) {
    add(1, 'Длина слова равна ' + n, w => w.length === n);
    add(2, 'На позиции ' + n + ' от начала гласная', w => w.length >= n && vowel(w[n-1]));
    add(2, 'На позиции ' + n + ' от конца гласная', w => w.length >= n && vowel(w.at(-n)));
    add(3, 'Разных букв ровно ' + n, w => new Set(w).size === n);
  }
  for (let n = 1; n <= 4; n++) {
    add(1, 'Гласных ровно ' + n, w => number(w) === n);
    add(3, 'Повторных вхождений букв ровно ' + n, w => w.length - new Set(w).size === n);
  }
  add(1, 'Первая буква гласная', w => vowel(w[0]));
  add(1, 'Последняя буква гласная', w => vowel(w.at(-1)));
  add(1, 'Чётное число букв', w => w.length % 2 === 0);
  add(2, 'Есть две гласные подряд', w => /[аеиоуыэюя]{2}/.test(w));
  add(2, 'Есть две одинаковые буквы подряд', w => /(.)\1/.test(w));
  add(2, 'Все буквы разные', w => new Set(w).size === w.length);
  add(3, 'Первая и последняя буквы одинаковы', w => w[0] === w.at(-1));
  add(3, 'Все гласные разные', w => new Set([...w].filter(vowel)).size === number(w));

  const words = DATA.letterWords;
  const available = rules.filter(r => {
    const hits = words.filter(r.test).length;
    return hits >= 8 && words.length - hits >= 8;
  });
  const deck = makeDeck('rule', available);
  // Принимаем в набор только отличимые варианты. Для каждого сохраняем контрпример.
  function puzzle(target) {
    const choices = [target], examples = new Set();
    for (const alt of shuffle(available.filter(r => r.level === target.level && r !== target))) {
      const witnesses = words.filter(w => target.test(w) !== alt.test(w));
      if (!witnesses.length) continue;
      examples.add(pick(witnesses));
      choices.push(alt);
      if (choices.length === 4) break;
    }
    for (const expected of [true, false]) {
      const group = shuffle(words.filter(w => target.test(w) === expected));
      for (const word of group) {
        if ([...examples].filter(w => target.test(w) === expected).length >= 3) break;
        examples.add(word);
      }
    }
    return { choices: shuffle(choices), examples: shuffle([...examples]) };
  }
  registerGame({
    id: 'rule', title: 'Секретное правило', icon: '🔬', color: '#47d9bb', mins: 15,
    teams: { min: 1, max: 6 }, cats: ['Загадки и истории', 'Для двоих', 'Командные'], familySafe: true,
    tagline: 'Одни слова проходят проверку, другие нет. Испытайте свои догадки и раскройте закон отбора.',
    rules: '<p>Зелёные слова проходят проверку, красные нет. Решите, что их отличает. Учитываются только буквы, Ё считается Е. Для повторов считайте каждое вхождение после первого.</p><p>Введите своё слово или нажмите на предложенное. Первые две проверки бесплатны, затем цена ответа снижается с 5 до 1. Откройте четыре версии и выберите одну. Ошибка завершает загадку без очков.</p>',
    opts: [{ key: 'level', label: 'Правила', values: [[0,'Разные'],[1,'Буквы и длина'],[2,'Порядок'],[3,'Составные']], def: 0 },
      { key: 'rounds', label: 'Загадок на команду', values: [1,3,5], def: 3 }],
    cards: () => available.length,
    start(api) {
      rotate(api, api.opts.rounds, (ti,k,total,next,last) => {
        const rule = deck.draw(r => !api.opts.level || api.opts.level === r.level);
        const { choices, examples } = puzzle(rule);
        const lists = [0,1].map(() => h('div', { class: 'rule-words' }));
        const panel = h('div', { class: 'rule-panels' }, lists.map((el,i) =>
          h('div', { class: 'card' }, h('b', null, i ? '✓ Подходят' : '× Не подходят'), el)).reverse());
        const seen = new Set();
        function showWord(w) {
          seen.add(w);
          const ok = rule.test(w);
          lists[+ok].prepend(h('span', null, w));
          return ok;
        }
        examples.forEach(showWord);
        const input = h('input', { placeholder: 'Введите слово', 'aria-label': 'Проверяемое слово', maxlength: 24, autocomplete: 'off' });
        const status = h('div', { class: 'hint', 'aria-live': 'polite' }, 'Ё считается Е. Две бесплатные проверки.');
        const score = () => Math.max(1, 5 - Math.max(0, seen.size - examples.length - 2));
        const open = btn('Выбрать правило · 5 очков', guess, 'big');
        const samples = h('div', { class: 'row' });
        function test(w) {
          w = w.trim().toLowerCase().replace(/ё/g,'е');
          if (!/^[а-я]{1,24}$/.test(w)) { status.textContent = 'Введите одно слово русскими буквами.'; return; }
          if (seen.has(w)) { status.textContent = 'Это слово уже на экране.'; return; }
          status.textContent = '«' + w + '» ' + (showWord(w) ? 'подходит' : 'не подходит') + '. Проверок: ' + (seen.size - examples.length);
          input.value = '';
          open.textContent = 'Выбрать правило · ' + pts(score());
          suggest();
        }
        function suggest() {
          samples.replaceChildren(...sample(words.filter(w => !seen.has(w)), 3).map(w => btn(w, () => test(w), 'small paper')));
        }
        function guess() {
          choiceRound(api, { ti, title: panel, kicker: 'Что общего у подходящих слов?', pts: score(), last, next,
            items: choices.map(r => ({ t: r.q, ok: r === rule })), explain: 'Правило: ' + rule.q + '.' });
        }
        suggest();
        api.show([h('div', { class: 'card center' }, 'Загадка ' + k + ' / ' + total + ' · По какому правилу разделены слова?'), panel,
          h('div', { class: 'card stack' }, h('form', { class: 'party-form', onsubmit: e => { e.preventDefault(); test(input.value); } },
            input, h('button', { type: 'submit', class: 'btn' }, 'Проверить')), samples, status), open],
        { turn: ti, role: 'Проверяет догадку' });
      });
    }
  });
}
