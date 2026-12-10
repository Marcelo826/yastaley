document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const switchBtns = document.querySelectorAll('.mode-switch__btn');
  const views = {
    creator: document.getElementById('view-creator'),
    photo: document.getElementById('view-photo'),
    coupons: document.getElementById('view-coupons'),
    backstage: document.getElementById('view-backstage'),
  };
  const brandTag = document.getElementById('brand-tag');

  const tagMap = {
    creator: 'Conteúdo & Direção Visual • @yastaley',
    photo: 'Fotografia Autoral & Palco • @yastaley.photo',
    coupons: 'Cupons & Lojas Parceiras • @yastaley',
    backstage: 'Making Of & Bastidores • @bystaley',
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

    // Pausa vídeos caso o usuário saia da aba Bastidores
    if (mode !== 'backstage') {
      document.querySelectorAll('#view-backstage video').forEach((v) => v.pause());
    }

    history.replaceState(null, '', `#${mode}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  switchBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.target));
  });

  const initialHash = window.location.hash.replace('#', '');
  if (views[initialHash]) {
    setMode(initialHash);
  }

  // Botões de copiar cupom
  const copyBtns = document.querySelectorAll('.btn-copy');
  copyBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.coupon;
      if (!code) return;

      try {
        await navigator.clipboard.writeText(code);
      } catch {
        const tempInput = document.createElement('input');
        tempInput.value = code;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      const originalText = btn.textContent;
      btn.textContent = 'Copiado!';
      btn.classList.add('is-copied');

      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('is-copied');
      }, 2000);
    });
  });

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

  const postDetailsByFile = {};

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