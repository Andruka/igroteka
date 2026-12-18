{
  const deck = makeDeck('hundred', DATA.hundred);
  const values = [30, 24, 18, 13, 9, 6];
  registerGame({
    id: 'hundred', keywords: '100 к одному сто к одному', title: 'Народная сотня', icon: '💯', color: '#ff866e',
    cats: ['Для компании', 'Командные', 'Викторины', 'Для двоих'], teams: { min: 1, max: 8 }, mins: 15,
    tagline: 'Угадайте, какие шесть ассоциаций мы спрятали на табло. В сумме на табло 100 очков.',
    rules: '<p>На табло шесть редакционных ответов. Цены придуманы для игры, опрос не проводился.</p><ol><li>Команда называет вслух до трёх разных ответов. Их можно записать на экране. После открытия табло менять ответы нельзя.</li><li>Точные совпадения отметятся автоматически. Проверьте остальные по смыслу. Один ответ открывает одну строку. Спорные синонимы решайте за столом.</li><li>Получите сумму цен отмеченных строк. Следующей команде достаётся новый вопрос. Если выбранная тема закончится за одну партию, продолжим с другими темами.</li></ol>',
    opts: [
      { key: 'rounds', label: 'Вопросов на команду', values: [1, 3, 5], def: 3 },
      { key: 'theme', label: 'Тема', values: [['all','Все темы'], ...[...new Set(DATA.hundred.map(c => c.theme))].map(t => [t,t])], def: 'all' }
    ],
    cards: () => deck.items.length,
    start(api) {
      const played = new Set();
      rotate(api, api.opts.rounds, (ti, k, total, next, last) => {
        const card = deck.draw(x => !played.has(x) && (api.opts.theme === 'all' || x.theme === api.opts.theme))
          || deck.draw(x => !played.has(x));
        played.add(card);
        const title = h('div', { class: 'card center' },
          h('div', { class: 'kicker' }, card.theme + ' · ' + k + ' / ' + total),
          h('div', { class: 'big', 'data-tts': card.q }, card.q));
        const notes = range(3).map(i => h('input', { maxlength: 50, placeholder: 'Версия ' + (i + 1), 'aria-label': 'Версия ' + (i + 1), autocomplete: 'off' }));
        const slots = h('div', { class: 'hundred-grid' }, values.map((p,i) => h('div', { class: 'hundred-slot' }, '№ ' + (i + 1), h('b', null, p))));
        api.show([title, slots, h('section', { class: 'card stack' },
          h('details', null, h('summary', null, 'Записать свои версии (по желанию)'), h('div', { class: 'hundred-notes' }, notes)),
          h('div', { class: 'hint' }, 'На табло наши версии и игровые очки. Опрос не проводился.')),
          btn('Открыть табло', reveal, 'big', { 'data-primary': true })], { turn: ti, role: 'Называет до трёх ответов вслух' });

        function reveal() {
          const words = notes.map(x => x.value.trim()).filter(Boolean);
          const normalize = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-я0-9]/g, '');
          const guesses = words.map(normalize);
          const chosen = new Set(range(6).filter(i => guesses.includes(normalize(card.a[i]))));
          const done = btn('', () => {
            const score = sum();
            if (score) { api.score(ti, score); sfx.ok(); } else sfx.bad();
            rows.forEach(b => b.disabled = true);
            done.replaceWith(btn(last ? 'Итоги' : 'Дальше', next, 'big', { 'data-primary': true }));
            status.textContent = api.teams[ti].name + ' · +' + pts(score);
          }, 'big');
          const sum = () => [...chosen].reduce((s,i) => s + values[i], 0);
          const status = h('div', { 'aria-live': 'polite' });
          const rows = card.a.map((a,i) => btn(h('span', { class: 'hundred-slot' }, a, h('b', null, '+' + values[i])), () => {
            if (chosen.has(i)) chosen.delete(i); else chosen.add(i);
            paint();
          }, 'paper'));
          function paint() {
            rows.forEach((b,i) => {
              b.disabled = chosen.size === 3 && !chosen.has(i);
              b.setAttribute('aria-pressed', String(chosen.has(i)));
            });
            done.textContent = chosen.size ? 'Засчитать +' + pts(sum()) : 'Нет совпадений';
            status.textContent = 'Отметьте совпадения по смыслу · ' + chosen.size + ' из 3';
          }
          paint();
          slots.replaceChildren(...rows);
          api.show([title, h('div', { class: 'card center' }, words.length ? h('p', { class: 'mid-t' }, words.join(' · ')) : null, status), slots, done],
            { turn: ti, role: 'Проверка ответов' });
        }
      });
    }
  });
}
