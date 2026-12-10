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
document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal && !modal.hidden) closeModal(); });

document.querySelectorAll('.accordion details').forEach(item => item.addEventListener('toggle', () => {
  if (item.open) document.querySelectorAll('.accordion details').forEach(other => { if (other !== item) other.open = false; });
}));
const form = document.querySelector('.contact-form');
form?.addEventListener('submit', event => {
  event.preventDefault(); const status = form.querySelector('.form-status');
  if (!form.checkValidity()) { status.textContent = 'Please complete the required fields so we know how to reach you.'; form.reportValidity(); return; }
  status.textContent = 'Thank you - your enquiry is ready to send once the form is connected to your inbox.'; form.reset();
});
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
document.querySelector('#year').textContent = new Date().getFullYear();
