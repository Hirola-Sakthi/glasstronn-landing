const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  mobileNav.classList.toggle('is-open', !open);
});
mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false'); mobileNav.classList.remove('is-open');
}));

// Drag or keyboard-control the hero's clear/privacy comparison.
const glassBanner = document.querySelector('.hero-banner');
const glassHandle = glassBanner?.querySelector('.compare-handle');
if (glassBanner && glassHandle) {
  const setGlassPosition = (clientX) => {
    const bounds = glassBanner.getBoundingClientRect();
    const position = Math.max(0, Math.min(100, ((clientX - bounds.left) / bounds.width) * 100));
    glassBanner.style.setProperty('--position', `${position}%`);
    glassBanner.style.setProperty('--banner-width', `${bounds.width}px`);
    glassBanner.classList.toggle('show-clear-label', position >= 24);
    glassBanner.classList.toggle('show-private-label', position <= 76);
  };

  glassBanner.classList.add('show-clear-label', 'show-private-label');

  glassBanner.addEventListener('pointerdown', (event) => {
    glassBanner.setPointerCapture(event.pointerId);
    setGlassPosition(event.clientX);
  });
  glassBanner.addEventListener('pointermove', (event) => {
    if (event.buttons || event.pointerType === 'touch') setGlassPosition(event.clientX);
  });
  glassHandle.addEventListener('keydown', (event) => {
    const current = parseFloat(getComputedStyle(glassBanner).getPropertyValue('--position')) || 55;
    const step = event.shiftKey ? 10 : 2;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      const position = Math.max(0, Math.min(100, current + direction * step));
      glassBanner.style.setProperty('--position', `${position}%`);
    }
  });

  const updateBannerWidth = () => glassBanner.style.setProperty('--banner-width', `${glassBanner.getBoundingClientRect().width}px`);
  updateBannerWidth();
  window.addEventListener('resize', updateBannerWidth);
}

const slides = [...document.querySelectorAll('.youtube-slide')];
const dots = [...document.querySelectorAll('.youtube-dots button')];

function getYouTubeId(url) {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname.includes('youtu.be')
      ? parsedUrl.pathname.slice(1)
      : parsedUrl.searchParams.get('v');
  } catch {
    return '';
  }
}

(window.youtubeVideos || []).forEach((video, index) => {
  const slide = slides[index];
  if (!slide) return;

  const videoId = getYouTubeId(video.url);
  const button = slide.querySelector('.youtube-play');
  const image = slide.querySelector('img');
  const title = slide.querySelector('.youtube-title strong');

  if (videoId && button && image) {
    button.dataset.videoId = videoId;
    image.src = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  }
  if (video.title) {
    if (button) {
      button.dataset.videoTitle = video.title;
      button.setAttribute('aria-label', `Play ${video.title}`);
    }
    if (image) image.alt = `${video.title} thumbnail`;
    if (title) title.textContent = video.title;
  }
});

let currentSlide = 0;
function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('is-active', i === currentSlide));
  dots.forEach((dot, i) => dot.classList.toggle('is-active', i === currentSlide));
}
document.querySelector('.youtube-next')?.addEventListener('click', () => showSlide(currentSlide + 1));
document.querySelector('.youtube-prev')?.addEventListener('click', () => showSlide(currentSlide - 1));
dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));

const modal = document.querySelector('.video-modal');
const modalTitle = document.querySelector('#video-modal-title');
const youtubePlayer = document.querySelector('#youtube-player');
let lastTrigger;
document.querySelectorAll('.play').forEach(button => button.addEventListener('click', () => {
  lastTrigger = button; modalTitle.textContent = button.dataset.videoTitle;
  youtubePlayer.src = `https://www.youtube-nocookie.com/embed/${button.dataset.videoId}?autoplay=1&rel=0`;
  modal.hidden = false; document.body.classList.add('modal-open'); modal.querySelector('.modal-close').focus();
}));
function closeModal() { modal.hidden = true; youtubePlayer.src = ''; document.body.classList.remove('modal-open'); lastTrigger?.focus(); }
modal?.querySelector('.modal-close').addEventListener('click', closeModal);
modal?.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (leadModal && !leadModal.hidden) closeLeadModal();
  else if (modal && !modal.hidden) closeModal();
});

document.querySelectorAll('.accordion details').forEach(item => item.addEventListener('toggle', () => {
  if (item.open) document.querySelectorAll('.accordion details').forEach(other => { if (other !== item) other.open = false; });
}));
const leadModal = document.querySelector('#lead-modal');
const leadClose = leadModal?.querySelector('.lead-modal-close');
let leadTrigger;
function openLeadModal(event) {
  event?.preventDefault();
  leadTrigger = event?.currentTarget;
  if (!leadModal) return;
  const product = leadTrigger?.dataset.product;
  const technology = leadModal.querySelector('select[name="technology"]');
  if (product && technology) technology.value = product;
  leadModal.hidden = false;
  document.body.classList.add('modal-open');
  leadModal.querySelector('input')?.focus();
}
function closeLeadModal() {
  if (!leadModal) return;
  leadModal.hidden = true;
  document.body.classList.remove('modal-open');
  leadTrigger?.focus();
}
document.querySelectorAll('[data-lead-trigger]').forEach(button => button.addEventListener('click', openLeadModal));
leadClose?.addEventListener('click', closeLeadModal);
leadModal?.addEventListener('click', event => { if (event.target === leadModal) closeLeadModal(); });

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
