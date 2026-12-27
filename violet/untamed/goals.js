// The path through a life, and the deeds one can be proud of. test gets the life (L) and says whether it is done; now and n show how far it is.
const count = (o, k) => o.stats[k] || 0;
export const PATH = [
  { id: 'scent', name: 'Follow your nose', tip: 'Turn on scent view. Every trail of scent leads to somebody.', icon: 'nose', test: L => count(L, 'scent') > 0 },
  { id: 'hunt', name: 'Catch something to eat', tip: 'Hares are easiest. Follow a yellow trail, creep close, then dash and bite.', icon: 'hare', test: L => count(L, 'hunts') > 0 },
  { id: 'eat', name: 'Eat until you are strong', tip: 'Stand by your catch and eat.', icon: 'meat', test: L => count(L, 'eaten') >= 15 },
  { id: 'mark', name: 'Claim your first land', tip: 'Leave your mark. The land under your feet becomes yours.', icon: 'mark', test: L => L.land(0).length >= 1 },
  { id: 'meet', name: 'Meet a loner', tip: 'Pink trails lead to animals like you who live alone. Calling helps: they answer.', icon: 'heart', test: L => count(L, 'met') > 0 },
  { id: 'land3', name: 'Hold three pieces of land', tip: 'Walk into the next piece of land on the map and leave your mark there.', icon: 'map', n: 3, now: L => L.land(0).length, test: L => L.land(0).length >= 3 },
  { id: 'mate', name: 'Find a mate', tip: 'Earn the trust of a loner. Everyone likes different things.', icon: 'hearts', test: L => !!L.mate },
  { id: 'den', name: 'Choose a den', tip: 'The map shows six dens. Look inside, then pick the one you like best.', icon: 'den', test: L => !!L.den },
  { id: 'store', name: 'Fill the den with food', tip: 'Take meat from a catch and carry it home.', icon: 'meat', n: 40, now: L => Math.floor(L.store), test: L => L.store >= 40 || L.young.length > 0 },
  { id: 'born', name: 'Welcome your little ones', tip: 'Sleep in your den, with your mate beside you.', icon: 'young', test: L => count(L, 'born') > 0 },
  { id: 'care', name: 'Care for your young', tip: 'Play with them, clean them, teach them. And keep the den full of food.', icon: 'paw', n: 6, now: L => count(L, 'care'), test: L => count(L, 'care') >= 6 },
  { id: 'land7', name: 'Hold seven pieces of land', tip: 'More land means more prey, and fewer surprises near the den.', icon: 'map', n: 7, now: L => L.land(0).length, test: L => L.land(0).length >= 7 },
  { id: 'lesson', name: 'Take the young along', tip: 'When they are half grown, they can come with you. They learn from everything you do.', icon: 'steps', test: L => count(L, 'lessons') > 0 },
  { id: 'grown', name: 'See them grow up', tip: 'With enough food and love, the young grow a little every day.', icon: 'star', test: L => count(L, 'grown') > 0 },
  { id: 'clan', name: 'Lead a clan of six', tip: 'Grown young ones stay with you, and loners may join as friends.', icon: 'clan', n: 6, now: L => L.clan.length + 1, test: L => L.clan.length + 1 >= 6 },
  { id: 'rival', name: 'Settle things with a rival', tip: 'Win their land piece by piece, until their leader comes to talk.', icon: 'claws', test: L => L.rivals.some(r => r.done) },
  { id: 'all', name: 'The valley knows your name', tip: 'Hold fifteen pieces of land, and settle things with every rival.', icon: 'crown', n: 15, now: L => L.land(0).length, test: L => L.land(0).length >= 15 && L.rivals.every(r => r.done) },
];
export const DEEDS = [
  { id: 'places', name: 'Wanderer', say: 'Find all 16 special places.', icon: 'compass', n: 16, now: L => L.found.length }, { id: 'hares', name: 'Quick feet', say: 'Catch 10 hares.', icon: 'hare', n: 10, now: L => count(L, 'k_hare') }, { id: 'elk', name: 'Elk hunter', say: 'Bring down 5 elk.', icon: 'antlers', n: 5, now: L => count(L, 'k_cow') + count(L, 'k_elk') },
  { id: 'bison', name: 'Thunder on the ground', say: 'Bring down a bison.', icon: 'bison', n: 1, now: L => count(L, 'k_bison') }, { id: 'goat', name: 'Cliff dancer', say: 'Catch a mountain goat.', icon: 'peaks', n: 1, now: L => count(L, 'k_goat') }, { id: 'ghost', name: 'Shadow in the grass', say: 'Strike 8 times without being noticed.', icon: 'sneak', n: 8, now: L => count(L, 'ambush') },
  { id: 'bear', name: 'Not afraid of bears', say: 'Chase off a bear.', icon: 'bear', n: 1, now: L => count(L, 'c_bear') }, { id: 'guard', name: 'Protector', say: 'Keep 5 dangers away from the den.', icon: 'shield', n: 5, now: L => count(L, 'defended') }, { id: 'friends', name: 'Friend of loners', say: 'Win the trust of every loner.', icon: 'heart', n: 6, now: L => L.loners.filter(l => l.trust >= 100).length },
  { id: 'found', name: 'Lost and found', say: 'Bring 3 lost little ones home.', icon: 'young', n: 3, now: L => count(L, 'rescued') }, { id: 'family', name: 'Great family', say: 'Raise 8 young ones until they are grown.', icon: 'clan', n: 8, now: L => count(L, 'grown') }, { id: 'land', name: 'Lord of the valley', say: 'Hold 20 pieces of land at once.', icon: 'crown', n: 20, now: L => L.stats.mostLand || 0 },
  { id: 'year', name: 'All four seasons', say: 'Live through a whole year.', icon: 'leaf', n: 16, now: L => L.day - 4 }, { id: 'swim', name: 'River heart', say: 'Swim 300 meters.', icon: 'lake', n: 300, now: L => Math.floor(count(L, 'swum')) }, { id: 'moon', name: 'Moon Meeting', say: 'Go to the Moonstones on the night of the full moon.', icon: 'moon', n: 1, now: L => count(L, 'moon') },
  { id: 'peace', name: 'Peacemaker', say: 'Make peace with a rival.', icon: 'leafs', n: 1, now: L => L.rivals.filter(r => r.done === 'peace').length },
];
export const deedDone = (L, d) => d.now(L) >= d.n;
