{
  const deck = makeDeck('auction', DATA.auction);
  const levels = ['Любая', 'Разминка', 'Знатоки', 'Эксперты'];
  registerGame({
    id: 'auction', title: 'Аукцион знаний', icon: '🔨', color: '#ffc233',
    cats: ['Для компании', 'Командные', 'Викторины', 'Для двоих'], teams: { min: 2, max: 8 }, mins: 20,
    tagline: 'Сколько примеров успеете назвать? Поднимайте ставку или пасуйте. Победителю торгов придётся отвечать!',
    rules: '<ol><li>Первый участник открывает торги ставкой от 2 до 5. В следующем раунде начинает сосед.</li><li>По кругу повышайте ставку или выходите из торгов до следующего раунда. Лидер пропускает ход, пока его не перебили.</li><li>Победитель называет разные подходящие примеры вслух. Соперник считает их на экране. Повторы и разные формы одного слова не считаются.</li><li>После таймера вместе проверьте число ответов. За успех начисляется ставка, за промах снимается одно очко. Задание закрывается.</li></ol>',
    opts: [
      { key: 'rounds', label: 'Всего торгов', values: [3, 6, 9, 12], def: 6 },
      { key: 'level', label: 'Темы', values: levels.map((t,i) => [i,t]), def: 0 },
      { key: 'time', label: 'На перечисление', values: [[30,'30 секунд'],[60,'Минута'],[90,'Полторы минуты']], def: 60 }
    ],
    cards: () => deck.items.length,
    start(api) {
      let round = 0;
      function lot() {
        if (round === api.opts.rounds) return api.end();
        const card = deck.draw(c => !api.opts.level || c.level === api.opts.level);
        const out = new Set();
        let leader = round++ % api.n, turn = leader, bid = 2, count = 0;
        const title = h('div', { class: 'card center lot-title' },
          h('div', { class: 'kicker' }, 'Лот ' + round + ' / ' + api.opts.rounds + ' · ' + levels[card.level] + ' · ' + api.opts.time + ' с'),
          h('div', { class: 'big', 'data-tts': card.q }, card.q));
        const stake = () => h('div', { class: 'card accent center' },
          h('div', { class: 'kicker' }, 'Лидер · ' + api.teams[leader].name),
          h('div', { class: 'big' }, bid + ' ' + plural(bid, 'пример', 'примера', 'примеров')));
        function advance() {
          if (out.size === api.n - 1) {
            api.show([title, stake(), h('div', { class: 'card' }, 'Соперник отмечает каждый новый ответ. Повторы пропускайте. Успех даёт +' + bid + ', промах −1.'),
              btn('Начать отсчёт', play, 'big', { 'data-primary': true })], { turn: leader, role: 'Выигрывает торги' });
            return;
          }
          do { turn = (turn + 1) % api.n; } while (out.has(turn) || turn === leader);
          api.show([title, stake(), h('div', { class: 'row' },
            [1,2,3].map(n => btn('Назову ' + (bid + n), () => { bid += n; leader = turn; advance(); }, 'big')),
            btn('Пас', () => { out.add(turn); advance(); }, 'big paper')),
            out.size ? h('div', { class: 'card' }, 'Пас · ' + [...out].map(i => api.teams[i].name).join(', ')) : null],
          { turn, role: 'Повышает ставку или пасует' });
        }
        function play() {
          const timer = Timer(api.opts.time, { onEnd: () => { sfx.buzz(); review(); } });
          const number = h('div', { class: 'big', 'aria-live': 'polite' });
          const track = h('progress', { max: bid, class: 'lot-track' });
          const minus = btn('−1', () => { count--; paint(); }, 'paper');
          const plus = btn('+1 ответ', () => { count++; paint(); if (count === bid) review(); }, 'big good');
          function paint() {
            number.textContent = count + ' из ' + bid;
            track.value = count;
            minus.disabled = !count;
          }
          paint();
          api.show([title, h('div', { class: 'card center stack' }, timer.el, number, track, h('div', { class: 'row' }, minus, plus)),
            btn('Закончить досрочно', review, 'paper')], { turn: leader, role: 'Отвечает, соперник считает', compact: true });
          timer.start();
        }
        function review() {
          const number = h('div', { class: 'big', 'aria-live': 'polite' });
          const minus = btn('−1', () => { count--; paint(); }, 'paper');
          const plus = btn('+1', () => { count++; paint(); }, 'paper');
          const confirm = btn('', () => {
            const won = count === bid;
            api.score(leader, won ? bid : -1);
            if (won) sfx.ok(); else sfx.bad();
            api.show([title, h('div', { class: 'card center' }, h('div', { class: 'big' }, (won ? 'Ставка сыграла! +' + bid : 'Не хватило ответов · −1')),
              'Зачтено ' + count + ' из ' + bid), btn(round === api.opts.rounds ? 'Итоги' : 'Следующий лот', lot, 'big')], { turn: leader, role: 'Итог торгов' });
          }, 'big');
          function paint() {
            number.textContent = count + ' из ' + bid;
            minus.disabled = !count; plus.disabled = count >= bid;
            confirm.textContent = 'Подтвердить результат · ' + (count === bid ? '+' + bid : '−1');
          }
          paint();
          api.show([title, h('div', { class: 'card center stack' }, 'Проверьте счёт. Уберите повторы и спорные ответы.',
            h('div', { class: 'row' }, minus, number, plus), h('div', { class: 'hint' }, 'Например, можно было назвать ' + card.examples + '. Другие верные ответы тоже подходят.')), confirm],
          { turn: leader, role: 'Сверяем ответы' });
        }
        api.show([title, h('div', { class: 'card center stack' },
          h('b', null, 'Сколько разных примеров вы готовы назвать?'),
          h('div', { class: 'row center' }, [2,3,4,5].map(n => btn(String(n), () => { bid = n; advance(); }, 'big'))),
          h('p', { class: 'hint' }, 'За успех получите ставку, за промах потеряете 1 очко.'))],
        { turn, role: 'Открывает торги' });
      }
      lot();
    }
  });
}
