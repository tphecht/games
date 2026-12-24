// Dragonmoon's screens: starting a clan, camp, map, missions, dragon cards, building, treasure and the new moon.
// The rules are in clan.js. Every screen is drawn from the saved clan, so closing the page loses nothing.
(() => {
  const C = window.Clan, { ICONS, TREASURE } = window.Icons;
  const $ = id => document.getElementById(id);
  const main = $('page'), over = $('over');
  const SAVE = ['violet', 'dragon-clan'];
  // The save: { version, clan, legends: [{ name, home, moon, shards, end, size }] }
  let save = { version: 1, clan: null, legends: [] };
  let s = null;            // the clan being played
  let view = 'title';      // which screen shows
  let draft = null;        // a clan that is being started
  let asking = null;       // the choice in a mission that needs somebody to try it
  let sending = null;      // the mission a party is being chosen for

  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const curl = x => x.replace(/(^|[\s(*])&quot;/g, '$1“').replace(/&quot;/g, '”').replace(/(^|[\s(“*])'(?=\w)/g, '$1‘').replace(/'/g, '’');
  const prose = x => curl(esc(x)).replace(/\*(.+?)\*/g, '<em>$1</em>');
  const store = () => { save.clan = s; GameProgress.save(...SAVE, save); };
  const pose = (d, p, extra = '') => `<dragon-pic genes="${d.g}" pose="${p}" ${C.isYoung(d) ? 'young' : ''} ${extra}></dragon-pic>`;
  const face = d => `<span class="face">${pose(d, 'face')}</span>`;
  const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
  const chipSaid = t => t.replace(/^\+(?=\d)/, 'You get ').replace(/^−(?=\d)/, 'You lose ');
  const chip = ([icon, text, extra]) => `<li ${said(chipSaid(text))}>${icon === 'item' && extra ? TREASURE[extra] : ICONS[icon] || ICONS.star}<span>${curl(esc(text))}</span></li>`;
  const age = d => { const y = Math.floor(d.a / 12), m = d.a % 12; return y ? `${many(y, 'year')}${m ? `, ${many(m, 'moon')}` : ''}` : many(d.a, 'moon'); };
  const kind = d => d.i === s?.leader ? 'Leader' : { hatchling: 'Hatchling', fledgling: 'Fledgling', grown: 'Clan dragon', elder: 'Elder' }[C.stage(d)];
  const cap = x => x[0].toUpperCase() + x.slice(1);

  // Words the narrator reads out loud, if they are not simply the words on the page. See ../voice/reader.js.
  const said = text => `data-say="${esc(text)}"`;

  // read: which part of the page the narrator reads. A page that is only drawn again (keep) is not read twice.
  function show(html, where = '', { back = false, stores = false, keep = false, read = keep ? null : '#page' } = {}) {
    main.innerHTML = html;
    main.className = view;
    $('where').textContent = where;
    $('back').hidden = !back;
    drawStores(stores);
    if (!keep) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
    fit();
    if (read) Reader.read(document.querySelector(read) || main); else Reader.stop();
  }
  function drawStores(on = !$('stores').hidden) {
    $('stores').hidden = !on;
    if (on) $('stores').innerHTML = [['food', s.food, 'food'], ['herbs', s.herbs, 'herbs'], ['gems', s.gems, 'gems'], ['fame', s.fame, 'fame']].map(([k, n, name]) => `<span title="${cap(name)}">${ICONS[k]}<b>${n}</b><span class="hide">${name}</span></span>`).join('');
  }

  // Pictures of places are 1280 wide, and everything standing in one is sized to match.
  function fit() {
    for (const w of main.querySelectorAll('.world')) w.style.setProperty('--w', w.clientWidth / 1280);
  }
  addEventListener('resize', fit);
  const thingPic = (name, k) => `<img src="pics/${name}.webp" alt="" onload="this.style.width='calc(var(--w) * ${k} * '+this.naturalWidth+'px)'">`;

  // ---------- Title and starting a clan ----------
  function title() {
    view = 'title';
    show(`<img class="cover" src="pics/title.webp" alt="Dragons gather on a rock in front of a huge full moon.">
      <div class="words"><h1>Dragonmoon</h1><p data-say>Lead a clan of dragons. Send them on missions, raise their hatchlings, and find what fell from the sky.</p>
      <div class="row">${s ? `<button class="go" data-do="camp">Go on with the ${C.clanName(s)} Clan</button>` : '<button class="go" data-do="begin">Start a clan</button>'}</div></div>`);
  }
  function begin() {
    view = 'begin';
    draft = { step: 0, name: [C.rnd(12), C.rnd(12)], home: null, chosen: [], pool: [] };
    beginStep();
  }
  function newPool() {
    const names = draft.chosen.map(d => d.n);
    draft.pool = [];
    for (let i = 0; i < (draft.step === 2 ? 4 : 8); i++) {
      const d = C.stranger({ ds: [] }, i < 5 ? (i + draft.turn) % 5 : -1, [...names, ...draft.pool.map(p => p.n)]);
      if (draft.step === 2) d.s[C.rnd(4)]++;
      draft.pool.push(d);
    }
    draft.turn += 3;
  }
  function beginStep() {
    draft.turn ??= C.rnd(5);
    const steps = [
      () => `<div class="tale"><p data-say>Long ago, two moons shone over the Shardlands. The small one was called the Dragonmoon, and it gave every dragon its breath.</p><p data-say>Then it broke. Five shards fell, and nobody has ever found them.</p><p data-say>Tonight, five dragons without a home are standing around one small fire. They need a name. They need a leader. They need you.</p></div>
        <h1 data-say>Name your clan</h1><div class="namebox"><p class="bigname" data-say>The ${C.CLAN_A[draft.name[0]]}${C.CLAN_B[draft.name[1]]} Clan</p></div>
        <div class="halves">${[C.CLAN_A, C.CLAN_B].map((list, half) => `<div role="group" aria-label="${half ? 'Second' : 'First'} half of the name">${list.map((w, i) => `<button class="tag" aria-pressed="${draft.name[half] === i}" data-half="${half}" data-word="${i}">${half ? '-' + w : w}</button>`).join('')}</div>`).join('')}</div>
        <button class="go" data-do="nextstep">That is our name</button>`,
      () => `<h1 data-say>Where will you live?</h1><div class="homes">${Object.entries(C.HOMES).map(([id, [name, text]]) => `<button class="place" data-home="${id}" ${said(`${name}. ${text}`)}><img src="pics/camp_${id}_spring.webp" alt=""><b>${name}</b><span>${text}</span></button>`).join('')}</div>`,
      () => `<h1 data-say>Who will lead?</h1><div class="pool">${draft.pool.map((d, i) => dragonPick(d, i)).join('')}</div><button class="go quiet" data-do="reroll">Show me others</button>`,
      () => `<h1 data-say>Choose four more dragons</h1><p ${said(`${C.shortName(draft.chosen[0])} looks around the fire. A clan needs all kinds of strengths.`)}>${C.shortName(draft.chosen[0])} looks around the fire. A clan needs all kinds of strengths. ${draft.picked.length ? `You have chosen ${draft.picked.length}.` : ''}</p><div class="pool">${draft.pool.map((d, i) => dragonPick(d, i, draft.picked.includes(i))).join('')}</div>
        <div class="row"><button class="go" data-do="found" ${draft.picked.length === 4 ? '' : 'disabled'}>Start the clan</button><button class="go quiet" data-do="reroll">Show me others</button></div>`,
    ];
    show(`<div class="wide">${steps[draft.step]()}</div>`, 'A new clan', { keep: draft.stay, read: draft.stay ? draft.step ? null : '.namebox' : '#page' });
    draft.stay = false;
  }
  const statRow = d => `<span class="stats">${C.STATS.map(k => `<span title="${C.STAT_NAMES[k]}">${ICONS[k]}<b>${C.stat(d, k)}</b></span>`).join('')}</span>`;
  const breathTag = d => `<span class="breath">${ICONS[C.breathOf(d)]}${cap(C.breathOf(d))}</span>`;
  const dragonPick = (d, i, on) => `<button class="pick" data-pool="${i}" ${said(`${C.fullName(d)}. ${cap(C.trait(d))}. ${cap(C.breathOf(d))} breath.`)} ${on === undefined ? '' : `aria-pressed="${on}"`}><span class="stand">${pose(d, 'sit')}</span><b>${C.fullName(d)}</b><span class="small">${cap(C.trait(d))} ${breathTag(d)}</span>${statRow(d)}</button>`;

  // ---------- Camp ----------
  const THINGS = { den: [15, 60, .62], tower: [86, 59, .5], larder: [35, 57, .42], cradle: [66, 58, .5], hearth: [50, 66, .5], ring: [84, 71, .46], garden: [11, 76, .5], vault: [91, 87, .5] };
  const SPOTS = [[37, 75], [61, 75], [21, 70], [76, 71], [49, 80], [26, 80], [72, 80], [49, 67], [63, 66], [35, 65], [12, 78]];
  const scale = y => .33 + (y - 55) * .0082;
  function waiting() { return s.ds.filter(d => d.name || d.need || d.u); }
  function advice() {
    const w = waiting(), ready = s.ds.filter(C.canGo).length;
    if (w.length) return w[0].name ? 'A hatchling needs a name. Tap the glowing dragon.' : `${C.shortName(w[0])} has grown stronger. Tap the glowing dragon.`;
    if (s.hungry) return 'Everybody is hungry. A hunting trip would help.';
    const quest = Object.keys(C.REGIONS).find(r => C.questReady(s, r));
    if (quest && ready > 1) return quest === 'starwell' ? 'The five shards are singing. Look at the map.' : 'There is news of a moonshard! Look at the map.';
    if (ready > 1 && s.board.length) return s.moon || s.ds.some(d => d.o) ? `${ready} dragons are ready for a mission.` : 'Open the map, and send your dragons on their first mission.';
    const buy = Object.keys(C.UPGRADES).find(k => C.upgradeCost(s, k) <= s.gems);
    if (buy) return 'You have enough gems to build something.';
    return 'Your dragons have done enough. Rest until the next moon.';
  }
  function campSpots() {
    // Everyone keeps to their own place for the moon, and moves when it changes.
    const poses = d => d.h ? 'curl' : C.stage(d) === 'elder' ? 'lie' : ['stand', 'sit', 'lie', 'proud', 'sit', 'curl', 'stand'][(d.i * 5 + s.moon * 3) % 7];
    // A big clan does not all fit, so the ones with something to say come first.
    const busy = waiting(), rest = s.ds.filter(d => !busy.includes(d));
    return [...busy, ...rest].slice(0, SPOTS.length).map((d, i) => { const spot = SPOTS[(i * 5 + s.moon * 2) % (s.ds.length > 7 ? SPOTS.length : 7)]; return { d, spot, pose: poses(d), flip: spot[0] > 52 !== ((d.i + s.moon) % 4 === 0) }; });
  }
  const small = d => C.stage(d) === 'hatchling' ? .5 : C.stage(d) === 'fledgling' ? .72 : 1;
  function camp() {
    view = 'camp';
    if (s.news) return moon();
    if (s.trip) return s.trip.over ? tripOver() : trip();
    const busy = waiting(), ready = s.ds.filter(C.canGo).length > 1 && s.board.length, season = C.season(s);
    const taken = new Set();
    const spots = campSpots().map(x => { // two dragons never share a place
      let { spot } = x;
      if (taken.has(spot.join())) spot = SPOTS.find(p => !taken.has(p.join())) || spot;
      taken.add(spot.join());
      return { ...x, spot };
    });
    const things = Object.entries(THINGS).filter(([k]) => s.up[k]).map(([k, [x, y, z]]) => `<button class="thing" data-do="build" aria-label="${C.UPGRADES[k][0]}" style="left:${x}%;top:${y}%;z-index:${Math.round(y * 10) - 5}">${thingPic(`${k}_${s.up[k]}`, z)}</button>`).join('')
      + s.eggs.map((e, i) => `<span class="thing" style="left:${64.5 + i * 4}%;top:${57 - i * .3}%;z-index:${578 + i}">${thingPic(`egg_only_${e.g[1] % 3 + 1}`, .5)}</span>`).join('');
    const moonlight = { sky: '<i class="second-moon"></i>', clan: '<i class="moonlamp" style="left:50%;top:50%"></i>', all: '<i class="moonlamp" style="left:50%;top:50%"></i>' }[s.end] || '';
    show(`<div class="stage"><div class="world"><img class="bg" src="pics/camp_${s.home}_${season}.webp" alt="">${moonlight}${things}
      ${spots.map(({ d, spot: [x, y], pose: p, flip }) => `<button class="who ${busy.includes(d) ? 'glow' : ''}" aria-label="${C.shortName(d)}" data-who="${d.i}" style="left:${x}%;top:${y}%;z-index:${Math.round(y * 10)};--k:calc(var(--w) * ${(scale(y) * small(d)).toFixed(3)})">${pose(d, p, flip ? 'class="flip"' : '')}</button><span class="name ${busy.includes(d) ? 'lit' : ''}" style="left:${x}%;top:${y}%">${C.shortName(d)}</span>`).join('')}</div></div>
      <div class="people minis">${s.ds.map(d => `<button class="mini ${busy.includes(d) ? 'glow' : ''}" data-who="${d.i}">${face(d)}<span><b>${C.shortName(d)}</b><small>${state(d)}</small></span></button>`).join('')}</div>
      <div class="deck"><p class="advice" data-say>${curl(esc(advice()))}</p><nav>
        <button class="go ${ready && !busy.length ? '' : 'quiet'}" data-do="map">${ICONS.map}<span>Map</span></button>
        <button class="go quiet" data-do="clan">${ICONS.dragon}<span>Clan</span></button>
        <button class="go quiet" data-do="build">${ICONS.build}<span>Build</span></button>
        <button class="go quiet" data-do="treasure">${ICONS.item}<span>Treasure</span></button>
        <button class="go ${ready || busy.length ? 'quiet' : ''}" data-do="moon">${ICONS.moon}<span>Next moon</span></button></nav></div>`,
    `${C.clanName(s)} Clan`, { stores: true });
  }

  // ---------- Dragon card ----------
  function deeds(d) {
    const word = ([m, code, x]) => ({
      first: 'Stood at the first fire', found: 'Joined the clan', hatched: 'Hatched in camp', mate: `Shares a nest with ${C.NAMES[x]}`, power: `Learned ${C.POWERS[x]?.[0]}`, named: `Earned the name ${C.TITLES[x]?.[1]}`,
      shard: `Brought home the ${C.QUESTS[x]?.shard.toLowerCase()}`, games: 'Shone at the Moon Games', moon: 'Mended the Dragonmoon', lead: 'Became leader' })[code];
    return d.log.map(l => [l[0], word(l)]).filter(l => l[1]).map(([m, t]) => `<li><span>Moon ${m + 1}</span> ${esc(t)}</li>`).join('');
  }
  function thought(d) {
    const list = window.THOUGHTS[d.h ? 'hurt' : C.stage(d) === 'grown' ? C.trait(d) : C.stage(d) === 'fledgling' ? 'young' : C.stage(d)];
    return C.fill(list[(d.i + s.moon) % list.length], s, { a: d, v: 'salt' });
  }
  function card(d) {
    if (d.name) {
      d.offer ??= [C.freeName(s), C.freeName(s), C.freeName(s), C.freeName(s)].filter((x, i, a) => a.indexOf(x) === i);
      const from = (d.p || []).map(i => C.byId(s, i)).filter(Boolean);
      return sheet(`<div class="hello"><span class="stand">${pose(d, 'sit')}</span><h2 data-say>What is the little one’s name?</h2>${from.length === 2 ? `<p data-say>${C.shortName(from[0])} and ${C.shortName(from[1])} cannot stop smiling.</p>` : ''}
        <div class="row">${[d.n, ...d.offer].filter((x, i, a) => a.indexOf(x) === i).map(n => `<button class="go" data-naming="${n}" data-of="${d.i}" data-say>${C.NAMES[n]}</button>`).join('')}</div><button class="go quiet" data-do="morenames" data-of="${d.i}">More names</button></div>`, 'Naming', true);
    }
    if (d.need) {
      return sheet(`<div class="hello"><span class="stand">${pose(d, 'proud')}</span><h2 data-say>${C.shortName(d)} has earned a second name</h2><p data-say>The whole clan stands in a ring. What will you call out?</p>
        <div class="row">${d.need.map(t => `<button class="go" data-earn="${t}" data-of="${d.i}" data-say>${C.shortName(d)} ${C.TITLES[t][1]}</button>`).join('')}</div></div>`, 'A second name', true);
    }
    let up = '';
    if (d.u) {
      const { power, list } = C.growChoices(d);
      up = `<section class="grow"><h3 data-say>${C.shortName(d)} has grown stronger! Choose ${power ? 'a power' : 'what to train'}.</h3><div class="options">${list.map(k => `<button data-grow="${k}" data-of="${d.i}" ${said(power ? `${C.POWERS[k][0]}. ${C.POWERS[k][1].replace('+', 'Plus ')}` : C.STAT_NAMES[k])}>${power ? `<b>${C.POWERS[k][0]}</b><span>${C.POWERS[k][1]}</span>` : `${ICONS[k]}<b>${C.STAT_NAMES[k]}</b><span>${C.stat(d, k)} to ${C.stat(d, k) + 1}</span>`}</button>`).join('')}</div></section>`;
    }
    const pals = s.ds.filter(o => o !== d).map(o => [o, C.bond(s, d, o)]).filter(x => x[1] >= 4 || x[1] <= -2).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const mate = d.m && C.byId(s, d.m), parents = (d.p || []).map(i => C.byId(s, i)).filter(Boolean), young = s.ds.filter(o => (o.p || []).includes(d.i));
    const family = [mate && ['Shares a nest with', mate], ...parents.map(p => ['Hatched by', p]), ...young.map(y => ['Raised', y])].filter(Boolean);
    const link = (o, text) => `<button class="mini" data-who="${o.i}">${face(o)}<span><b>${C.shortName(o)}</b><small>${text}</small></span></button>`;
    sheet(`${up}<div class="dragoncard"><div class="portrait" style="background-image:url(pics/camp_${s.home}_${C.season(s)}.webp)">${pose(d, 'face')}</div>
      <div class="about"><p class="line">${kind(d)}. ${age(d)} old. ${cap(C.trait(d))}. ${breathTag(d)} breath.</p><blockquote ${said(thought(d))}>${prose(`"${thought(d)}"`)}</blockquote>
      <div class="bars">${C.STATS.map(k => `<div>${ICONS[k]}<span>${C.STAT_NAMES[k]}</span><i style="--n:${Math.min(100, C.stat(d, k) * 6.5)}%"></i><b>${C.stat(d, k)}</b></div>`).join('')}</div>
      <p class="line">Level ${d.l}${d.l < 12 ? `. ${C.xpNeeded(d) - d.x} more to learn before the next.` : ', as strong as a dragon can be.'}</p>
      ${d.h ? `<p class="line hurtline">${ICONS.hurt} Hurt for ${many(d.h, 'more moon')}. <button class="go quiet" data-do="heal" data-of="${d.i}" ${s.herbs < 3 ? 'disabled' : ''}>Heal with 3 herbs</button></p>` : ''}</div></div>
      ${d.pw.length ? `<section><h3>Powers</h3><ul class="powers">${d.pw.map(p => `<li><b>${C.POWERS[p][0]}</b> ${C.POWERS[p][1]}</li>`).join('')}</ul></section>` : ''}
      <section><h3>Treasure</h3><div class="row middle">${d.w ? `<span class="worn">${TREASURE[d.w]}<span><b>${esc(C.ITEMS[d.w][0])}</b><small>${gives(d.w)}</small></span></span>` : '<span>Wearing nothing yet.</span>'}${s.items.length || d.w ? `<button class="go quiet" data-do="dress" data-of="${d.i}">${d.w ? 'Change' : 'Choose a treasure'}</button>` : ''}</div></section>
      ${family.length ? `<section><h3>Family</h3><div class="minis">${family.map(([t, o]) => link(o, t)).join('')}</div></section>` : ''}
      ${pals.length ? `<section><h3>Friends and rivals</h3><div class="minis">${pals.map(([o, v]) => link(o, C.feeling(v))).join('')}</div></section>` : ''}
      <section><h3>Story so far</h3><ul class="deeds">${deeds(d)}</ul></section>
      ${d.i !== s.leader && C.stage(d) === 'grown' ? `<div class="row"><button class="go quiet" data-do="lead" data-of="${d.i}">Make ${C.shortName(d)} the leader</button></div>` : ''}`, C.fullName(d));
  }
  const gives = i => { const g = C.ITEMS[i][1]; return g.breath ? `Gives ${g.breath} breath` : Object.keys(g).length === 4 ? `+${g.might} to everything` : Object.entries(g).map(([k, n]) => `+${n} ${C.STAT_NAMES[k]}`).join(', '); };
  function dress(d) {
    sheet(`<div class="wares">${s.items.map(i => `<button data-wear="${i}" data-of="${d.i}" ${said(C.ITEMS[i][0])}>${TREASURE[i]}<b>${esc(C.ITEMS[i][0])}</b><span>${gives(i)}</span></button>`).join('')}${d.w ? `<button data-wear="" data-of="${d.i}"><b>Nothing</b><span>Put the ${esc(C.ITEMS[d.w][0].toLowerCase())} back</span></button>` : ''}</div>`, `What will ${C.shortName(d)} wear?`);
  }

  // ---------- Clan, building and treasure ----------
  function state(d) { return d.name ? 'Needs a name' : d.need ? 'Has earned a name' : d.u ? 'Has grown stronger' : d.h ? 'Hurt' : d.o ? 'Has been on a mission' : C.stage(d) === 'hatchling' ? 'Too young for missions' : C.stage(d) === 'elder' ? 'Tells good stories' : 'Ready'; }
  function clan() {
    view = 'clan';
    const list = [...s.ds].sort((a, b) => (b.i === s.leader) - (a.i === s.leader) || b.a - a.a);
    show(`<div class="wide"><h1>The ${C.clanName(s)} Clan</h1><p>${cap(C.season(s))}, moon ${s.moon + 1}. ${many(s.ds.length, 'dragon')}, with room for ${C.room(s)}. ${C.rank(s)}.</p>
      <div class="roster">${list.map(d => `<button class="member ${d.name || d.need || d.u ? 'glow' : ''}" data-who="${d.i}">${face(d)}<span><b>${C.fullName(d)}</b><small>${kind(d)}, level ${d.l}</small>${statRow(d)}<small>${state(d)}</small></span></button>`).join('')}</div>
      <h2>Other clans</h2><div class="rivals">${Object.entries(C.RIVALS).map(([k, [name]]) => { const v = s.like[k]; return `<div><b>${name} Clan</b><span>${v >= 5 ? 'Close friends' : v >= 2 ? 'Friendly' : v > -2 ? 'Not sure about us' : v > -4 ? 'Annoyed with us' : 'Very angry with us'}</span></div>`; }).join('')}</div>
      ${s.left.length ? `<h2>On the Quiet Isles</h2><div class="minis">${s.left.map(([n, t, g]) => `<span class="mini"><span class="face"><dragon-pic genes="${g}" pose="face"></dragon-pic></span><span><b>${C.fullName({ n, t })}</b></span></span>`).join('')}</div>` : ''}
      ${save.legends.length ? `<h2>Clans of long ago</h2><ul class="deeds">${save.legends.map(l => `<li>The ${C.CLAN_A[l.name[0]]}${C.CLAN_B[l.name[1]]} Clan: ${many(l.moon + 1, 'moon')}, ${many(l.shards, 'shard')} found${l.end ? ', and the Dragonmoon mended' : ''}</li>`).join('')}</ul>` : ''}
      <div class="row"><button class="go quiet" data-do="askrestart">Start a new clan</button></div></div>`, 'Clan', { back: true, stores: true });
  }
  function build() {
    view = 'build';
    show(`<div class="wide"><h1 data-say>Build up the camp</h1><p data-say>You have ${many(s.gems, 'gem')}.</p><div class="builds">${Object.entries(C.UPGRADES).map(([k, [name, does]]) => {
      const n = s.up[k], cost = C.upgradeCost(s, k), full = cost === undefined;
      return `<div class="work ${n ? '' : 'none'}" ${said(`${name}. ${full ? 'As good as it gets' : does[n]}.`)}><div class="pic"><img src="pics/${k}_${Math.min(3, n + 1)}.webp" alt=""></div><h3>${name} <span class="pips" aria-label="Level ${n} of 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span></h3>
        ${n ? `<p>Now: ${does[n - 1]}</p>` : ''}${full ? '<p><b>As good as it gets</b></p>' : `<p><b>${n ? 'Next' : 'New'}:</b> ${does[n]}</p><button class="go ${s.gems < cost ? 'quiet' : ''}" data-build="${k}" ${s.gems < cost ? 'disabled' : ''}>${ICONS.gems} ${s.gems < cost ? `Needs ${cost}` : `Build for ${cost}`}</button>`}</div>`;
    }).join('')}</div></div>`, 'Build', { back: true, stores: true });
  }
  function treasure() {
    view = 'treasure';
    const worn = s.ds.filter(d => d.w).map(d => [d.w, d]), all = [...s.items.map(i => [i]), ...worn];
    show(`<div class="wide"><h1 data-say>Moonshards</h1><div class="shards">${C.SHARDS.map(r => { const has = s.shards.includes(r); return `<div class="${has ? 'has' : ''}" style="--c:${{ woods: '#4fae5a', coast: '#3a8ad0', cliffs: '#b8c4d0', glass: '#f0f4ff', rift: '#e0482a' }[r]}">${ICONS.shard}<b>${has ? C.QUESTS[r].shard : '?'}</b><span>${has ? C.REGIONS[r].name : C.open(s, r) ? `Somewhere in ${C.REGIONS[r].name.replace('The', 'the')}` : 'Far away'}</span></div>`; }).join('')}</div>
      ${s.end ? `<p data-say>The Dragonmoon is whole again. ${{ sky: 'It shines in the sky, where everyone can see it.', clan: 'It lives with you, beside the hearth.', all: 'A piece of it shines in every camp in the Shardlands.' }[s.end]}</p>` : ''}
      <h1 data-say>Treasures</h1><p data-say>${all.length ? `You have found ${all.length} of ${Object.keys(C.ITEMS).length}. Each dragon can wear one.` : 'Nothing yet. Exploring missions are the best way to find treasure.'}</p>
      <div class="wares">${all.map(([i, d]) => `<button data-give="${i}" ${said(C.ITEMS[i][0])}>${TREASURE[i]}<b>${esc(C.ITEMS[i][0])}</b><span>${gives(i)}</span><small>${d ? `${C.shortName(d)} is wearing it` : 'In the vault'}</small></button>`).join('')}</div></div>`, 'Treasure', { back: true, stores: true });
  }
  function give(i) {
    const list = s.ds.filter(d => !['hatchling', 'elder'].includes(C.stage(d)));
    sheet(`<p class="line">${gives(i)}.</p><div class="minis">${list.map(d => `<button class="mini" data-wear="${i}" data-of="${d.i}" ${said(C.shortName(d))}>${face(d)}<span><b>${C.shortName(d)}</b>${statRow(d)}<small>${d.w ? `Wearing: ${esc(C.ITEMS[d.w][0].toLowerCase())}` : 'Wearing nothing'}</small></span></button>`).join('')}</div>`, `Who will wear the ${C.ITEMS[i][0].toLowerCase()}?`);
  }

  // ---------- Map ----------
  const danger = t => `<span class="danger" title="Danger">${'<i></i>'.repeat(t)}</span>`;
  function fameBar() {
    const next = C.RANKS.find(r => r[0] > s.fame), last = C.RANKS.filter(r => r[0] <= s.fame).pop(), land = next && Object.values(C.REGIONS).find(p => p.fame === next[0]);
    return `<div class="fame"><b>${ICONS.fame} ${last[1]}</b><i style="--n:${next ? (s.fame - last[0]) / (next[0] - last[0]) * 100 : 100}%"></i><span>${next ? `${next[0] - s.fame} more fame ${land ? `opens ${land.name.replace('The', 'the')}` : `makes us ${next[1].toLowerCase()}`}` : 'Every dragon in the Shardlands knows our name'}</span></div>`;
  }
  function map() {
    view = 'map';
    const ready = s.ds.filter(C.canGo).length, quests = Object.keys(C.REGIONS).filter(r => C.questReady(s, r));
    const jobs = [
      ...quests.map(r => ({ r, k: 'quest', name: C.QUESTS[r].name, text: C.QUESTS[r].about, pic: C.REGIONS[r].pic })),
      ...s.board.map(b => b.k === 'games' ? { ...b, name: 'The Moon Games', text: 'All the clans meet, once a year, to find out who is best.', pic: 'games' } : { ...b, name: C.KINDS[b.k][0], text: C.KINDS[b.k][1], pic: C.REGIONS[b.r].pic }),
    ];
    const pins = Object.entries(C.REGIONS).filter(([r]) => r !== 'starwell' || C.open(s, r)).map(([r, p]) => {
      const n = jobs.filter(j => j.r === r).length, open = C.open(s, r);
      return `<button class="pin ${open ? '' : 'shut'} ${quests.includes(r) ? 'glow' : ''}" style="left:${p.at[0]}%;top:${p.at[1]}%" data-region="${r}"><b>${p.name}</b><span>${!open ? `Needs ${p.fame} fame` : n ? many(n, 'mission') : 'Quiet this moon'}</span></button>`;
    }).join('');
    show(`<div class="stage"><div class="world"><img class="bg" src="pics/map.webp" alt="A map of the Shardlands">${pins}</div></div>${fameBar()}
      <div class="jobs"><h2 data-say>This moon’s missions</h2>${ready < 2 ? '<p data-say>A mission needs two dragons, and yours have done enough. More missions will come with the next moon.</p>' : ''}
      ${jobs.map(j => `<button class="job ${j.k === 'quest' ? 'quest' : ''}" data-job="${j.r} ${j.k}" ${said(`${j.name}. ${C.REGIONS[j.r].name}. ${j.text}`)} ${ready < 2 ? 'disabled' : ''}><img src="pics/${j.pic}.webp" alt=""><span><b>${curl(esc(j.name))}</b><small>${C.REGIONS[j.r].name} ${danger(C.REGIONS[j.r].tier)}</small><span>${curl(esc(j.text))}</span></span></button>`).join('') || '<p data-say>Every mission is done. Rest until the next moon.</p>'}
      ${ready < 2 || !jobs.length ? `<button class="go" data-do="moon">${ICONS.moon} Next moon</button>` : ''}</div>`, 'Map', { back: true, stores: true });
  }
  function region(r) {
    const p = C.REGIONS[r], quest = C.QUESTS[r];
    if (!C.open(s, r)) return sheet(`<p data-say>Nobody there has heard of the ${C.clanName(s)} Clan yet. You have ${s.fame} fame, and you need ${p.fame}.</p><p data-say>Every mission brings some fame. Border patrols and rescues bring the most.</p>`, p.name);
    const has = s.shards.includes(r), n = Math.max(0, 3 - (s.scout[r] || 0));
    sheet(`<img class="wideimg" src="pics/${p.pic}.webp" alt=""><p data-say>${p.rival ? `The ${C.RIVALS[p.rival][0]} Clan lives here, too. ` : ''}${!quest || r === 'starwell' ? '' : has ? `You found the ${quest.shard.toLowerCase()} here.` : n ? `There are rumors of a moonshard. ${many(n, 'more mission')} here, and you will know where to look.` : 'You know where the moonshard is. It is time to go and get it.'}</p>`, p.name);
  }
  function gather() {
    view = 'party';
    const { r, k, who } = sending, list = s.ds.filter(d => !['hatchling', 'elder'].includes(C.stage(d))).sort((a, b) => C.canGo(b) - C.canGo(a) || b.l - a.l);
    const name = k === 'quest' ? C.QUESTS[r].name : k === 'games' ? 'The Moon Games' : C.KINDS[k][0];
    show(`<div class="wide"><h1 data-say>Who will go?</h1><p ${said(`Choose two to four dragons. ${k === 'quest' ? 'This is a dangerous one, so send your best.' : 'Anyone who tries something gets tired, so bring different strengths.'}`)}>${curl(name)}, ${C.REGIONS[r].name} ${danger(C.REGIONS[r].tier)} Choose two to four dragons. ${k === 'quest' ? 'This is a dangerous one, so send your best.' : 'Anyone who tries something gets tired, so bring different strengths.'}</p>
      <div class="roster">${list.map(d => { const can = C.canGo(d); return `<button class="member" data-join="${d.i}" aria-pressed="${who.includes(d.i)}" ${can ? '' : 'disabled'}>${face(d)}<span><b>${C.fullName(d)}</b>${statRow(d)}<small>${can ? `${breathTag(d)} Level ${d.l}${d.i === s.leader ? '. Leader, who helps everyone' : ''}` : state(d)}</small></span></button>`; }).join('')}</div>
      <div class="deck"><div class="row"><button class="go" data-do="set-off" ${who.length > 1 ? '' : 'disabled'}>Set off${who.length ? ` with ${who.length}` : ''}</button><button class="go quiet" data-do="auto">Choose for me</button><button class="go quiet" data-do="map">Back to the map</button></div></div></div>`, 'Choose a party', { back: true, keep: sending.stay });
    sending.stay = true;
  }

  // ---------- On a mission ----------
  function scenePicture(e, t, act) {
    const list = C.party(s), n = list.length;
    const spots = [[31, 97], [14, 93], [45, 89], [24, 84]];
    const row = list.map((d, i) => ({ d, at: spots[i] })).sort((a, b) => a.at[1] - b.at[1]);
    const air = ['drowned', 'serpent'].includes(e.pic);
    return `<div class="art"><div class="world"><img class="bg" src="pics/${e.pic}.webp" alt="">
      ${row.map(({ d, at: [x, y] }, i) => `<span class="who ${act?.a === d.i ? (act.won ? 'leap' : 'flop') : ''}" style="left:${x}%;top:${air ? y - 4 : y}%;z-index:${y};--k:calc(var(--w) * ${(.72 * small(d)).toFixed(2)})">${pose(d, air ? 'fly' : ['stand', 'proud', 'sit', 'stand'][i % 4])}</span>`).join('')}
      ${(t.cast.foe || []).map((g, i) => `<span class="who" style="left:${[70, 86][i]}%;top:${[90, 95][i]}%;z-index:${90 + i};--k:calc(var(--w) * ${[.66, .74][i]})"><dragon-pic genes="${g}" pose="${['proud', 'stand'][i]}" class="flip"></dragon-pic></span>`).join('')}
      ${act?.breath ? `<i class="blast ${e.picks[act.c].test}"></i>` : ''}</div></div>`;
  }
  const casting = t => ({ x: C.byId(s, t.cast.x), y: C.byId(s, t.cast.y), v: t.cast.v });
  function trip(fresh) {
    view = 'trip';
    const t = s.trip, e = C.SCENES[t.steps[t.at]], cast = casting(t), all = C.party(s), done = t.done;
    const text = x => prose(C.fill(x, s, cast));
    const where = t.k === 'quest' ? C.QUESTS[t.r].name : t.k === 'games' ? 'The Moon Games' : `${C.KINDS[t.k][0]}, ${C.REGIONS[t.r].name}`;
    const steps = `<p class="steps" aria-label="Part ${t.at + 1} of ${t.steps.length}">${t.steps.map((_, i) => `<i class="${i < t.at ? 'done' : i === t.at ? 'now' : ''}"></i>`).join('')}</p>`;
    const c0 = !done && e.picks[asking];
    let words, next, who = '';
    if (done) {
      const c = e.picks[done.c], a = C.byId(s, done.a), b = C.byId(s, done.b), side = done.won || !c.lose ? c.win : c.lose;
      words = `<p class="did">${text(c.label)}</p><p data-say>${prose(C.fill(side.text, s, { ...cast, a, b }))}</p>${done.won === 2 ? '' : `<p class="verdict ${done.won ? 'yes' : 'no'}" data-say>${done.won ? 'It worked!' : 'It did not work.'}</p>`}${done.lines.length ? `<ul class="chips">${done.lines.map(chip).join('')}</ul>` : ''}`;
      next = `<button class="go" data-do="onward">${t.at + 1 < t.steps.length ? 'Go on' : e.picks[done.c].test === 'end' || t.k === 'games' ? 'Go home' : 'Fly home'}</button>`;
    } else {
      words = e.text.split('\n').map(p => `<p data-say>${text(p)}</p>`).join('');
      const c = c0;
      if (c) {
        const able = C.BREATHS.includes(c.test) ? all.filter(d => C.hasBreath(d, c.test)) : all;
        who = `<div class="asking"><p>${ICONS[c.test] || ''}${text(c.label)}</p><b data-say>Who will ${c.test === 'end' ? 'speak' : 'try'}?</b><div class="tryers">${able.map(d => {
          const o = C.odds(s, d, c), test = C.STATS.includes(c.test);
          return `<button data-try="${d.i}" data-choice="${asking}" ${said([C.shortName(d), ...(c.test === 'end' ? [] : [C.oddsWord(o.p), ...o.why.map(cap)])].join('. '))}>${face(d)}<span><b>${C.shortName(d)}</b>${test ? `<span class="stat">${ICONS[c.test]}${C.stat(d, c.test)} <em class="odds o${Math.round(o.p * 4)}">${C.oddsWord(o.p)}</em></span>${o.why.length ? `<small>${esc(cap(o.why.join(', ')))}</small>` : ''}` : c.test === 'end' ? '' : '<em class="odds o4">Certain</em>'}</span></button>`;
        }).join('')}</div></div>`;
      }
      next = `<ul class="choices">${e.picks.map((c, i) => {
        const breath = C.BREATHS.includes(c.test), able = breath ? all.filter(d => C.hasBreath(d, c.test)) : all;
        return `<li><button class="choice ${breath ? 'magic' : ''}" aria-pressed="${asking === i}" data-choice="${i}" ${said(C.fill(c.label, s, cast) + (able.length ? '' : `. ${cap(c.test)} breath is needed`))} ${able.length ? '' : 'disabled'}>${ICONS[c.test] || ICONS.star}<span>${text(c.label)}<small>${breath ? `${cap(c.test)} breath${able.length ? '' : ' is needed'}` : c.test === 'go' || c.test === 'end' ? '' : C.STAT_NAMES[c.test]}</small></span></button></li>`;
      }).join('')}</ul>`;
    }
    show(`<article class="spread">${scenePicture(e, t, done)}<div class="leaf">${steps}<div class="words">${words}</div>${done ? next : who}</div>${done ? '' : `<div class="next">${next}</div>`}</article>`, curl(where), { keep: !fresh, read: c0 ? '.asking' : '#page' });
  }
  function tripOver() {
    view = 'over';
    const t = s.trip, o = t.over, all = C.party(s), shard = t.k === 'quest' && t.r !== 'starwell' && s.shards.includes(t.r), end = t.r === 'starwell' && s.end;
    const head = end ? 'The Dragonmoon is whole' : shard ? `The ${C.QUESTS[t.r].shard.toLowerCase()} is ours!` : t.k === 'quest' ? 'Not this time' : o.great ? 'A perfect mission!' : o.won ? 'Home again' : 'Home, and glad of it';
    const say = end ? `They will tell stories about the ${C.clanName(s)} Clan for as long as there are dragons. But there are still eggs to hatch, and hills to climb, and somebody has eaten all the honey. The clan goes on.`
      : shard ? (s.shards.length === 5 ? 'All five! The shards begin to hum together, and on the map a new place starts to shine.' : `It is warm to touch, and it hums very quietly. ${many(5 - s.shards.length, 'more shard')} to find.`)
        : t.k === 'quest' ? 'The shard is still there. Rest, train, and try again next moon.' : o.won ? `${o.won} of ${o.of} things went right, and everybody has a story to tell.` : 'Nothing went right at all, and everybody has a story to tell.';
    show(`<div class="stage dim"><div class="world"><img class="bg" src="pics/${end ? 'moondragon' : shard ? 'hoard' : `camp_${s.home}_${C.season(s)}`}.webp" alt=""></div></div><div class="paper"><h1 data-say>${head}</h1><p data-say>${curl(esc(say))}</p><ul class="chips">${o.lines.map(chip).join('')}</ul>
      <div class="back4">${all.map(d => `<div>${face(d)}<b>${C.shortName(d)}</b><small>${d.u ? 'Has grown stronger!' : d.h ? 'Is hurt' : 'Learned something'}</small></div>`).join('')}</div><button class="go" data-do="home">Back to camp</button></div>`, 'Mission over');
  }

  // ---------- The new moon ----------
  function moon() {
    view = 'moon';
    const { list, council: q } = s.news, e = q && C.SCENES[q.id], a = q && C.byId(s, q.a), b = q && C.byId(s, q.b), cast = { a, b, v: q?.v };
    const row = ([icon, text, i]) => { const d = i && C.byId(s, i); return `<li data-say>${d ? face(d) : ICONS[icon]}<span>${curl(esc(text))}</span></li>`; };
    let ask = '';
    if (q) {
      const text = x => prose(C.fill(x, s, cast));
      ask = `<section class="council"><h2 data-say>The clan needs you to decide</h2><div class="pairpic">${[['a', a], ['b', b]].filter(([k]) => (e.text + e.picks.map(c => c.label + c.win.text).join()).includes(`{${k}}`)).map(([, d]) => face(d)).join('')}</div><p data-say>${text(e.text)}</p>${q.done ? `<div class="result"><p class="did">${text(e.picks[q.done.c].label)}</p><p data-say>${text((q.done.won || !e.picks[q.done.c].lose ? e.picks[q.done.c].win : e.picks[q.done.c].lose).text)}</p><ul class="chips">${q.done.lines.map(chip).join('')}</ul></div>`
        : `<ul class="choices">${e.picks.map((c, i) => `<li><button class="choice" data-decide="${i}" ${said(C.fill(c.label, s, cast) + (C.STATS.includes(c.test) ? `. ${C.oddsWord(C.odds(s, a, c).p)}` : ''))} ${C.affordable(s, c) ? '' : 'disabled'}>${ICONS[c.test] || ICONS.star}<span>${text(c.label)}${C.STATS.includes(c.test) ? `<small>${C.STAT_NAMES[c.test]} ${C.stat(a, c.test)}. ${C.oddsWord(C.odds(s, a, c).p)}</small>` : ''}</span></button></li>`).join('')}</ul>`}</section>`;
    }
    show(`<div class="stage dim"><div class="world"><img class="bg" src="pics/camp_${s.home}_${C.season(s)}.webp" alt=""></div></div><div class="paper"><h1 data-say>Moon ${s.moon + 1}, ${C.season(s)}</h1><ul class="news">${list.map(row).join('')}</ul>${ask}
      ${!q || q.done ? '<button class="go" data-do="morning">Good morning, clan</button>' : ''}</div>`, `${C.clanName(s)} Clan`, { stores: true, keep: !!q?.done, read: q?.done ? '.result' : '#page' });
  }

  // ---------- Sheets ----------
  let opener = null;
  function sheet(html, name, mute) {
    opener ??= document.activeElement;
    over.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(name)}" tabindex="-1"><header><h2 ${mute ? '' : 'data-say'}>${curl(esc(name))}</h2><button class="tool narrator"></button><button class="go quiet" data-do="shut">Close</button></header>${html}</div>`;
    over.hidden = false;
    main.inert = true;
    document.body.style.overflow = 'hidden';
    over.firstChild.focus();
    Reader.read(over);
  }
  function shut() {
    if (over.hidden) return;
    Reader.stop();
    over.hidden = true; over.innerHTML = '';
    main.inert = false;
    document.body.style.overflow = '';
    opener?.isConnected && opener.focus();
    opener = null;
  }
  const again = () => ({ camp, clan, build, treasure, map })[view]?.();
  // After a change on a card: draw the screen behind it, then the card, or the next dragon who is waiting.
  function changed(d) { store(); again(); card(d); }

  // ---------- Taps ----------
  const DO = {
    camp, begin, map, clan, build, treasure, shut,
    nextstep() { draft.step++; if (draft.step > 1) newPool(); beginStep(); },
    reroll() { draft.picked = []; newPool(); draft.stay = true; beginStep(); },
    found() {
      if (s) save.legends = [...save.legends, { name: s.name, home: s.home, moon: s.moon, shards: s.shards.length, end: s.end }].slice(-8);
      s = C.newClan(draft.name, draft.home, [draft.chosen[0], ...draft.picked.map(i => draft.pool[i])]);
      draft = null; Sound.play('win'); store(); camp();
    },
    askrestart: () => sheet(`<p data-say>The ${C.clanName(s)} Clan will become a legend, and a new clan will light its first fire. You cannot come back to this one.</p><div class="row"><button class="go" data-do="restart">Start a new clan</button><button class="go quiet" data-do="shut">Stay with this clan</button></div>`, 'Leave this clan?'),
    restart() { shut(); begin(); },
    'set-off'() { C.startTrip(s, sending.r, sending.k, sending.who); sending = null; asking = null; Sound.play('fire'); store(); trip(true); },
    auto() {
      const left = s.ds.filter(C.canGo), who = [];
      if (left.some(d => d.i === s.leader)) who.push(s.leader);
      for (const k of C.shuffle(C.STATS)) { // the best at each kind of thing
        const best = left.filter(d => !who.includes(d.i)).sort((a, b) => C.stat(b, k) - C.stat(a, k))[0];
        if (best && who.length < 3) who.push(best.i);
      }
      sending.who = who; gather();
    },
    onward() { C.nextStep(s); asking = null; store(); if (s.trip.over) { Sound.play(s.trip.over.great ? 'win' : 'good'); tripOver(); } else trip(true); },
    home() { C.goHome(s); store(); camp(); },
    moon() {
      const w = waiting(), ready = s.ds.filter(C.canGo).length;
      if (w.length && !over.querySelector('[data-do=sleep]')) return card(w[0]);
      if (ready > 1 && s.board.length && over.hidden) return sheet(`<p data-say>${ready} dragons have not been on a mission yet.</p><div class="row"><button class="go" data-do="sleep">Rest anyway</button><button class="go quiet" data-do="shut">Not yet</button></div>`, 'Rest until the next moon?');
      DO.sleep();
    },
    sleep() { shut(); C.newMoon(s); Sound.play('note2'); store(); moon(); },
    morning() { s.news = null; store(); camp(); const w = waiting().find(d => d.name || d.need); if (w) card(w); },
    heal(d) { if (C.heal(s, d)) Sound.play('good'); changed(d); },
    lead(d) { s.leader = d.i; C.note(s, d, 'lead'); changed(d); },
    dress, morenames(d) { d.offer = null; card(d); },
  };
  document.addEventListener('click', event => {
    if (event.target === over) return shut();
    const b = event.target.closest('button');
    if (!b || b.disabled) return;
    const v = b.dataset, of = v.of && C.byId(s, Number(v.of));
    if (v.do) DO[v.do](of);
    else if (v.half) { draft.name[v.half] = Number(v.word); draft.stay = true; beginStep(); main.querySelector(`[data-half="${v.half}"][data-word="${v.word}"]`).focus(); }
    else if (v.home) { draft.home = v.home; DO.nextstep(); }
    else if (v.pool) {
      const i = Number(v.pool);
      if (draft.step === 2) { draft.chosen = [draft.pool[i]]; draft.picked = []; return DO.nextstep(); }
      if (draft.picked.includes(i)) draft.picked = draft.picked.filter(x => x !== i); else if (draft.picked.length < 4) draft.picked.push(i);
      draft.stay = true; beginStep(); main.querySelector(`[data-pool="${i}"]`).focus();
    }
    else if (v.who) card(C.byId(s, Number(v.who)));
    else if (v.naming) { of.n = Number(v.naming); delete of.name; delete of.offer; Sound.play('good'); changed(of); }
    else if (v.earn) { of.t = Number(v.earn); delete of.need; C.note(s, of, 'named', of.t); Sound.play('win'); changed(of); }
    else if (v.grow) { if (C.grow(s, of, v.grow)) Sound.play('good'); changed(of); }
    else if (v.wear !== undefined) {
      const now = s.ds.find(d => d.w === v.wear);
      if (now && now !== of) C.wear(s, now, null);
      C.wear(s, of, v.wear || null);
      Sound.play('coin'); store(); again(); view === 'treasure' ? shut() : card(of);
    }
    else if (v.give) give(v.give);
    else if (v.build) { if (C.build(s, v.build)) { Sound.play('coin'); store(); build(); } }
    else if (v.region) region(v.region);
    else if (v.job) { const [r, k] = v.job.split(' '); sending = { r, k, who: [] }; gather(); }
    else if (v.join) {
      const i = Number(v.join), w = sending.who;
      if (w.includes(i)) sending.who = w.filter(x => x !== i); else if (w.length < 4) w.push(i);
      Sound.play('key'); gather(); main.querySelector(`[data-join="${i}"]`).focus();
    }
    else if (v.try) { const done = C.choose(s, Number(v.choice), Number(v.try)); asking = null; Sound.play(done.won ? (done.breath ? 'fire' : 'good') : 'miss'); store(); trip(); reveal(); }
    else if (v.choice) {
      const i = Number(v.choice), e = C.SCENES[s.trip.steps[s.trip.at]];
      if (e.picks[i].test === 'go') { C.choose(s, i, s.trip.cast.x); asking = null; Sound.play('pop'); store(); trip(); reveal(); }
      else { asking = i; Sound.play('key'); trip(); main.querySelector('[data-try]').focus(); }
    }
    else if (v.decide) { const done = C.decide(s, Number(v.decide)); Sound.play(done.won ? 'good' : 'miss'); store(); moon(); main.querySelector('.council .did').scrollIntoView({ block: 'center' }); }
  });
  // On a narrow screen the result is under the picture, so bring it into view.
  function reveal() { const box = main.querySelector('.leaf').getBoundingClientRect(); if (box.top < 60 || box.top > innerHeight * .75) scrollTo(0, 0); }
  document.addEventListener('keydown', event => { if (event.key === 'Escape') shut(); });
  $('back').addEventListener('click', () => camp());
  $('sound').addEventListener('click', () => { Sound.on = !Sound.on; if (!Sound.on) Reader.stop(); $('sound').setAttribute('aria-pressed', Sound.on); });
  Reader.setup({
    clips: window.VOICE, page: () => over.hidden ? main : over,
    words: () => ({
      n: [...(s?.ds || []), ...(s?.left || []).map(([n, t]) => ({ n, t })), ...(draft ? [...draft.chosen, ...draft.pool] : [])].flatMap(d => [C.NAMES[d.n], ...(d.offer || []).map(n => C.NAMES[n])]),
      t: C.TITLES.map(t => t[1]), r: Object.values(C.RIVALS).map(r => r[0]),
      c: [s && C.clanName(s), draft && C.CLAN_A[draft.name[0]] + C.CLAN_B[draft.name[1]]].filter(Boolean),
    }),
    allowed: () => Sound.on, wanted: () => { if (!Sound.on) $('sound').click(); },
  });

  main.innerHTML = '<div class="wide"><p>Waking the dragons…</p></div>';
  GameProgress.load(...SAVE).then(data => {
    if (data?.version === 1) {
      if (data.clan && C.valid(data.clan)) s = data.clan;
      if (Array.isArray(data.legends)) save.legends = data.legends.filter(l => C.CLAN_A[l?.name?.[0]] && C.CLAN_B[l.name[1]] && Number.isInteger(l.moon) && Number.isInteger(l.shards)).slice(-8);
    }
    title();
  });
})();
