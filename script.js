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

  // 1. Filtros da galeria de fotografia (sem "Todos" e já aplicando na abertura)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const photoItems = document.querySelectorAll('.photo-item');

  function applyPhotoFilter(category) {
    if (!category) return;

    filterBtns.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.filter === category);
    });

    photoItems.forEach((item) => {
      const match = item.dataset.category === category;
      item.classList.toggle('is-hidden', !match);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPhotoFilter(btn.dataset.filter);
    });
  });

  const defaultFilterBtn =
    document.querySelector('.filter-btn.is-active') || filterBtns[0];
  if (defaultFilterBtn) {
    applyPhotoFilter(defaultFilterBtn.dataset.filter);
  }

  // 2. Visualização: usa #igModal se existir no HTML; senão abre o #lightbox antigo
  const igModal = document.getElementById('igModal');
  const igModalImg = document.getElementById('igModalImg');
  const igModalLocation = document.getElementById('igModalLocation');
  const igModalCaption = document.getElementById('igModalCaption');
  const igModalCommentsList = document.getElementById('igModalCommentsList');
  const igModalDate = document.getElementById('igModalDate');
  const igModalLink = document.getElementById('igModalLink');
  const igCloseBtn = document.querySelector('.ig-close-btn');
  const igBackdrop = document.querySelector('.ig-modal-backdrop');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  const postDetailsByFile = {
    // 'slash.jpg': {
    //   location: 'Rio de Janeiro, Brasil',
    //   caption: 'Slash ao vivo — luz, contraste e peso no palco.',
    //   date: 'NOVEMBRO 2026',
    //   igUrl: 'https://www.instagram.com/yastaley.photo/',
    //   comments: [
    //     { user: 'rockscene.br', text: 'Registro absurdo!' }
    //   ]
    // }
  };

  function openPhotoViewer(item) {
    const img = item.querySelector('img');
    if (!img) return;

    const src = img.currentSrc || img.getAttribute('src') || '';
    if (!src) return;

    const fileName = src.split('/').pop()?.split('?')[0] || '';
    const extra = postDetailsByFile[fileName] || {};
    const captionText =
      item.dataset.caption ||
      img.dataset.caption ||
      extra.caption ||
      img.alt ||
      'Registro autoral por @yastaley.photo';

    // Prioriza o modal estilo Instagram se ele estiver presente no HTML
    if (igModal && igModalImg) {
      igModalImg.src = src;
      igModalImg.alt = img.alt || 'Fotografia por @yastaley.photo';

      if (igModalLocation) {
        igModalLocation.textContent =
          item.dataset.location || extra.location || 'Rio de Janeiro • São Paulo';
      }
      if (igModalCaption) {
        igModalCaption.textContent = captionText;
      }
      if (igModalDate) {
        igModalDate.textContent = item.dataset.date || extra.date || '2026';
      }
      if (igModalLink) {
        igModalLink.href =
          item.dataset.igUrl ||
          extra.igUrl ||
          'https://www.instagram.com/yastaley.photo/';
      }
      if (igModalCommentsList) {
        igModalCommentsList.innerHTML = '';
        (extra.comments || []).forEach((c) => {
          const div = document.createElement('div');
          div.className = 'ig-single-comment';
          div.innerHTML = `<strong>${c.user}</strong><span>${c.text}</span>`;
          igModalCommentsList.appendChild(div);
        });
      }

      igModal.classList.add('active');
      igModal.setAttribute('aria-hidden', 'false');
      body.style.overflow = 'hidden';
      return;
    }

    // Fallback para o lightbox já existente no HTML
    if (lightbox && lightboxImg) {
      lightboxImg.src = src;
      lightboxImg.alt = img.alt || '';
      if (lightboxCaption) {
        lightboxCaption.textContent = captionText;
      }
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      body.style.overflow = 'hidden';
    }
  }

  function closePhotoViewer() {
    if (igModal) {
      igModal.classList.remove('active');
      igModal.setAttribute('aria-hidden', 'true');
      if (igModalImg) igModalImg.src = '';
    }
    if (lightbox) {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      if (lightboxImg) lightboxImg.src = '';
    }
    body.style.overflow = '';
  }

  photoItems.forEach((item) => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => openPhotoViewer(item));
  });

  if (igCloseBtn) igCloseBtn.addEventListener('click', closePhotoViewer);
  if (igBackdrop) igBackdrop.addEventListener('click', closePhotoViewer);
  if (lightboxClose) lightboxClose.addEventListener('click', closePhotoViewer);

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closePhotoViewer();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const igOpen = igModal?.classList.contains('active');
      const lbOpen = lightbox?.classList.contains('is-open');
      if (igOpen || lbOpen) closePhotoViewer();
    }
  });
});