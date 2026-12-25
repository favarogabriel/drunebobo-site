const gallery = document.querySelector('#lista');
const cards = Array.from(gallery.children);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function changeVideo(delta) {
  const columns = Number(getComputedStyle(gallery).getPropertyValue('--cols'));
  const step = cards[1].offsetLeft - cards[0].offsetLeft;
  const current = Math.round(gallery.scrollLeft / step);
  const last = cards.length - columns;
  const index = (current + delta + last + 1) % (last + 1);
  gallery.scrollTo({left: step * index, behavior: motion.matches ? 'instant' : 'smooth'});
  document.querySelector('#aviso').textContent = columns === 1
    ? 'Vídeo ' + (index + 1) + ' de ' + cards.length
    : 'Vídeos ' + (index + 1) + ' a ' + (index + columns) + ' de ' + cards.length;
}
document.querySelector('.prev').addEventListener('click', () => changeVideo(-1));
document.querySelector('.next').addEventListener('click', () => changeVideo(1));

const email = document.querySelector('.email a');
const feedback = document.querySelector('#feedback');
let reset;
document.querySelector('#copy').addEventListener('click', async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(email.textContent);
    feedback.textContent = 'E-mail copiado!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = 'E-mail selecionado para copiar.';
  }
  reset = setTimeout(() => { feedback.textContent = ''; }, 3000);
});

const hero = document.querySelector('.hero');
const art = document.querySelector('.poster');
const pointer = matchMedia('(hover:hover) and (pointer:fine)');
hero.addEventListener('pointermove', event => {
  if (motion.matches || !pointer.matches) return;
  const box = hero.getBoundingClientRect();
  art.style.setProperty('--x', ((event.clientX - box.left) / box.width - .5) * 24 + 'px');
  art.style.setProperty('--y', ((event.clientY - box.top) / box.height - .5) * 13 + 'px');
});
hero.addEventListener('pointerleave', () => {
  art.style.removeProperty('--x');
  art.style.removeProperty('--y');
});

const lines = {
  deboche: '“Aquele buraco já tava ali, viu?”',
  feliz: '“Aí sim! Passou de primeira!”',
  raiva: '“De novo no mesmo espinho?!”'
};
const demo = document.querySelector('.demo');
const quote = demo.querySelector('.quote');
const reactions = demo.querySelectorAll('[data-face]');
const avatars = demo.querySelectorAll('[data-mood]');
function react(face) {
  demo.classList.remove('talk');
  reactions.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.face === face)));
  avatars.forEach(avatar => avatar.classList.toggle('active', avatar.dataset.mood === face));
  quote.textContent = lines[face];
  if (motion.matches) return;
  for (const animation of quote.getAnimations()) animation.cancel();
  quote.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}], {duration:320,easing:'ease-out'});
  void demo.offsetWidth;
  demo.classList.add('talk');
}
reactions.forEach(button => button.addEventListener('click', () => react(button.dataset.face)));
if ('IntersectionObserver' in window) {
  const enter = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      enter.unobserve(entry.target);
      if (entry.target === demo) {
        if (!motion.matches && !demo.classList.contains('talk')) react('deboche');
      } else {
        entry.target.classList.add('appear');
      }
    }
  }, {threshold:.12});
  [demo, ...cards, document.querySelector('.product'), document.querySelector('.contact')].forEach(node => enter.observe(node));
}
