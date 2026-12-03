document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const switchBtns = document.querySelectorAll('.mode-switch__btn');
  const views = {
    creator: document.getElementById('view-creator'),
    photo: document.getElementById('view-photo'),
  };
  const brandTag = document.getElementById('brand-tag');

  const tagMap = {
    creator: 'Conteúdo & Direção Visual • @yastaley',
    photo: 'Fotografia Autoral & Palco • @yastaley.photo',
  };

  function setMode(mode) {
    if (!views[mode]) return;

    body.setAttribute('data-mode', mode);
    brandTag.textContent = tagMap[mode];

    switchBtns.forEach((btn) => {
      const isActive = btn.dataset.target === mode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    Object.entries(views).forEach(([key, section]) => {
      const show = key === mode;
      section.hidden = !show;
      section.classList.toggle('is-visible', show);
    });

    history.replaceState(null, '', `#${mode}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  switchBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.target));
  });

  const initialHash = window.location.hash.replace('#', '');
  if (initialHash === 'photo' || initialHash === 'creator') {
    setMode(initialHash);
  }

  // Filtros da galeria de fotografia
  const filterBtns = document.querySelectorAll('.filter-btn');
  const photoItems = document.querySelectorAll('.photo-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      photoItems.forEach((item) => {
        const match = category === 'all' || item.dataset.category === category;
        item.classList.toggle('is-hidden', !match);
      });
    });
  });

  // Lightbox para visualização em tela cheia
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  photoItems.forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.dataset.caption || img.alt;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });







  
});
