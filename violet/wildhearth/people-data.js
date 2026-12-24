// The choices for a housemate. Saved games store places in these lists, so only add at the end of each.
export const FOLK = [
  { id: 'human', name: 'Human' }, { id: 'elf', name: 'Elf' }, { id: 'cat', name: 'Catfolk' }, { id: 'dragon', name: 'Dragonkin' },
];
export const SKINS = ['#f3d3b8', '#e6b48c', '#c98d62', '#a0693f', '#754a2e', '#4e3020', '#8fb08a', '#7fa3c4', '#a58cc4', '#c98a86'];
export const HAIRS = ['#1f1a1c', '#4a2f22', '#7a4a2a', '#b06a34', '#d9a95c', '#efdcae', '#8c2f24', '#c9c4cc', '#5a4a94', '#2f7a80', '#a8486c', '#3f6a3c'];
export const EYES = ['#5a3a22', '#7a8f3c', '#3f7fae', '#4a9a7a', '#d09a2c', '#8a62c0'];
export const CLOTHES = ['#7a3b32', '#a8642c', '#c79a3c', '#5b7a42', '#2f6a5e', '#3b5f86', '#4c4480', '#7c4a78', '#38404c', '#d6c7a4', '#8f8a86', '#b04a5a'];
export const STYLES = [ // hair
  { id: 'short', name: 'Short' }, { id: 'bob', name: 'Bob' }, { id: 'long', name: 'Long' }, { id: 'tail', name: 'Ponytail' }, { id: 'braids', name: 'Braids' }, { id: 'curly', name: 'Curls' }, { id: 'spiky', name: 'Spiky' }, { id: 'bun', name: 'Bun' },
];
export const OUTFITS = [
  { id: 'tunic', name: 'Tunic' }, { id: 'dress', name: 'Dress' }, { id: 'vest', name: 'Vest' }, { id: 'robe', name: 'Robe' }, { id: 'cloak', name: 'Cloak' }, { id: 'armor', name: 'Light armor' },
];
// likes: what they enjoy more than others do. Each one also changes how they act on their own.
export const TRAITS = [
  { id: 'beast', name: 'Beast friend', about: 'Animals trust them quickly.', icon: 'paw' },
  { id: 'bold', name: 'Bold', about: 'Loves adventures and flying.', icon: 'sword' },
  { id: 'book', name: 'Bookish', about: 'Learns faster and reads for fun.', icon: 'book' },
  { id: 'green', name: 'Green thumb', about: 'Plants grow better for them.', icon: 'plant' },
  { id: 'cook', name: 'Foodie', about: 'Happy in the kitchen, and hungry sooner.', icon: 'pot' },
  { id: 'artist', name: 'Artist', about: 'Always painting or making music.', icon: 'palette' },
  { id: 'joker', name: 'Joker', about: 'Tells jokes, plays tricks.', icon: 'joker' },
  { id: 'neat', name: 'Neat', about: 'Cleans up without being asked.', icon: 'broom' },
  { id: 'sleepy', name: 'Dreamer', about: 'Loves naps and stargazing.', icon: 'moon' },
  { id: 'chatty', name: 'Chatty', about: 'Makes friends fast, hates being alone.', icon: 'chat' },
  { id: 'quiet', name: 'Quiet', about: 'Fine alone. A few deep friendships.', icon: 'feather' },
  { id: 'grump', name: 'Grumpy', about: 'Complains a lot. Secretly soft with animals.', icon: 'storm' },
];
export const NAMES = ['Rowan', 'Maren', 'Wren', 'Ash', 'Linnea', 'Fenn', 'Isolde', 'Bram', 'Sable', 'Juniper', 'Corin', 'Thea', 'Orla', 'Silas', 'Briar', 'Emrys', 'Marlow', 'Tamsin', 'Percy', 'Ivy', 'Leif', 'Nell', 'Osric', 'Daphne', 'Robin', 'Hollis', 'Sorrel', 'Gwen', 'Alder', 'Mira', 'Cato', 'Elowen', 'Finch', 'Hazel', 'Kestrel', 'Lark', 'Oakley', 'Posy', 'Quill', 'Rue'];
export const PET_NAMES = ['Cinder', 'Bramble', 'Moss', 'Echo', 'Pip', 'Shadow', 'Biscuit', 'Storm', 'Willow', 'Ember', 'Pebble', 'Onyx', 'Clover', 'Nimbus', 'Rusty', 'Luna', 'Thistle', 'Frost', 'Pepper', 'Sorrow', 'Acorn', 'Comet', 'Fable', 'Smoke', 'Tansy', 'Talon', 'Ripple', 'Soot', 'Dusk', 'Blaze', 'Fern', 'Whisper', 'Copper', 'Star', 'Goose', 'Hopper', 'Midnight', 'Ginger', 'Flint', 'Mango', 'Opal', 'Rocket', 'Snowdrop', 'Tiger', 'Velvet', 'Waffles', 'Zephyr', 'Noodle'];
// Neighbors who drop by. Any of them can become a friend and move in.
export const NEIGHBORS = [
  { name: 'Bram', folk: 0, skin: 3, hair: 1, style: 0, eyes: 0, outfit: 2, c1: 3, c2: 9, traits: [4, 9] },
  { name: 'Isolde', folk: 1, skin: 0, hair: 7, style: 2, eyes: 5, outfit: 3, c1: 6, c2: 9, traits: [2, 10] },
  { name: 'Fenn', folk: 2, skin: 1, hair: 3, style: 6, eyes: 4, outfit: 4, c1: 4, c2: 1, traits: [6, 1] },
  { name: 'Tamsin', folk: 0, skin: 4, hair: 0, style: 5, eyes: 0, outfit: 1, c1: 2, c2: 0, traits: [5, 9] },
  { name: 'Osric', folk: 3, skin: 6, hair: 11, style: 0, eyes: 4, outfit: 5, c1: 8, c2: 2, traits: [11, 0] },
  { name: 'Juniper', folk: 1, skin: 2, hair: 6, style: 4, eyes: 1, outfit: 0, c1: 3, c2: 1, traits: [3, 0] },
  { name: 'Kestrel', folk: 3, skin: 8, hair: 8, style: 3, eyes: 5, outfit: 4, c1: 7, c2: 10, traits: [1, 8] },
  { name: 'Marlow', folk: 2, skin: 3, hair: 7, style: 7, eyes: 2, outfit: 3, c1: 5, c2: 2, traits: [7, 2] },
];
