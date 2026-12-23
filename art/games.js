// A game card opens only once its folder is on the site. Until then it says "Coming soon".
for (const card of document.querySelectorAll('a.game')) {
  fetch(card.href, { method: 'HEAD' }).then(res => {
    if (res.status !== 404) return;
    card.classList.add('soon');
    card.removeAttribute('href');
    card.querySelector('.go').textContent = 'Coming soon';
  }).catch(() => {});
}
