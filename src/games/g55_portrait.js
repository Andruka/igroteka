{
  // Все слои используют одну систему координат. Миниатюры рисуются из тех же контуров.
  const hair = [
    'M42 96Q27 24 99 23Q169 18 158 93L144 62L125 73L113 50L93 70L82 53L64 78L60 65Z',
    'M41 113Q10 25 95 19Q176 7 162 106L145 68Q134 70 123 49Q98 85 56 82Z',
    'M41 112Q19 89 34 71Q14 44 47 39Q48 12 78 21Q98 -1 119 19Q151 7 155 39Q184 45 166 75Q180 91 157 109L149 74Q133 81 126 67Q105 80 93 66Q71 80 53 73Z',
    'M42 108L29 37L74 44L107 9L111 38L153 19L142 44L173 42L157 103L139 64L58 65Z',
    'M40 104Q18 38 68 33Q66 5 103 6Q136 7 132 32Q180 39 158 106L143 68Q96 88 61 59Z',
    'M41 117Q15 16 100 19Q185 16 159 117L146 77H54Z',
    'M44 107Q13 85 34 56Q24 33 60 22Q82 16 100 44Q118 16 140 22Q176 33 166 56Q187 85 156 107L149 78Q114 76 100 52Q84 76 51 78Z',
    'M67 62L69 19L84 29L98 4L111 30L132 15L135 62L106 73Z'
  ];
  const brows = [
    'M60 88L87 81','M60 82L87 89','M60 85H87','M59 89Q72 71 87 88','M60 86L70 79L87 85','M60 81Q74 93 87 81',
    'M59 85H69M80 85H89','M59 89Q66 76 74 87Q81 95 89 83'
  ];
  const eyes = [
    '<circle cx="74" cy="105" r="10" fill="white"/><circle cx="74" cy="105" r="5"/>',
    '<path d="M60 108Q73 91 87 108" fill="none"/>',
    '<ellipse cx="74" cy="106" rx="5" ry="10"/>',
    '<path d="M59 102Q72 119 88 102" fill="none"/>',
    '<path d="M59 106Q71 89 89 106Q75 119 59 106" fill="white"/><circle cx="80" cy="105" r="4"/>',
    '<path d="M60 100H88Q74 124 60 100" fill="white"/><circle cx="72" cy="104" r="3"/>',
    '<path d="M66 98L82 112M66 112L82 98" fill="none"/>',
    '<path d="M74 93L85 105L74 117L63 105Z" fill="white"/><circle cx="74" cy="105" r="3"/>'
  ];
  const noses = [
    'M100 112L92 130L105 130','M98 116Q117 130 96 132','M89 127Q100 140 111 127',
    'M90 128a10 8 0 1 0 20 0a10 8 0 1 0 -20 0','M90 131L100 118L110 131Z','M92 129h3M105 129h3'
  ];
  const mouths = [
    '<path d="M77 149Q100 176 123 149" fill="none"/>',
    '<path d="M80 160Q100 139 120 160" fill="none"/>',
    '<path d="M82 153H118"/>',
    '<ellipse cx="100" cy="154" rx="9" ry="12" fill="#943758"/>',
    '<path d="M75 146H125Q101 185 75 146" fill="white"/>',
    '<path d="M79 158L96 153L107 158L122 146" fill="none"/>',
    '<path d="M78 148Q89 166 122 149" fill="none"/><path d="M92 154V164H102V155Z" fill="white"/>',
    '<path d="M78 149H122Q100 175 78 149Z"/><path d="M99 156V163Q109 176 115 162V156Z" fill="#ff6882"/>'
  ];
  const glasses = [
    '', '<circle cx="73" cy="105" r="21"/>','<rect x="49" y="89" width="46" height="32" rx="5"/>',
    '<path d="M44 86L94 99Q95 124 69 121Q50 120 44 86Z"/>',
    '<path d="M46 94H94Q91 123 70 122Q50 122 46 94Z" fill="#26345e" fill-opacity=".26"/><path d="M57 100H73" stroke="white" stroke-width="2"/>',
    '<path d="M52 96L69 86L92 96V115L71 124L52 114Z"/>'
  ];
  const colors = ['#34273f','#bf5027','#ffcc56','#7662d7','#1b948a','#ef72af'];
  const extras = [
    '', '<circle cx="40" cy="134" r="8" fill="#ffcc56"/>',
    '<path d="M58 127h1m8 -3h1m6 6h1m49 0h1m6 -6h1m8 3h1" stroke="#9e5537" stroke-width="5"/>',
    '<path d="M118 50L143 59M117 58L142 67" stroke="#fff9af" stroke-width="5"/>',
    '<path d="M40 126L31 143L40 153L49 143Z" fill="#48dcdb"/><path d="M160 126L151 143L160 153L169 143Z" fill="#48dcdb"/>',
    '<path d="M132 123l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" stroke-width="2" fill="#eb4562"/>'
  ];
  const names = ['Причёска','Брови','Глаза','Рот','Нос','Очки','Цвет волос','Особая примета'];
  const labels = [
    ['Чёлка зубцами','На бок','Кудри','Шипы','Пучок','Прямая чёлка','Пробор','Ирокез'],
    ['Домиком наружу','К переносице','Прямые','Дугой','С изломом','Вогнутые','Прерывистые','Волной'],
    ['Круглые','Дуги вверх','Овальные','Дуги вниз','Косой взгляд','Полуприкрытые','Крестики','Ромбы'],
    ['Улыбка','Грусть','Прямой','Буквой О','До ушей','Зигзаг','Один зуб','Язык'],
    ['Углом','Крючком','Дугой','Круглый','Треугольный','Две точки'],
    ['Нет','Круглые','Прямоугольные','Кошачьи','Тонированные','Шестиугольные'],
    ['Тёмный','Рыжий','Золотой','Фиолетовый','Бирюзовый','Розовый'],
    ['Нет','Кольцо','Веснушки','Заколки','Подвески','Звезда']
  ];
  const mirror = part => part + '<g transform="translate(200 0) scale(-1 1)">' + part + '</g>';
  const svg = (box, body) => '<svg viewBox="' + box + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#24203c" stroke="#24203c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">' + body + '</g></svg>';
  function layer(i,v,color) {
    switch (i) {
      case 0: return '<path d="' + hair[v] + '" fill="' + colors[color] + '"/>';
      case 1: return mirror('<path d="' + brows[v] + '" fill="none" stroke-width="5"/>');
      case 2: return mirror(eyes[v]);
      case 3: return mouths[v];
      case 4: return '<path d="' + noses[v] + '" fill="#ed956e"/>';
      case 5: return v ? '<g fill="none" stroke="#244788" stroke-width="4">' + mirror(glasses[v]) + '<path d="M94 103Q100 99 106 103"/></g>' : '';
      case 6: return '<circle cx="100" cy="100" r="32" fill="' + colors[v] + '"/>';
      case 7: return extras[v];
    }
  }
  function portrait(a) {
    return svg('0 0 200 222', '<path fill="#5578eb" d="M19 226Q22 182 100 182T181 226"/>' +
      '<path fill="#ffc297" d="M80 164V188Q100 215 120 188V164"/>' +
      mirror('<ellipse cx="44" cy="111" rx="14" ry="17" fill="#f3a583"/>') +
      '<path fill="#ffcca5" d="M44 94Q44 32 100 32T156 94V116Q153 179 100 183Q47 179 44 116Z"/>' +
      [0,1,2,4,3,5,7].map(i => layer(i,a[i],a[6])).join(''));
  }
  const boxes = ['12 0 176 120','43 54 114 60','43 74 114 60','67 135 66 40','75 109 50 32','32 70 136 72','34 62 132 76'];
  // Показываем украшение крупно, без пустого места вокруг лица.
  const detailBoxes = [null, '17 120 46 28', '49 113 102 30', '99 37 64 43', '11 121 58 37', '114 120 36 26'];
  // Сохраняем ключи уже сыгранных портретов из первой серии.
  const cards = range(8 ** 4).map(n => {
    const features = range(4).map(i => Math.floor(n / 8 ** i) % 8);
    const [a,b,c,d] = features;
    const id = features.every(v => v < 6) ? String(a+6*b+36*c+216*d) : 'v2-' + n;
    return { id, face: [a,b,c,d,(a+c+d)%6,(b+c+d)%6,(a+b+d)%6,(a+b+c)%6] };
  });
  const deck = makeDeck('portrait', cards);
  registerGame({
    id: 'portrait', title: 'Фоторобот', icon: '🎨', color: '#66c4fa', mins: 15,
    teams: { min: 1, max: 6 }, cats: ['Для двоих','Для компании','Командные','Музыка и картинки'], familySafe: true,
    tagline: 'Запомните лицо и соберите портрет по деталям. Вдвоём можно разделить роли свидетеля и художника.',
    rules: '<p>Запомните лицо за отведённое время. В режиме «По описанию» на портрет смотрит только свидетель. Когда портрет исчезнет, он описывает лицо, а художник собирает его. В каждой команде нужны двое. Для совместной игры вдвоём выберите одного участника на табло и меняйтесь ролями.</p><p>Выберите черту и один из предложенных вариантов. Без ограничения времени. За каждое совпадение даётся очко, за полное сходство ещё два.</p>',
    opts: [
      { key: 'mode', label: 'Как собираем', values: [['memory','По памяти'],['describe','По описанию']], def: 'memory' },
      { key: 'parts', label: 'Деталей', values: [4,6,8], def: 6 },
      { key: 'time', label: 'На запоминание', values: [[10,'10 секунд'],[20,'20 секунд'],[30,'30 секунд']], def: 20 },
      { key: 'rounds', label: 'Лиц на команду', values: [1,3,5], def: 3 }
    ],
    cards: () => cards.length,
    start(api) {
      const n = api.opts.parts, describe = api.opts.mode === 'describe';
      const indices = range(n);
      rotate(api, api.opts.rounds, (ti,k,total,next,last) => {
        const face = a => h('div', { class: 'face-art', html: portrait(a) });
        const turn = role => ({ turn: ti, role, flagCards: [] });
        api.show(h('div', { class: 'cover' }, h('div', { class: 'kicker' }, 'Дело № ' + k + ' / ' + total),
          h('div', { class: 'big' }, describe ? 'Художник, отвернитесь!' : 'Запомните лицо'),
          h('p', { class: 'mid-t' }, (describe ? 'На экран смотрит только свидетель. После показа опишите портрет художнику. ' : '') +
            'У вас ' + api.opts.time + ' с. Важные детали — ' + names.slice(0,n).join(', ').toLowerCase() + '.'),
          btn('Показать лицо', study, 'big', { 'data-primary': true })), { ...turn('Готовится'), mid: true });
        function study() {
          const target = deck.draw().face.map((v,i) => i < n ? v : 0);
          const timer = Timer(api.opts.time, { onEnd: build });
          api.show([timer.el, face(target), btn('Запомнил', build, 'big')], turn(describe ? 'Свидетель запоминает' : 'Запоминает лицо'));
          timer.start();
          function build() {
            const current = target.map((_,i) => i < n ? rnd(labels[i].length) : 0);
            if (indices.every(i => current[i] === target[i])) {
              const i = rnd(n);
              current[i] = (target[i] + 1 + rnd(labels[i].length - 1)) % labels[i].length;
            }
            let active = 0;
            const preview = face(current);
            const tabs = h('div', { class: 'face-tabs' });
            const choices = h('div', { class: 'face-choices' });
            const caption = h('div', { class: 'mid-t', 'aria-live': 'polite' });
            const pressed = (b,yes) => b.setAttribute('aria-pressed',String(yes));
            const paint = () => {
              preview.innerHTML = portrait(current);
              caption.textContent = names[active] + ' · ' + labels[active][current[active]];
              [...tabs.children].forEach((b,i) => pressed(b,i === active));
              [...choices.children].forEach((b,v) => pressed(b,current[active] === v));
            };
            function select(i) {
              active = i;
              choices.replaceChildren(...range(labels[i].length).map(v => {
                const part = layer(i,v,current[6]);
                return btn(part ? h('span', { html: svg(i === 7 ? detailBoxes[v] : boxes[i],part) }) : 'Нет', () => { current[i] = v; paint(); },
                  'paper', { title: labels[i][v], 'aria-label': labels[i][v] });
              }));
              paint();
            }
            tabs.append(...indices.map(i => btn(names[i], () => select(i), 'small paper')));
            select(0);
            api.show([h('div', { class: 'face-builder' }, preview, h('section', { class: 'card stack' }, tabs, caption, choices,
              btn('Сравнить портреты', () => compare(current), 'big')))], turn(describe ? 'Художник слушает свидетеля' : 'Собирает портрет'));
          }
          function compare(current) {
            const hits = indices.filter(i => target[i] === current[i]).length;
            const points = hits + (hits === n ? 2 : 0);
            if (points) { api.score(ti,points); sfx.ok(); } else sfx.bad();
            api.show([h('div', { class: 'face-pair' }, [target,current].map((a,i) =>
              h('div', { class: 'center' }, h('b', null, i ? 'Ваш портрет' : 'Оригинал'), face(a)))),
              h('div', { class: 'card center' }, h('div', { class: 'mid-t' }, hits + ' из ' + n + (hits === n ? ' · Бонус +2' : '') + ' · Всего +' + pts(points)),
                h('div', { class: 'rule-words' }, indices.map(i => h('span', { class: target[i] === current[i] ? 'hit' : 'miss' },
                  target[i] === current[i] ? '✓ ' + names[i] : '× ' + names[i] + ' · ' + labels[i][target[i]])))),
              btn(last ? 'Итоги' : 'Дальше', next, 'big')], turn('Сходство'));
          }
        }
      });
    }
  });
}
