// Fur and scales. b: main color, d: dark back, l: pale underside, m: stripes and spots, e: eyes.
// p: 0 plain, 1 tabby stripes, 2 rosettes, 3 scales, 4 patches. a: how strong the markings are. n: nose.
// Lives are saved with the number of their coat, so only add at the end of a list.
const c = (name, b, d, l, m, e, o = {}) => ({ name, b, d, l, m, e, p: 0, a: .5, n: '#1c1715', ...o });
export const COATS = {
  wolf: [
    c('Timber gray', '#8b8378', '#3b3733', '#d9d0c0', '#6d5a45', '#d9a13c'), c('Midnight', '#403d42', '#262428', '#625c5e', '#38302f', '#e0b44a'), c('Snowfall', '#e2ddd2', '#b9b1a4', '#f6f3ec', '#cfc3ae', '#c9b25c'),
    c('Ember red', '#a06a40', '#4a2d1e', '#e3c9a4', '#7b4526', '#dfa740'), c('Storm blue', '#6d7782', '#2d333b', '#c4ccd2', '#4d5660', '#9fc3d6'), c('Birch', '#b8a88f', '#5d5143', '#efe6d4', '#8f7551', '#b9c06a'),
    c('Ash and smoke', '#5a5552', '#221f1f', '#a59d94', '#443c36', '#d98a35'), c('Golden meadow', '#c39a5e', '#6e4d2c', '#f0dfbd', '#94683a', '#8fb06a'),
  ],
  wildcat: [
    c('Brown tabby', '#8d775a', '#5a4833', '#dccbac', '#2c2119', '#a9b84a', { p: 1, a: 1, n: '#a5655a' }), c('Silver tabby', '#a5a8a8', '#73787a', '#e8e9e6', '#2b2e31', '#7fc08a', { p: 1, a: 1, n: '#a86a63' }), c('Flame', '#c47433', '#94501f', '#f3d9b0', '#7c3813', '#d6a83a', { p: 1, a: .9, n: '#c07a6c' }),
    c('Black', '#3b373d', '#262329', '#524d56', '#17141a', '#e6c23f', { p: 1, a: .35 }), c('Blue gray', '#6b7480', '#4a525d', '#a9b2ba', '#48505a', '#6fb7d8', { p: 1, a: .3, n: '#4e4a50' }), c('White', '#ece9e2', '#d8d3c8', '#fbfaf6', '#d2cabb', '#74b6dd', { p: 1, a: .15, n: '#d59a91' }),
    c('Tortoiseshell', '#5b3a22', '#2c1d15', '#d9a35e', '#b8622a', '#b6bf4d', { p: 4, a: 1, n: '#3a2a26' }), c('Gray and white', '#7d8086', '#5a5d63', '#f4f2ed', '#4a4c52', '#93c26a', { p: 4, a: .8, m: '#f0eee8', n: '#c48c84' }), c('Golden spotted', '#c79a5c', '#a0713b', '#f0dfbe', '#4a2f1a', '#8fc06a', { p: 2, a: .9, n: '#b06f60' }),
  ],
  greatcat: [
    c('Tawny', '#b98d62', '#8a6342', '#ecdcc3', '#6b4a30', '#c8b35a', { p: 0, a: .3, n: '#a26a5c' }), c('Black panther', '#37333b', '#232026', '#4a454e', '#120f15', '#b8cf4e', { p: 2, a: .8 }), c('Snow spotted', '#c9c5bb', '#a4a099', '#f2f0ea', '#35332f', '#9dc7c9', { p: 2, a: 1, n: '#b98a80' }),
    c('Golden rosettes', '#d09a4a', '#b0752f', '#f6e8cb', '#2b1c10', '#a9b94c', { p: 2, a: 1, n: '#b2705f' }), c('Striped', '#c8742c', '#a4551b', '#f6ecd8', '#1c1410', '#d7b444', { p: 1, a: 1.2, n: '#c58373' }), c('Mist gray', '#8c8a88', '#676564', '#cfccc7', '#4c4a49', '#7cb7cf', { p: 2, a: .5, n: '#7d6660' }),
  ],
  dragon: [
    c('Ember', '#7c2417', '#34100d', '#c98d4c', '#b0451f', '#f3c84b', { p: 3, w: '#c9552b' }), c('Deep forest', '#2f5b3c', '#152c20', '#b3b36a', '#5c8f4a', '#f0c040', { p: 3, w: '#5f8a48' }), c('Night sky', '#26283f', '#0e0f1c', '#6a6c96', '#4b4f8a', '#b8d8f5', { p: 3, w: '#4a4a86' }),
    c('Sea storm', '#1f5a6b', '#0f2b38', '#9ccdc4', '#3d93a0', '#9ff0d8', { p: 3, w: '#3a8e9a' }), c('Frost', '#b7c6d3', '#7e93a8', '#eef4f7', '#8fb0cc', '#5aa6e8', { p: 3, w: '#a3c1dc' }), c('Desert gold', '#b98a3e', '#6b4a1e', '#f0dca2', '#d9b25a', '#6fae5a', { p: 3, w: '#d3a04a' }),
    c('Amethyst', '#5a3575', '#271536', '#c3a0d6', '#8a5bb0', '#ffd45c', { p: 3, w: '#8a57ad' }), c('Obsidian', '#232224', '#0c0b0d', '#5a5558', '#3a3639', '#ff7a35', { p: 3, w: '#5a2a22' }),
  ],
  coyote: [c('Coyote', '#a18a6c', '#584a3a', '#e6d8bf', '#8d6440', '#c99a3d')], fox: [c('Red fox', '#b8602a', '#7a3a18', '#f1e6d6', '#33211a', '#c98e35', { sock: '#241a17' })],
  elk: [c('Bull elk', '#bb9468', '#4e3524', '#dcc6a0', '#3f2b1e', '#1d1410')], cow: [c('Elk', '#b58c60', '#5c402b', '#dcc6a0', '#4a3323', '#1d1410')], calf: [c('Calf', '#b98f5f', '#8a6640', '#e6d3b0', '#f0e2c4', '#1d1410', { p: 2, a: .35 })],
  stag: [c('Stag', '#a88462', '#6a5040', '#efe4d2', '#54402f', '#1a120e')], doe: [c('Doe', '#a07d5e', '#745844', '#efe4d2', '#5a4433', '#1a120e')],
  goat: [c('Mountain goat', '#e4ddcf', '#cfc5b2', '#f2ede2', '#b7ab95', '#6b4a22', { horn: '#25211f' })], bison: [c('Bison', '#5b3c26', '#2a1a12', '#6d4a30', '#1f130d', '#140d0a', { horn: '#2a2522' })],
  bear: [c('Bear', '#6b4a31', '#33221a', '#a5835c', '#4a3222', '#1a110c')], hare: [c('Hare', '#94806a', '#5d4d3f', '#e9e0d0', '#3a2f28', '#2a1a10'), c('Snow hare', '#e9e6df', '#d0cbc0', '#f8f6f2', '#4a433c', '#2a1a10')],
};
