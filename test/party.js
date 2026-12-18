const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const { loadData } = require('../tools/check_cards');
const { data } = loadData();
for (const set of [data.hundred, data.auction]) {
  assert.equal(new Set(set.map(c => c.q)).size, set.length);
  assert.ok(set.length >= 160);
  for (const c of set) {
    if (c.a) {
      assert.equal(c.a.length,6);
      assert.equal(new Set(c.a.map(s => s.trim().toLowerCase())).size,6);
      assert.ok(c.a.every(s => s.trim()));
    } else assert.ok(c.examples.split(', ').length >= 3);
  }
}
assert.equal(new Set(data.racks).size, data.racks.length);
assert.ok(data.racks.length >= 295);
for (const rack of data.racks) {
  assert.equal(rack,[...rack].sort().join(''));
  const count = data.letterWords.filter(w => {
    let i = -1;
    return w.length < rack.length && [...w].sort().every(c => (i = rack.indexOf(c,i+1)) >= 0);
  }).length;
  assert.ok(count >= 16,rack);
}
console.log('Проверено карточек:', data.hundred.length + data.auction.length, 'наборов букв:', data.racks.length);

// Проверяем каждое правило через его настоящую игровую сцену, подменяя только DOM и колоду.
function checkGenerators() {
  const decks = {};
  const sandbox = {
    DATA: data,
    makeDeck(name, cards) {
      return decks[name] = { cards, draw() { return this.target; } };
    },
    registerGame(game) { decks[game.id].game = game; },
    range: n => Array.from({length:n}, (_,i) => i),
    shuffle: a => a.slice().reverse(), pick: a => a[0], sample: (a,n) => a.slice(0,n),
    rotate: (_,n,fn) => fn(0,1,1,()=>{},true),
    h: (tag,props,...children) => ({
      tag, props, children, prepend(el) { children.unshift(el); }, replaceChildren(...els) { children.splice(0,children.length,...els); }
    }),
    btn: (text,click) => ({text,click}),
    choiceRound(_, opts) {
      const groups = opts.title.children[0].map(card => card.children[1].children.map(span => span.children[0]));
      assert.ok(groups.every(list => list.length === 3));
      const matches = opts.items.filter(item => {
        const {test} = decks.rule.cards.find(r => r.q === item.t);
        return groups[0].every(test) && !groups[1].some(test);
      });
      assert.equal(opts.items.length,4);
      assert.equal(matches.length,1);
      assert.ok(matches[0].ok);
    }
  };
  for (const file of ['g54_rule','g55_portrait']) {
    const source = require('node:fs').readFileSync(path.resolve(__dirname,'../src/games/'+file+'.js'),'utf8');
    require('node:vm').runInNewContext(source,sandbox);
  }
  for (const card of decks.rule.cards) {
    decks.rule.target = card;
    decks.rule.game.start({opts:{},show(nodes) { nodes.at(-1).click(); }});
  }
  const faces = decks.portrait.cards;
  assert.equal(new Set(faces.map(c => c.id)).size,4096);
  for (const n of [4,6,8]) {
    assert.equal(new Set(faces.map(c => c.face.slice(0,n).join(''))).size,4096);
    for (let i = 0; i < n; i++) {
      const counts = Array(i < 4 ? 8 : 6).fill(0);
      for (const {face} of faces) counts[face[i]]++;
      assert.ok(Math.max(...counts) - Math.min(...counts) <= 32);
    }
  }
  console.log(decks.rule.cards.length, 'однозначных правил,', faces.length, 'различных лиц на каждом уровне');
}
checkGenerators();

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const p = await browser.newPage({ reducedMotion: 'reduce' });
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(4000);
    await p.goto('file://' + path.resolve(__dirname, '../index.html'));
    await p.addStyleTag({ content: '.conf{display:none}' });
    const stage = p.locator('.stage');
    const click = name => stage.getByRole('button', { name, exact: typeof name === 'string' }).click();
    const start = (id,n = 1,options = {}) => p.evaluate(([id,n,options]) => {
      const game = G.games.find(g => g.id === id);
      startSession(game, range(n).map(i => ({ name: 'Команда ' + (i+1), color: TEAM_COLORS[i] })),
        { ...Object.fromEntries(game.opts.map(o => [o.key,o.def])), rounds: 1, ...options });
    }, [id,n,options]);
    const scores = () => p.evaluate(() => G.api.teams.map(t => t.score));
    const fit = async name => {
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),name);
      if (process.env.PARTY_SHOTS) await p.screenshot({path:'/tmp/party-'+name+'-'+p.viewportSize().width+'.png',fullPage:true});
    };
    for (const width of [375,1280]) {
      await p.setViewportSize({width,height:width===375 ? 667 : 800});
      await start('hundred');
      await fit('hundred');
      await stage.locator('summary').click();
      await stage.locator('input').first().fill(await p.evaluate(() => LAST.item.a[0].toLowerCase()));
      await click('Открыть табло');
      const rows = stage.locator('.hundred-grid button');
      assert.equal(await rows.first().getAttribute("aria-pressed"),"true");
      for (let i=1;i<3;i++) await rows.nth(i).click();
      assert.ok(await rows.nth(3).isDisabled());
      await click(/^Засчитать/);
      assert.deepEqual(await scores(),[72]);
      await click('Итоги');
      await start('auction',3);
      await click('2'); await click('Назову 4'); await click('Пас'); await click('Пас');
      await click('Начать отсчёт'); await fit('auction');
      for (let i=0;i<4;i++) await click('+1 ответ');
      await click('−1'); await click('+1'); await click(/^Подтвердить/);
      assert.deepEqual(await scores(),[0,4,0]);
      await click('Итоги');
      await start('rule');
      await stage.locator('input').fill('ёжик');
      await click('Проверить');
      await fit('rule');
      await click(/^Выбрать правило/);
      const answer = await p.evaluate(() => LAST.item.q);
      await stage.getByText(answer,{exact:true}).click();
      assert.deepEqual(await scores(),[5]);
      await click('Итоги');
      await start('portrait',1,{parts:8,mode:'describe'});
      await click('Показать лицо');
      const face = await p.evaluate(() => LAST.item.face);
      await click('Запомнил');
      await fit('portrait');
      for (let i=0;i<8;i++) {
        await stage.locator('.face-tabs button').nth(i).click();
        await stage.locator('.face-choices button').nth(face[i]).click();
      }
      await click('Сравнить портреты');
      assert.deepEqual(await scores(),[10]);
      await fit('pair'); await click('Итоги');
      await start('duel',2);
      const [word,other] = await p.evaluate(() => {
        const rack = LAST.item;
        const w = DATA.letterWords.find(x => [...x].every(c => x.split(c).length <= rack.split(c).length));
        return [w, [...rack].reverse().join('')];
      });
      for (let i=0;i<2;i++) {
        assert.equal(await stage.locator('input').count(),0);
        await click('Открыть буквы');
        assert.equal(await stage.locator('.rule-words span').count(),0);
        await fit('duel');
        for (const w of [word,word,other]) {
          await stage.locator('input').fill(w);
          await click('Зачесть');
        }
        assert.equal(await stage.locator('.rule-words span').count(),2);
        await click('Завершить ход');
      }
      await click(other); await click('Подсчитать очки');
      assert.deepEqual(await scores(),Array(2).fill(word.length + other.length - 4));
      await click('Итоги');
      console.log(width,'пять игр, ходы и очки OK');
    }
    await start('auction',2,{time:0.1});
    await click('2'); await click('Пас'); await click('Начать отсчёт'); await click(/^Подтвердить/);
    assert.deepEqual(await scores(),[-1,0]);
    await start('duel',1,{time:0.1});
    await click('Открыть буквы'); await click('Итоги');
    await start('portrait',1,{time:0.1});
    await click('Показать лицо'); await click('Сравнить портреты');
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
