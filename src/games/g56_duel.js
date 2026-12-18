{
  const deck = makeDeck('duel', DATA.racks);
  const words = new Set(DATA.letterWords);
  const value = w => w.length - 2;
  function indices(letters, w) {
    const pool = [...letters], result = [];
    for (const c of w) {
      const i = pool.indexOf(c);
      if (i < 0) return null;
      result.push(i); pool[i] = '';
    }
    return result;
  }
  registerGame({
    id: 'duel', title: 'Словесная дуэль', icon: '⚔️', color: '#b097ff',
    cats: ['Для двоих', 'Командные', 'Для компании'], teams: { min: 1, max: 6 }, mins: 15,
    tagline: 'Одинаковые буквы, отдельные ходы. Кто соберёт больше длинных слов за отведённое время?',
    rules: '<ol><li>Отвернитесь на чужом ходу. Все получают один набор букв в раунде, порядок первого хода меняется.</li><li>Собирайте существительные от трёх букв в начальной форме без имён собственных. Нажимайте плитки или печатайте. Ё считается Е. Каждую плитку можно использовать один раз в слове.</li><li>Три буквы дают 1 очко, каждая следующая ещё одно. Одно слово засчитывается каждому нашедшему его один раз.</li><li>Слова вне игрового словаря можно одобрить вместе в конце раунда. В одиночной игре и строгом режиме принимаются только слова из словаря.</li></ol>',
    opts: [
      { key: 'rounds', label: 'Наборов', values: [1,2,3,5], def: 2 },
      { key: 'time', label: 'На ход', values: [[45,'45 секунд'],[60,'Минута'],[90,'Полторы минуты']], def: 60 },
      { key: 'judge', label: 'Проверка', values: [['table','Со спорными словами'],['strict','Только словарь']], def: 'table', when: (_,n) => n > 1 }
    ],
    cards: () => deck.items.length,
    start(api) {
      let round = 0;
      const allow = api.n > 1 && api.opts.judge === 'table';
      function startRound() {
        if (round === api.opts.rounds) return api.end();
        const letters = shuffle([...deck.draw()]);
        const sets = range(api.n).map(() => new Set());
        let index = 0;
        function ready() {
          if (index === api.n) return review();
          const ti = (round + index) % api.n;
          handover(api, api.teams[ti].name, 'Набор ' + (round+1) + ' / ' + api.opts.rounds + ' · ' + api.opts.time + ' с. ' +
            (api.n > 1 ? 'Остальные отворачиваются. ' : '') + 'Составляйте существительные от трёх букв.' +
            (allow ? ' Слова со знаком ? проверим в конце.' : ' Принимаются только слова из словаря.'), () => play(ti), 'Открыть буквы', ti);
        }
        function play(ti) {
          const found = sets[ti];
          let order = letters.slice(), over = false;
          const timer = Timer(api.opts.time, { onEnd: finish });
          const input = h('input', { 'aria-label': 'Слово', placeholder: 'Слово', maxlength: letters.length,
            autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', oninput: paint });
          const rack = h('div', { class: 'duel-rack' });
          const feedback = h('div', { class: 'hint', 'aria-live': 'polite' }, 'Жмите буквы или печатайте. Ё = Е.');
          const history = h('div', { class: 'rule-words' });
          const word = () => input.value.trim().toLowerCase().replace(/ё/g,'е');
          function paint() {
            const used = indices(order, word());
            [...rack.children].forEach((el,i) => el.disabled = !!used && used.includes(i));
          }
          function mount() {
            rack.replaceChildren(...order.map(c => btn(c.toUpperCase(), () => {
              if (input.value.length < letters.length) input.value += c;
              paint();
            }, 'paper')));
            paint();
          }
          function submit(e) {
            e.preventDefault();
            if (over) return;
            const w = word();
            let reason;
            if (w.length < 3) reason = 'Нужно хотя бы три буквы.';
            else if (!indices(order,w)) reason = 'Не хватает букв в наборе.';
            else if (found.has(w)) reason = 'Уже есть в вашем списке.';
            else if (!words.has(w) && !allow) reason = 'Нет в словаре игры.';
            if (reason) { feedback.textContent = reason; input.select(); return; }
            found.add(w);
            const known = words.has(w);
            feedback.textContent = known ? '«' + w + '» · +' + pts(value(w)) : '«' + w + '» проверим за столом.';
            history.prepend(h('span', null, w + (known ? ' +' + value(w) : ' ?')));
            sfx.ding(); input.value = ''; paint();
          }
          function finish() {
            if (over) return;
            over = true; timer.stop(); index++; ready();
          }
          mount();
          api.show([h('div', { class: 'card stack' }, timer.el, rack,
            h('form', { class: 'party-form', onsubmit: submit }, input, h('button', { type: 'submit', class: 'btn' }, 'Зачесть')),
            h('div', { class: 'row' },
              btn('⌫', () => { input.value = input.value.slice(0,-1); paint(); }, 'small paper', { 'aria-label': 'Стереть букву' }),
              btn('Сброс', () => { input.value = ''; paint(); }, 'small paper'),
              btn('Перемешать', () => { order = shuffle(order); mount(); }, 'small paper')),
            feedback, history), btn('Завершить ход', finish, 'paper')], { turn: ti, role: 'Собирает слова', flagCards: [] });
          timer.start();
        }
        function review() {
          const all = new Set(sets.flatMap(s => [...s]));
          const pending = [...all].filter(w => !words.has(w));
          const accepted = new Set();
          const valid = w => words.has(w) || accepted.has(w);
          function results() {
            const scores = sets.map((set,i) => {
              const list = [...set].filter(valid);
              const sum = list.reduce((n,w) => n + value(w), 0);
              if (sum) api.score(i,sum);
              return h('div', { class: 'card' }, h('b', null, api.teams[i].name + ' · +' + pts(sum)),
                h('div', { class: 'rule-words' }, list.map(w => h('span', null, w))));
            });
            const missed = DATA.letterWords.filter(w => !all.has(w) && indices(letters,w)).sort((a,b) => b.length - a.length);
            round++;
            api.show([h('div', { class: 'card center' }, h('div', { class: 'kicker' }, 'Набор ' + round), h('div', { class: 'big' }, letters.join('').toUpperCase())),
              scores, missed.length ? h('details', { class: 'card' }, h('summary', null, 'Что ещё можно было собрать · ' + missed.length), missed.join(', ')) : null,
              btn(round === api.opts.rounds ? 'Итоги' : 'Новый набор', startRound, 'big')], { turn: -1, role: 'Сравниваем слова' });
          }
          if (!pending.length) return results();
          api.show([h('div', { class: 'card stack' }, h('b', null, 'Отметьте верные существительные вне словаря. Каждый выбор действует для всех.'),
            h('div', { class: 'row party-picks' }, pending.map(w => btn(w, (_,b) => {
              if (accepted.has(w)) accepted.delete(w); else accepted.add(w);
              b.setAttribute('aria-pressed',String(accepted.has(w)));
            }, 'paper', { 'aria-pressed': 'false' })))), btn('Подсчитать очки', results, 'big')], { turn: -1, role: 'Проверяем спорные слова' });
        }
        ready();
      }
      startRound();
    }
  });
}
