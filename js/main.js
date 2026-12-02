/* ==========================================================================
   CIAR Designs — Lightweight Portfolio Interactions (Vanilla JS + Bootstrap 5)
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG = {
    email: 'ciardesigns1@gmail.com',
    whatsappNumber: '917987749433', // +91 7987749433
    localIntroVideoPath: 'assets/videos/intro-video.mp4',
  };

  // ---------- Helpers ----------
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function copyText(text, triggerBtn, originalHtml) {
    if (!navigator.clipboard) {
      window.prompt('Copy to clipboard:', text);
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      if (!triggerBtn) return;
      triggerBtn.innerHTML = '<i class="bi bi-check2 me-1"></i>Copied!';
      setTimeout(() => {
        triggerBtn.innerHTML = originalHtml;
      }, 2000);
    });
  }

  // ---------- Footer Year & Navbar Scroll ----------
  const yearEl = $('#currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const navbar = $('#mainNavbar');
  const navLinks = $$('#navbarNav .nav-link');
  const navCollapseEl = $('#navbarNav');

  window.addEventListener(
    'scroll',
    () => {
      if (!navbar) return;
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    },
    { passive: true }
  );

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
      if (navCollapseEl && navCollapseEl.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(navCollapseEl).hide();
      }
    });
  });

  // ---------- Portfolio Category Filter ----------
  const filterBtns = $$('.filter-btn');
  const portfolioItems = $$('.portfolio-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      portfolioItems.forEach((item) => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !match);
      });
    });
  });

  // ---------- Portfolio Lightbox Modal ----------
  const modalEl = $('#portfolioModal');
  const modalInstance = modalEl && window.bootstrap ? new bootstrap.Modal(modalEl) : null;
  const modalTitle = $('#portfolioModalTitle');
  const modalCategory = $('#modalCategory');
  const modalMedia = $('#modalMediaContainer');
  const modalDesc = $('#modalDescription');
  const modalDeliverables = $('#modalDeliverables');
  const modalRequestBtn = $('#modalRequestSimilarBtn');
  let activeModalService = '';

  const modalBehanceLink = $('#modalBehanceLink');

  function showModalMedia({ title, categoryLabel, image, video, embedUrl, behanceUrl, description, deliverables, service, spinReveal, isVertical }) {
    if (!modalInstance) return;
    activeModalService = service || '';

    modalTitle.textContent = title || 'Project Preview';
    modalCategory.textContent = categoryLabel || 'Portfolio';
    modalDesc.textContent = description || '';
    modalDeliverables.textContent = deliverables || '';

    if (modalBehanceLink) {
      if (behanceUrl) {
        modalBehanceLink.href = behanceUrl;
        modalBehanceLink.classList.remove('d-none');
      } else {
        modalBehanceLink.classList.add('d-none');
      }
    }

    if (modalMedia) modalMedia.classList.toggle('is-vertical', Boolean(isVertical));
    if (embedUrl) {
      modalMedia.innerHTML = `<iframe src="${embedUrl}" title="${title || 'Video preview'}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    } else if (video) {
      modalMedia.innerHTML = `
        <video controls autoplay playsinline poster="${image || ''}">
          <source src="${video}" type="video/mp4" />
          Your browser does not support HTML5 video.
        </video>`;
    } else {
      const cls = spinReveal ? ' class="spade-modal-reveal"' : '';
      modalMedia.innerHTML = `<img${cls} src="${image || ''}" alt="${title || 'Portfolio preview'}" referrerpolicy="no-referrer" />`;
    }

    modalInstance.show();
  }

  function openProjectModal(card) {
    const { title, categoryLabel, image, video, embedUrl, behanceUrl, description, deliverables, service } = card.dataset;
    showModalMedia({ title, categoryLabel, image, video, embedUrl, behanceUrl, description, deliverables, service, spinReveal: false });
  }

  $$('.portfolio-card, .thumbnail-slide-trigger').forEach((card) => {
    card.addEventListener('click', () => openProjectModal(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(card);
      }
    });
  });

  // Sync Thumbnail Carousel counter, caption, strip highlight & zoom button
  const thumbCarousel = $('#thumbnailCarousel');
  const thumbCounter = $('#thumbSlideCounter');
  const thumbCaption = $('#activeThumbCaption');
  const zoomActiveThumbBtn = $('#zoomActiveThumbBtn');
  const stripButtons = $$('.thumb-strip-btn');

  if (thumbCarousel) {
    const slides = $$('.carousel-item', thumbCarousel);
    const updateThumbSlideUI = (activeIndex) => {
      if (thumbCounter) thumbCounter.textContent = `${activeIndex + 1} / ${slides.length}`;
      const trigger = slides[activeIndex]?.querySelector('.thumbnail-slide-trigger');
      if (thumbCaption && trigger) thumbCaption.textContent = trigger.dataset.title || '';
      stripButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
    };

    thumbCarousel.addEventListener('slid.bs.carousel', (e) => {
      updateThumbSlideUI(e.to);
    });

    if (zoomActiveThumbBtn) {
      zoomActiveThumbBtn.addEventListener('click', () => {
        const activeTrigger = thumbCarousel.querySelector('.carousel-item.active .thumbnail-slide-trigger');
        if (activeTrigger) openProjectModal(activeTrigger);
      });
    }
  }

  if (modalEl) {
    modalEl.addEventListener('hidden.bs.modal', () => {
      if (modalMedia) modalMedia.innerHTML = '';
    });
  }

  function prefillServiceAndScroll(serviceName) {
    const serviceSelect = $('#serviceSelect');
    if (serviceSelect && serviceName) {
      const option = Array.from(serviceSelect.options).find((o) => o.value === serviceName);
      if (option) serviceSelect.value = serviceName;
      const contactSection = $('#contact');
      if (contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    // Multi-page navigation: pass selected service via query string to inquiry.html
    const target = serviceName
      ? `inquiry.html?service=${encodeURIComponent(serviceName)}`
      : 'inquiry.html';
    window.location.href = target;
  }

  // On inquiry.html load, auto-select service if ?service=... is present in URL
  const urlService = new URLSearchParams(window.location.search).get('service');
  const inquiryServiceSelect = $('#serviceSelect');
  if (urlService && inquiryServiceSelect) {
    const match = Array.from(inquiryServiceSelect.options).find((o) => o.value === urlService);
    if (match) inquiryServiceSelect.value = urlService;
  }

  if (modalRequestBtn) {
    modalRequestBtn.addEventListener('click', () => {
      if (modalInstance) modalInstance.hide();
      prefillServiceAndScroll(activeModalService);
    });
  }

  $$('.book-service-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      prefillServiceAndScroll(btn.dataset.service);
    });
  });

  // ---------- Intro Video Player (Native MP4 if present, else Canvas Showreel) ----------
  const nativeVideo = $('#introNativeVideo');
  const reelCanvas = $('#introReelCanvas');
  const overlay = $('#introVideoOverlay');
  const playIntroBtn = $('#playIntroBtn');
  const toggleReelBtn = $('#toggleReelBtn');
  const restartReelBtn = $('#restartReelBtn');
  const sourceHint = $('#videoSourceHint');

  let useNativeVideo = false;
  let reelPlaying = false;
  let reelRafId = null;
  let reelStartTime = 0;
  let reelPausedElapsed = 0;
  const SLIDE_DURATION = 4200; // ms per slide

  const REEL_SLIDES = [
    {
      tag: '01 · WHO I AM',
      title: 'CIAR Designs Studio',
      subtitle: 'Video Editor & Visual Designer for Creators',
      imgSrc: 'assets/images/about/creator-studio.webp',
    },
    {
      tag: '02 · VIDEO & PODCASTS',
      title: 'Multi-Cam Podcast Editing',
      subtitle: 'Clean pacing, broadcast audio & vertical Reels',
      imgSrc: 'assets/images/podcasts/podcast-edit-1.jpg',
    },
    {
      tag: '03 · YOUTUBE PACKAGING',
      title: 'High-CTR Thumbnails',
      subtitle: 'Scroll-stopping visuals built for mobile & desktop',
      imgSrc: 'assets/images/thumbnails/thumb-creator.jpg',
    },
    {
      tag: '04 · PRINT & KEY ART',
      title: 'Creative Event Posters',
      subtitle: 'Bold typography & campaign artwork that stands out',
      imgSrc: 'assets/images/posters/poster-soundwave.jpg',
    },
  ];

  // Preload slide images for smooth canvas playback
  const loadedImages = REEL_SLIDES.map((slide) => {
    const img = new Image();
    img.src = slide.imgSrc;
    return img;
  });

  function drawShowreelFrame(elapsedMs) {
    if (!reelCanvas) return;
    const ctx = reelCanvas.getContext('2d');
    const w = reelCanvas.width;
    const h = reelCanvas.height;
    const totalDuration = REEL_SLIDES.length * SLIDE_DURATION;
    const loopMs = elapsedMs % totalDuration;
    const slideIdx = Math.floor(loopMs / SLIDE_DURATION);
    const slideProgress = (loopMs % SLIDE_DURATION) / SLIDE_DURATION;
    const slide = REEL_SLIDES[slideIdx];
    const img = loadedImages[slideIdx];

    ctx.fillStyle = '#0b0b0c';
    ctx.fillRect(0, 0, w, h);

    if (img && img.complete && img.naturalWidth > 0) {
      const scale = 1.04 + slideProgress * 0.06;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = w / h;
      let drawW = w * scale;
      let drawH = h * scale;
      if (imgRatio > canvasRatio) {
        drawW = drawH * imgRatio;
      } else {
        drawH = drawW / imgRatio;
      }
      const dx = (w - drawW) / 2;
      const dy = (h - drawH) / 2;
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    }

    // Cinematic vignette gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(9,11,16,0.35)');
    grad.addColorStop(0.55, 'rgba(9,11,16,0.52)');
    grad.addColorStop(1, 'rgba(9,11,16,0.92)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Animated studio audio waveform bars at bottom right
    const barCount = 24;
    for (let i = 0; i < barCount; i++) {
      const wave = Math.abs(Math.sin(elapsedMs * 0.006 + i * 0.55));
      const barH = 12 + wave * 34;
      ctx.fillStyle = i % 3 === 0 ? '#16a34a' : 'rgba(255,255,255,0.45)';
      ctx.fillRect(w - 310 + i * 10, h - 70 - barH, 5, barH);
    }

    // Pill tag
    ctx.fillStyle = 'rgba(21, 128, 61, 0.94)';
    ctx.beginPath();
    ctx.roundRect(64, h - 220, 270, 38, 19);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px "Inter", sans-serif';
    ctx.fillText(slide.tag, 84, h - 195);

    // Main Title & Subtitle
    ctx.font = '700 56px "Inter", sans-serif';
    ctx.fillText(slide.title, 64, h - 122);

    ctx.fillStyle = '#cfd6e4';
    ctx.font = '500 26px "Inter", sans-serif';
    ctx.fillText(slide.subtitle, 64, h - 78);

    // Progress bar across bottom
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, h - 8, w, 8);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, h - 8, w * (loopMs / totalDuration), 8);
  }

  function stepReel(timestamp) {
    if (!reelPlaying) return;
    if (!reelStartTime) reelStartTime = timestamp - reelPausedElapsed;
    const elapsed = timestamp - reelStartTime;
    reelPausedElapsed = elapsed;
    drawShowreelFrame(elapsed);
    reelRafId = requestAnimationFrame(stepReel);
  }

  function startShowreel() {
    if (overlay) overlay.classList.add('hidden');
    if (useNativeVideo && nativeVideo) {
      nativeVideo.play().catch(() => {});
      return;
    }
    if (!reelPlaying) {
      reelPlaying = true;
      reelStartTime = 0;
      reelRafId = requestAnimationFrame(stepReel);
    }
  }

  function toggleShowreel() {
    if (useNativeVideo && nativeVideo) {
      if (nativeVideo.paused) {
        if (overlay) overlay.classList.add('hidden');
        nativeVideo.play().catch(() => {});
      } else {
        nativeVideo.pause();
      }
      return;
    }
    if (reelPlaying) {
      reelPlaying = false;
      if (reelRafId) cancelAnimationFrame(reelRafId);
    } else {
      startShowreel();
    }
  }

  function restartShowreel() {
    if (useNativeVideo && nativeVideo) {
      nativeVideo.currentTime = 0;
      nativeVideo.play().catch(() => {});
      if (overlay) overlay.classList.add('hidden');
      return;
    }
    reelPausedElapsed = 0;
    reelStartTime = 0;
    if (!reelPlaying) startShowreel();
  }

  // Draw initial static frame behind overlay
  if (loadedImages[0]) {
    loadedImages[0].addEventListener('load', () => drawShowreelFrame(0));
  }
  setTimeout(() => drawShowreelFrame(0), 250);

  // Detect if local MP4 at assets/videos/intro-video.mp4 is available
  function activateNativeVideo() {
    if (useNativeVideo || !nativeVideo) return;
    useNativeVideo = true;
    nativeVideo.classList.remove('d-none');
    if (reelCanvas) reelCanvas.classList.add('d-none');
    if (sourceHint) {
      sourceHint.innerHTML =
        '<i class="bi bi-check-circle-fill text-success me-1"></i>Loaded video: <code>assets/videos/intro-video.mp4</code> (replace anytime)';
    }
  }

  if (nativeVideo) {
    if (nativeVideo.readyState >= 1) activateNativeVideo();
    nativeVideo.addEventListener('loadedmetadata', activateNativeVideo);
    nativeVideo.addEventListener('loadeddata', activateNativeVideo);
    nativeVideo.addEventListener('play', () => {
      if (overlay) overlay.classList.add('hidden');
    });
    nativeVideo.addEventListener('ended', () => {
      if (overlay) overlay.classList.remove('hidden');
    });
  }

  if (playIntroBtn) playIntroBtn.addEventListener('click', startShowreel);
  if (toggleReelBtn) toggleReelBtn.addEventListener('click', toggleShowreel);
  if (restartReelBtn) restartReelBtn.addEventListener('click', restartShowreel);

  // ---------- Copy Email Button ----------
  const copyEmailBtn = $('#copyEmailBtn');
  if (copyEmailBtn) {
    const orig = copyEmailBtn.innerHTML;
    copyEmailBtn.addEventListener('click', () => copyText(CONFIG.email, copyEmailBtn, orig));
  }

  // ---------- Inquiry Form -> Redirect to Mail (ciardesigns1@gmail.com) + WhatsApp ----------
  const inquiryForm = $('#inquiryForm');
  const successBox = $('#inquirySuccessBox');
  const gmailLink = $('#gmailComposeLink');
  const whatsappLink = $('#whatsappComposeLink');
  const copyInquiryBtn = $('#copyInquiryBtn');
  const sendWhatsappBtn = $('#sendViaWhatsappBtn');
  let lastFormattedInquiry = '';

  function getFormValues() {
    return {
      name: ($('#clientName')?.value || '').trim(),
      email: ($('#clientEmail')?.value || '').trim(),
      phone: ($('#clientPhone')?.value || '').trim() || 'Not provided',
      service: ($('#serviceSelect')?.value || '').trim() || 'General Creative Inquiry',
      timeline: ($('#projectTimeline')?.value || '').trim() || 'Flexible',
      message: ($('#projectMessage')?.value || '').trim(),
    };
  }

  function buildInquiryPayload(v) {
    const subject = `New Portfolio Inquiry: ${v.service} — ${v.name || 'Client'}`;
    const body = [
      `Hi CIAR Designs,`,
      ``,
      `I would like to inquire about a project:`,
      `----------------------------------------`,
      `Name: ${v.name}`,
      `Email: ${v.email}`,
      `Phone / WhatsApp: ${v.phone}`,
      `Service Needed: ${v.service}`,
      `Timeline / Link: ${v.timeline}`,
      ``,
      `Project Details:`,
      `${v.message}`,
      `----------------------------------------`,
      `Sent from CIAR Designs Portfolio`,
    ].join('\n');

    return { subject, body };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      inquiryForm.classList.add('was-validated');

      if (!inquiryForm.checkValidity()) return;

      const values = getFormValues();
      const { subject, body } = buildInquiryPayload(values);
      lastFormattedInquiry = `Subject: ${subject}\n\n${body}`;

      const encodedSubject = encodeURIComponent(subject);
      const encodedBody = encodeURIComponent(body);

      const mailtoUrl = `mailto:${CONFIG.email}?subject=${encodedSubject}&body=${encodedBody}`;
      const gmailWebUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        CONFIG.email
      )}&su=${encodedSubject}&body=${encodedBody}`;
      const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(
        `Hi CIAR Designs! My name is ${values.name} (${values.email}).\nService: ${values.service}\nTimeline: ${values.timeline}\nDetails: ${values.message}`
      )}`;

      if (gmailLink) gmailLink.href = gmailWebUrl;
      if (whatsappLink) whatsappLink.href = waUrl;
      if (successBox) successBox.classList.remove('d-none');

      // Redirect to default mail handler targeting ciardesigns1@gmail.com
      window.location.href = mailtoUrl;
    });
  }

  if (sendWhatsappBtn) {
    sendWhatsappBtn.addEventListener('click', () => {
      const values = getFormValues();
      const introText = values.name
        ? `Hi CIAR Designs! My name is ${values.name}${values.email ? ` (${values.email})` : ''}.\nService: ${values.service}\nTimeline: ${values.timeline}\nDetails: ${values.message || 'Looking to discuss a project.'}`
        : `Hi CIAR Designs! I visited your portfolio and would like to inquire about ${values.service}.`;

      window.open(
        `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(introText)}`,
        '_blank',
        'noopener,noreferrer'
      );
    });
  }

  if (copyInquiryBtn) {
    const orig = copyInquiryBtn.innerHTML;
    copyInquiryBtn.addEventListener('click', () => {
      copyText(lastFormattedInquiry || CONFIG.email, copyInquiryBtn, orig);
    });
  }

  // ---------- Graphic Design: Reusable 3D Spade-Card Deck Engine ----------
  function initSpadeDeck({
    cards,
    cardId,
    imgId,
    badgeId,
    counterId,
    categoryId,
    titleId,
    descId,
    deliverablesId,
    prevBtnId,
    nextBtnId,
    zoomBtnId,
    pillsWrapId,
    defaultService,
  }) {
    const spadeCard = $(cardId);
    const spadeImg = $(imgId);
    if (!spadeCard || !spadeImg || !cards.length) return;

    const spadeBadge = $(badgeId);
    const spadeCounter = $(counterId);
    const spadeCat = $(categoryId);
    const spadeTitle = $(titleId);
    const spadeDesc = $(descId);
    const spadeDeliv = $(deliverablesId);
    const prevBtn = $(prevBtnId);
    const nextBtn = $(nextBtnId);
    const zoomBtn = $(zoomBtnId);
    const pillsWrap = $(pillsWrapId);

    let currentIdx = 0;
    let isSpinning = false;

    function preloadIndex(idx) {
      const target = cards[(idx + cards.length) % cards.length];
      if (!target || !target.image) return;
      const pre = new Image();
      pre.referrerPolicy = 'no-referrer';
      pre.src = target.image;
    }
    preloadIndex(1);

    if (pillsWrap) {
      pillsWrap.innerHTML = cards
        .map(
          (c, i) =>
            `<button type="button" class="flavor-pill-btn${i === 0 ? ' active' : ''}" data-card-idx="${i}">${c.label}</button>`
        )
        .join('');
    }

    function applyCard(idx) {
      const card = cards[idx];
      spadeImg.src = card.image;
      spadeImg.alt = card.title;
      if (spadeBadge) spadeBadge.textContent = card.badge;
      if (spadeCounter) spadeCounter.textContent = `♠ ${idx + 1} / ${cards.length}`;
      if (spadeCat) spadeCat.textContent = card.category;
      if (spadeTitle) spadeTitle.textContent = card.title;
      if (spadeDesc) spadeDesc.textContent = card.desc;
      if (spadeDeliv) spadeDeliv.textContent = card.deliverables;

      if (pillsWrap) {
        $$('.flavor-pill-btn', pillsWrap).forEach((pill, i) => {
          pill.classList.toggle('active', i === idx);
        });
      }
    }

    function spinTo(targetIdx, direction = 'next') {
      if (isSpinning || targetIdx === currentIdx) return;
      isSpinning = true;
      const animClass = direction === 'prev' ? 'is-spinning-prev' : 'is-spinning-next';
      spadeCard.classList.remove('is-spinning-next', 'is-spinning-prev');
      void spadeCard.offsetWidth;
      spadeCard.classList.add(animClass);

      setTimeout(() => {
        currentIdx = (targetIdx + cards.length) % cards.length;
        applyCard(currentIdx);
        preloadIndex(currentIdx + 1);
      }, 240);

      setTimeout(() => {
        spadeCard.classList.remove(animClass);
        isSpinning = false;
      }, 580);
    }

    spadeCard.addEventListener('click', () => spinTo(currentIdx + 1, 'next'));
    spadeCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        spinTo(currentIdx + 1, 'next');
      }
    });

    if (nextBtn) nextBtn.addEventListener('click', () => spinTo(currentIdx + 1, 'next'));
    if (prevBtn) prevBtn.addEventListener('click', () => spinTo(currentIdx - 1, 'prev'));

    if (pillsWrap) {
      pillsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('.flavor-pill-btn');
        if (!btn) return;
        const idx = Number(btn.dataset.cardIdx);
        spinTo(idx, idx < currentIdx ? 'prev' : 'next');
      });
    }

    if (zoomBtn && modalInstance) {
      zoomBtn.addEventListener('click', () => {
        const card = cards[currentIdx];
        showModalMedia({
          title: card.title,
          categoryLabel: card.category,
          image: card.image,
          embedUrl: card.embedUrl || '',
          behanceUrl: card.behanceUrl || '',
          description: card.desc,
          deliverables: card.deliverables,
          service: defaultService,
          spinReveal: !card.embedUrl,
        });
      });
    }
  }

  const VELVEX_CARDS = [
    {
      label: 'Campaign',
      badge: 'Our Campaign',
      category: 'International Brand Campaign',
      title: 'Velvex — German Technology Lubricants & AdBlue Campaign',
      image: 'assets/images/velvex/velvex-01-campaign.webp',
      desc: '360-degree brand campaign for Nandan Petrochem Ltd (Velvex), uniting automotive key visuals, #FluidTechnology storytelling, and 3D event activations.',
      deliverables: 'Campaign Strategy Deck, Multi-Vehicle Key Visuals, 3D Booth & Van Branding',
    },
    {
      label: 'Brief',
      badge: 'Campaign Brief',
      category: 'Strategy & Objectives',
      title: 'Velvex Campaign Brief — Online & Offline Creative Strategy',
      image: 'assets/images/velvex/velvex-02-brief.webp',
      desc: 'Strategic brief focused on heightening brand awareness, building a unified story format, expanding community reach, and creating stand-out offline & online designs.',
      deliverables: 'Communication Strategy, Audience Targeting, Online + Offline Creative System',
    },
    {
      label: 'About Brand',
      badge: 'Brand Heritage',
      category: 'International Brand Identity',
      title: 'About Velvex — Nandan Petrochem Ltd (OEM Heritage Since 1992)',
      image: 'assets/images/velvex/velvex-03-about.webp',
      desc: 'Brand positioning deck highlighting Velvex aftermarket automotive lubricants, greases, and AdBlue engineered alongside major OEM partnerships.',
      deliverables: 'Brand Profile Slide, OEM Credibility Layout, Visual Guidelines',
    },
    {
      label: 'Concept',
      badge: 'Core Concept',
      category: 'Campaign Narrative',
      title: 'The Hand That Feeds You — #FluidTechnology Concept',
      image: 'assets/images/velvex/velvex-04-concept.webp',
      desc: 'Central campaign idea connecting the power of precision fluid engineering to keeping customer vehicles smooth, healthy, and high-performing.',
      deliverables: 'Core Creative Concept, Copywriting Direction, Brand Storytelling',
    },
    {
      label: 'Cruise+ Car',
      badge: 'Cruise+ 15W-40',
      category: 'Key Visual — Passenger Cars',
      title: 'Velvex Cruise+ 15W-40 — Passenger Car Key Visual',
      image: 'assets/images/velvex/velvex-05-cruise-car.webp',
      desc: '3D golden fluid hand pouring performance energy onto a modern car, paired with Cruise+ 15W-40 packshot and outdoor campaign layout.',
      deliverables: '3D Fluid Manipulation, Packshot Compositing, Outdoor/Social Key Visual',
    },
    {
      label: 'Tractor',
      badge: 'Multi Grade 20W-40',
      category: 'Key Visual — Agriculture',
      title: 'Velvex Multi Grade 20W-40 — Heavy-Duty Tractor Key Visual',
      image: 'assets/images/velvex/velvex-06-tractor.webp',
      desc: 'High-impact agricultural campaign visual showcasing the liquid gold hand protecting heavy-duty tractor engines under tough field conditions.',
      deliverables: 'Agricultural Campaign KV, Packshot Retouch, Print & Digital Banner',
    },
    {
      label: 'Zoom 4T',
      badge: 'Zoom Premium 4T',
      category: 'Key Visual — Two-Wheelers',
      title: 'Velvex Zoom Premium 4T — Two-Wheeler Motion Key Visual',
      image: 'assets/images/velvex/velvex-07-zoom-bike.webp',
      desc: 'High-speed urban scooter motion visual paired with #FluidTechnology golden energy trail and Zoom Premium 4T 1L packshot.',
      deliverables: 'Motion Blur Compositing, Product Integration, Social Campaign Post',
    },
    {
      label: 'Road & Beyond',
      badge: 'Super GT Turbo',
      category: 'Fleet & Commercial Campaign',
      title: 'For Your Road And Beyond — Full Fleet Range Key Visual',
      image: 'assets/images/velvex/velvex-08-road-beyond.webp',
      desc: 'Unified multi-vehicle showcase featuring bike, tractor, commercial truck, and SUV backed by the complete Velvex lubricant range.',
      deliverables: 'Multi-Vehicle Composite, Fleet Lineup Visual, Social Poll Creative',
    },
    {
      label: 'Booth 3D #1',
      badge: 'Exhibition Stall',
      category: '3D Event & Stall Design',
      title: 'Velvex 3D Trade Exhibition Stall — Perspective View',
      image: 'assets/images/velvex/velvex-09-booth-1.webp',
      desc: 'Custom 3D trade show booth design featuring overhead branded fascia, product display plinths, and illuminated campaign backdrop walls.',
      deliverables: '3D Stall Modeling, Branded Fascia & Backdrop Graphics, Lighting Render',
    },
    {
      label: 'Booth 3D #2',
      badge: 'Booth Front View',
      category: '3D Event & Stall Design',
      title: 'Velvex 3D Exhibition Stall — Symmetrical Front Elevation',
      image: 'assets/images/velvex/velvex-10-booth-2.webp',
      desc: 'Front-elevation 3D visualization displaying dual reception counters, central product podium, and side campaign lightboxes.',
      deliverables: '3D Front Elevation, Reception Counter Branding, Display Plinths',
    },
    {
      label: 'Van Rear',
      badge: 'Van Activity 3D',
      category: '3D Roadshow Vehicle Branding',
      title: 'Velvex Mobile Roadshow Van — Rear & Stage Display',
      image: 'assets/images/velvex/velvex-11-van-rear.webp',
      desc: 'Custom-fabricated promotional roadshow van featuring rear hero backdrop, tiered product display deck, and backlit Velvex headers.',
      deliverables: '3D Van Fabrication Concept, Rear Backdrop & Skirt Panels',
    },
    {
      label: 'Van Side',
      badge: 'Van Profile 3D',
      category: '3D Roadshow Vehicle Branding',
      title: 'Velvex Mobile Roadshow Van — Side Wrap & Canopy',
      image: 'assets/images/velvex/velvex-12-van-side.webp',
      desc: 'Full side-profile 3D van branding render showing cab wrap, Zoom 4T interior display wall, and high-visibility yellow/blue product fascia.',
      deliverables: 'Full Vehicle Wrap Design, Cab Graphics, Display Stage Layout',
    },
    {
      label: 'Van 3/4 View',
      badge: 'Van Open Stage',
      category: '3D Roadshow Vehicle Branding',
      title: 'Velvex Mobile Roadshow Van — 3/4 Multi-Panel Showcase',
      image: 'assets/images/velvex/velvex-13-van-open.webp',
      desc: '3/4 architectural render combining the For Your Road And Beyond, Cruise+, and Zoom 4T visuals inside an open-sided experiential activation truck.',
      deliverables: '360° Experiential Van Design, Multi-Panel Campaign Artwork',
    },
    {
      label: 'Van Activity',
      badge: 'Activation Render',
      category: '3D Roadshow Vehicle Branding',
      title: 'Velvex Van Activity — Cruise+ Experiential Roadshow Unit',
      image: 'assets/images/velvex/velvex-14-van-activity.webp',
      desc: 'Final Van Activity activation showcase highlighting the full-bleed Cruise+ passenger car billboard panel for regional dealer roadshows.',
      deliverables: 'Roadshow Van Activation Render, Dealer Campaign Graphics',
    },
  ];

  const PRODUCT_CARDS = [
    {
      label: 'Lineup',
      badge: 'Collection Lineup',
      category: 'Product Packaging & Shelf Lineup',
      title: 'The Cocoa Boutique — Gourmet Dragee Collection Lineup',
      image: 'assets/images/products/cocoa-collection-lineup.webp',
      desc: 'Complete 9+ flavor jar label family and marble studio shelf presentation designed for The Cocoa Boutique Gourmet Dragee Collection.',
      deliverables: 'Jar Label Packaging System, Full Lineup Key Visual, E-Commerce Banner',
    },
    {
      label: 'Campaign',
      badge: 'Campaign Promo',
      category: 'Multi-SKU Promotional Poster',
      title: 'The Cocoa Boutique — A Nutty, Fruity Surprise Campaign',
      image: 'assets/images/products/cocoa-nutty-fruity-promo.webp',
      desc: 'Multi-SKU promotional campaign poster showcasing Almond, Raisin, Cashew, and Peanut Dragee jars with warm botanical storytelling.',
      deliverables: 'Promotional Campaign Poster, Social Feed Ad, Brand Typography',
    },
    {
      label: 'Peanut',
      badge: 'Peanut Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Peanut Dragee — Crunchy Peanuts Coated in Rich Chocolate!',
      image: 'assets/images/products/cocoa-peanut-dragee.webp',
      desc: 'Dynamic splash product promotion ad for Peanut Dragee with custom mascot label, roasted peanuts, and chocolate splash compositing.',
      deliverables: 'Jar Label + Social Ad Creative',
    },
    {
      label: 'Milk',
      badge: 'Milk Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Butterscoth Milk Dragee — Har Bite Me Maza',
      image: 'assets/images/products/cocoa-milk-dragee.webp',
      desc: 'Regional Hindi-English social promotion ad for Classic Milk Dragee featuring milk splash dynamics and floating chocolate elements.',
      deliverables: 'Jar Label + Bilingual Social Ad',
    },
    {
      label: 'Orange',
      badge: 'Orange Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Butterscoth Orange Dragee — Taste the Zest',
      image: 'assets/images/products/cocoa-orange-dragee.webp',
      desc: 'Vibrant citrus-toned product promotion creative for Orange Flavoured Dragee with flying orange slices and bold packaging layout.',
      deliverables: 'Jar Label + Zesty Ad Creative',
    },
    {
      label: 'Raisin',
      badge: 'Raisin Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Raisin Dragee — Flavor that Pops',
      image: 'assets/images/products/cocoa-raisin-dragee.webp',
      desc: 'Deep plum studio product ad for Raisin Dragee (Classic Dark Choco) featuring floating raisins, cocoa chunks, and custom character label.',
      deliverables: 'Jar Label + Instagram Ad Creative',
    },
    {
      label: 'Strawberry',
      badge: 'Strawberry Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Butterscoth Strawberry Dragee — Craving Sorted',
      image: 'assets/images/products/cocoa-strawberry-dragee.webp',
      desc: 'Monochrome crimson product showcase for Strawberry Flavoured Dragee with floating berry halves and clean tagline placement.',
      deliverables: 'Jar Label + Social Campaign Post',
    },
    {
      label: 'Mango',
      badge: 'Mango Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Butterscoth Mango Dragee — Craving Sorted',
      image: 'assets/images/products/cocoa-mango-dragee.webp',
      desc: 'Golden tropical promotional visual for Mango Flavoured Dragee featuring floating mango cubes and crisp brand packaging.',
      deliverables: 'Jar Label + Tropical Promo Ad',
    },
    {
      label: 'Cashew',
      badge: 'Cashew Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Cashew Dragee — Craving Sorted',
      image: 'assets/images/products/cocoa-cashew-dragee.webp',
      desc: 'Warm roasted caramel-tone ad creative for Cashew Dragee (Milk Choco) with floating cashews, chocolate pieces, and mascot icon.',
      deliverables: 'Jar Label + Product Ad Visual',
    },
    {
      label: 'Almond',
      badge: 'Almond Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Almond Dragee — Snack Smart. Snack Better.',
      image: 'assets/images/products/cocoa-almond-dragee.webp',
      desc: 'Rich cocoa-toned social ad for Almond Dragee (Milk Dark Choco) positioned around smart everyday snacking.',
      deliverables: 'Jar Label + Brand Tagline Visual',
    },
    {
      label: 'Dark',
      badge: 'Dark Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Butterscoth Dark Dragee — Indulge the Dark Side',
      image: 'assets/images/products/cocoa-dark-dragee.webp',
      desc: 'Moody luxury dark chocolate promotional creative for Classic Dark Dragee with dramatic lighting and gold-black packaging.',
      deliverables: 'Jar Label + Luxury Ad Creative',
    },
    {
      label: 'Pistachio',
      badge: 'Pistachio Dragee',
      category: 'Product Design & Social Promotion',
      title: 'Butterscoth Pistachio Dragee — Flavor that Pops',
      image: 'assets/images/products/cocoa-pistachio-dragee.webp',
      desc: 'Fresh teal-and-pistachio product promo ad featuring floating pistachio nuts and crisp modern label typography.',
      deliverables: 'Jar Label + Social Ad Creative',
    },
  ];

  initSpadeDeck({
    cards: VELVEX_CARDS,
    cardId: '#velvexSpadeCard',
    imgId: '#velvexCardImg',
    badgeId: '#velvexCardBadge',
    counterId: '#velvexDeckCounter',
    categoryId: '#velvexCardCategory',
    titleId: '#velvexCardTitle',
    descId: '#velvexCardDesc',
    deliverablesId: '#velvexCardDeliverables',
    prevBtnId: '#prevVelvexCardBtn',
    nextBtnId: '#nextVelvexCardBtn',
    zoomBtnId: '#zoomVelvexCardBtn',
    pillsWrapId: '#velvexFlavorPills',
    defaultService: 'Full Creator Package (Edit + Thumbnails + Posters)',
  });

  initSpadeDeck({
    cards: PRODUCT_CARDS,
    cardId: '#productSpadeCard',
    imgId: '#productCardImg',
    badgeId: '#productCardBadge',
    counterId: '#productDeckCounter',
    categoryId: '#productCardCategory',
    titleId: '#productCardTitle',
    descId: '#productCardDesc',
    deliverablesId: '#productCardDeliverables',
    prevBtnId: '#prevProductCardBtn',
    nextBtnId: '#nextProductCardBtn',
    zoomBtnId: '#zoomProductCardBtn',
    pillsWrapId: '#productFlavorPills',
    defaultService: 'Creative Poster / Key Art',
  });

  // ---------- Behance Public Portfolio (42 Accessible Projects from behance.net/mohitmalviya) ----------
  const BEHANCE_PROJECTS = [
    { title: 'Freelance Video Editing Service', group: 'video', category: 'Video Editing', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/646aa8217536881.Y3JvcCwxMDgwLDg0NCwwLDUxNQ.jpg', url: 'https://www.behance.net/gallery/217536881/Freelance-Video-Editing-Service', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/UnTH-WrY-FE/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'Eloise Video Reel', group: 'video', category: 'Video Reel (3 Clips)', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/aa7fe1153591309.Y3JvcCw4MDgsNjMyLDAsNzg.jpg', url: 'https://www.behance.net/gallery/153591309/Eloise-Video-Reel', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/8cw6__TCSNV/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'Numerologist Video Editing Service', group: 'video', category: 'Video Editing (4 Clips)', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/07f38b244517397.Y3JvcCw4MDgsNjMyLDAsMA.png', url: 'https://www.behance.net/gallery/244517397/Numerologist-Video-editing-Service', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/DLfop-Wd2h6/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'Marvel Tea | Marvel Moments — Brief', group: 'video', category: 'Brand Video Ad', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/3c5ade234342643.Y3JvcCwxMTI1LDg4MCw5NCww.png', url: 'https://www.behance.net/gallery/234342643/Marvel-Tea-Marvel-Moments-Portfolio-Brief', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/Ksjj5D4hZ-t/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'Coca-Cola | Advertisement', group: 'video', category: 'Commercial Motion Ad', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/37bdbf147121711.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg', url: 'https://www.behance.net/gallery/147121711/Coca-cola-Advertisement', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/FnXoMThoN-G/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'Mogu Mogu Orange Drink', group: 'video', category: 'Product Motion Ad', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/c667e9148816697.Y3JvcCwxMDgwLDg0NCwwLDExNw.jpg', url: 'https://www.behance.net/gallery/148816697/Mogu-Mogu-Orange-Drink', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/SHmES72uA_z/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'FinYoddha Video Intro Animation', group: 'video', category: 'Intro Animation', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/36a495146831451.Y3JvcCw0MDQsMzE2LDc1OCwzODI.jpg', url: 'https://www.behance.net/gallery/146831451/FinYoddha-Video-Intro-Animation', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/Mxsj4Y-udni/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'Advertising Project', group: 'video', category: 'Advertising Video', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/b3e406253161315.Y3JvcCwxOTk5LDE1NjQsMCww.jpg', url: 'https://www.behance.net/gallery/253161315/Advertising-project', embedUrl: 'https://www-ccv.adobe.io/v1/player/ccv/G7MNiGLe7gx/embed?api_key=behance1&bgcolor=%23191919' },
    { title: 'Animation Work', group: 'video', category: 'YouTube Motion Reel', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/1878e1107290291.Y3JvcCw5MjAsNzIwLDM1Nyww.jpg', url: 'https://www.behance.net/gallery/107290291/animation-work', embedUrl: 'https://www.youtube.com/embed/7zznwmegJ_4' },

    { title: 'Logo Design (Identity Collection)', group: 'branding', category: 'Logo & Identity', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/c6998e253161407.Y3JvcCwxMTIwLDg3NiwwLDEwMg.png', url: 'https://www.behance.net/gallery/253161407/Logo-design' },
    { title: 'Logo Design Showcase', group: 'branding', category: 'Logo & Identity', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/e1bbbe253161159.Y3JvcCwxOTk5LDE1NjQsMCwyMTc.jpg', url: 'https://www.behance.net/gallery/253161159/Logo-Design' },
    { title: 'Logo Work', group: 'branding', category: 'Logo Marks', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/cafa3e146832159.Y3JvcCwyNTQwLDE5ODcsMTYzLDA.png', url: 'https://www.behance.net/gallery/146832159/Logo-Work' },
    { title: 'Graphic Portfolio', group: 'branding', category: 'Portfolio Showcase', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/fbf1b2240824051.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png', url: 'https://www.behance.net/gallery/240824051/Graphic-Portfolio' },
    { title: 'Portfolio / Resume / Creative Head', group: 'branding', category: 'Creative Direction', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/486324240823949.Y3JvcCwzNTA0LDI3NDAsMCwxMjU3.jpg', url: 'https://www.behance.net/gallery/240823949/Portfolio-Resume-Creative-Head' },
    { title: 'Graphic Design Portfolio + Video Editor', group: 'branding', category: 'Creative Portfolio', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/9bb00d187305841.Y3JvcCwxNDAwLDEwOTUsMCwyOTgw.jpg', url: 'https://www.behance.net/gallery/187305841/Graphic-Design-Portfolio-Video-Editor' },
    { title: 'Mohit Malviya — Brand Deck', group: 'branding', category: 'Personal Brand', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/a2aef2103455819.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg', url: 'https://www.behance.net/gallery/103455819/Mohit-Malviya' },
    { title: 'PORTFOLIO Showcase', group: 'branding', category: 'Design Deck', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/c283ab135875529.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg', url: 'https://www.behance.net/gallery/135875529/PORTFOLIO' },
    { title: 'Creative Services For JSPL', group: 'branding', category: 'Corporate Branding', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/8654ba170228065.Y3JvcCwxMTA0Niw4NjQwLDc0MzYsMA.jpg', url: 'https://www.behance.net/gallery/170228065/Creative-Services-For-JSPL' },

    { title: 'Velvex Brand Communication — Brief', group: 'campaign', category: 'Brand Campaign', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/a28102234343705.Y3JvcCwxMDAzLDc4NSwxOTgsMA.png', url: 'https://www.behance.net/gallery/234343705/Velvex-Brand-Communication-Portfolio-Brief' },
    { title: 'Ek Cup Marvel, Ek Pal Khushiyo Ka', group: 'campaign', category: 'FMCG Campaign', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/6d39ad234343309.Y3JvcCwxMDAzLDc4NSwxOTgsMA.png', url: 'https://www.behance.net/gallery/234343309/Ek-Cup-Marvel-Ek-Pal-Khushiyo-Ka' },
    { title: 'Bonn Bread Campaign', group: 'campaign', category: 'Brand Campaign', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/6c5d6d234343961.Y3JvcCwxMjAwLDkzOCwwLDEzMA.jpeg', url: 'https://www.behance.net/gallery/234343961/Bonn-Bread-Campaign' },
    { title: 'Fresca Juice Creative Poster', group: 'campaign', category: 'Creative Poster', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/b0f4d0234343861.Y3JvcCwxMDgwLDg0NCwwLDExNw.jpeg', url: 'https://www.behance.net/gallery/234343861/Fresca-Juice-Creative-Poster' },
    { title: 'Product Packaging For Healthcare Brand', group: 'campaign', category: 'Product Packaging', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/1ea438191359351.Y3JvcCwxOTk5LDE1NjQsMCwyMTc.jpg', url: 'https://www.behance.net/gallery/191359351/Product-Packaging-For-Healthcare-Brand' },
    { title: 'Everyuth Product Promotion', group: 'campaign', category: 'Product Promotion', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/cfe520148055229.Y3JvcCwxMDgwLDg0NCwwLDExNw.jpg', url: 'https://www.behance.net/gallery/148055229/Everyuth-Product-Promotion' },
    { title: 'Vatika Face Wash Project', group: 'campaign', category: 'Product Creative', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/29ef04148816389.Y3JvcCwzMjcyLDI1NTksMCwzNTY.jpg', url: 'https://www.behance.net/gallery/148816389/Vatika-Face-Wash-Project' },
    { title: 'Fanta Product', group: 'campaign', category: 'Product Visual', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/5ae6fa154106451.Y3JvcCwxMDgwLDg0NCwwLDUzNw.jpg', url: 'https://www.behance.net/gallery/154106451/Fanta-Product' },
    { title: 'BJP Newspaper Advertisement', group: 'campaign', category: 'Print Advertisement', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/d3deb1253161467.Y3JvcCwzODk4LDMwNDgsMCwxNDg1.jpg', url: 'https://www.behance.net/gallery/253161467/BJP-Newspaper-Advertisement' },
    { title: 'Posters Series', group: 'campaign', category: 'Poster Design', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/bb0703253161257.Y3JvcCwxOTk5LDE1NjQsMCww.jpg', url: 'https://www.behance.net/gallery/253161257/Posters' },
    { title: 'COVID-19 Awareness Poster — AAP', group: 'campaign', category: 'Public Awareness Poster', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/63bd24234343037.Y3JvcCw4NTMsNjY3LDAsMzA2.jpeg', url: 'https://www.behance.net/gallery/234343037/COVID-19-Awareness-Poster-Aam-Aadmi-Party' },
    { title: 'Dengue Awareness Poster — AAP', group: 'campaign', category: 'Public Awareness Poster', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/0815eb234343557.Y3JvcCwxMDkwLDg1Myw1Myww.jpeg', url: 'https://www.behance.net/gallery/234343557/Dengue-Awareness-Poster-Aam-Aadmi-Party' },
    { title: 'Advertisement Post Pipeline', group: 'campaign', category: 'Ad Creatives', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/23cc9d153592893.Y3JvcCw4MDgsNjMyLDAsMA.jpg', url: 'https://www.behance.net/gallery/153592893/Advertisement-post-Pipeline' },
    { title: 'Photo Manipulation', group: 'campaign', category: 'Digital Compositing', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/5032a6153593009.Y3JvcCwxMjgwLDEwMDEsMCwxMzk.jpg', url: 'https://www.behance.net/gallery/153593009/Photo-Manipulation' },
    { title: 'Carousel Post Design', group: 'campaign', category: 'Social Carousel', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/94d7f3153593567.Y3JvcCwxMjgwLDEwMDEsMCwxMzk.jpg', url: 'https://www.behance.net/gallery/153593567/carousel-post' },
    { title: 'Instagram Reel Thumbnail', group: 'campaign', category: 'Reel Cover', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/a70016186416271.Y3JvcCwxMDgwLDg0NCwwLDUzNw.jpg', url: 'https://www.behance.net/gallery/186416271/Instagram-Reel-Thumbnail' },
    { title: 'Social Media Post', group: 'campaign', category: 'Social Media Design', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/d86ef4147423037.Y3JvcCw0NTAwLDM1MTksMCw0OTA.jpg', url: 'https://www.behance.net/gallery/147423037/Social-Media-Post' },
    { title: 'Newsletter Banners', group: 'campaign', category: 'Email & Web Banners', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/e075e7103456033.Y3JvcCwxMjc4LDEwMDAsMTEwLDA.jpg', url: 'https://www.behance.net/gallery/103456033/News-Letter-Banners' },
    { title: 'Indian Navy Work', group: 'campaign', category: 'Editorial Graphic', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/0594d2146831609.Y3JvcCwxOTk5LDE1NjQsMCwyMTc.jpg', url: 'https://www.behance.net/gallery/146831609/Indian-Navy-Work' },
    { title: 'Creative Post', group: 'campaign', category: 'Social Visual', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/a97464153593239.Y3JvcCwxMjgwLDEwMDEsMCwxMzk.jpg', url: 'https://www.behance.net/gallery/153593239/Creative-Post' },
    { title: 'Concept Poster', group: 'campaign', category: 'Concept Art', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/607278147414219.Y3JvcCwxMDgwLDg0NCwwLDExNw.jpg', url: 'https://www.behance.net/gallery/147414219/Concept' },
    { title: 'Minimalist Advertising Posters', group: 'campaign', category: 'Minimalist Posters', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/8049ca146406169.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg', url: 'https://www.behance.net/gallery/146406169/Minimalist-advertising-posters' },
    { title: 'Chilli Pencil Manipulation', group: 'campaign', category: 'Creative Ad Manipulation', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/b25767146390931.Y3JvcCwzNTg3LDI4MDYsMzEwLDA.jpg', url: 'https://www.behance.net/gallery/146390931/Chilli-Pencil' },
    { title: 'Digital Sketching', group: 'campaign', category: 'Illustration', image: 'https://mir-s3-cdn-cf.behance.net/projects/404/d0974f134528645.Y3JvcCwxOTk5LDE1NjQsMCwyMTc.jpg', url: 'https://www.behance.net/gallery/134528645/Digital-Sketching' },
  ];

  const BEHANCE_VIDEO_CARDS = BEHANCE_PROJECTS.filter((p) => p.group === 'video').map((p) => ({
    label: p.title.split('—')[0].split('|')[0].trim().slice(0, 16),
    badge: p.category,
    category: 'Behance Video & Motion',
    title: p.title,
    image: p.image,
    embedUrl: p.embedUrl,
    behanceUrl: p.url,
    desc: `Uploaded to Behance (${p.category}). Click Play Video to watch the embedded player directly or view the full case study on Behance.`,
    deliverables: 'Playable Video Embed • Behance Portfolio Project',
  }));

  initSpadeDeck({
    cards: BEHANCE_VIDEO_CARDS,
    cardId: '#behanceVideoSpadeCard',
    imgId: '#behanceVideoCardImg',
    badgeId: '#behanceVideoCardBadge',
    counterId: '#behanceVideoDeckCounter',
    categoryId: '#behanceVideoCardCategory',
    titleId: '#behanceVideoCardTitle',
    descId: '#behanceVideoCardDesc',
    deliverablesId: '#behanceVideoCardDeliverables',
    prevBtnId: '#prevBehanceVideoBtn',
    nextBtnId: '#nextBehanceVideoBtn',
    zoomBtnId: '#zoomBehanceVideoBtn',
    pillsWrapId: '#behanceVideoPills',
    defaultService: 'Video & Podcast Editing',
  });


  const NEWSPAPER_CARDS = [
    {
      label: 'Print Ad #1',
      badge: 'Print Ad #1',
      category: 'Newspaper Print Advertisement',
      title: 'BJP Newspaper Advertisement — Print Campaign Layout #1',
      image: 'https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/3e3240253161467.6a61a8e82054a.jpg',
      behanceUrl: 'https://www.behance.net/gallery/253161467/BJP-Newspaper-Advertisement',
      desc: 'Full-page newspaper print advertisement featuring bold editorial typography, CMYK print hierarchy, and high-visibility campaign layout.',
      deliverables: 'Print-Ready Newspaper Layout • CMYK Press Artwork • Illustration & Branding',
    },
    {
      label: 'Print Ad #2',
      badge: 'Print Ad #2',
      category: 'Newspaper Print Advertisement',
      title: 'BJP Newspaper Advertisement — Print Campaign Layout #2',
      image: 'https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/9201d5253161467.6a61a8e820ba3.jpg',
      behanceUrl: 'https://www.behance.net/gallery/253161467/BJP-Newspaper-Advertisement',
      desc: 'Tall broadsheet newspaper advertisement layout designed for maximum regional print legibility, structured headline balance, and clean branding.',
      deliverables: 'Broadsheet Print Ad • Editorial Grid • Press-Ready Artwork',
    },
    {
      label: 'Print Ad #3',
      badge: 'Print Ad #3',
      category: 'Newspaper Print Advertisement',
      title: 'BJP Newspaper Advertisement — Print Campaign Layout #3',
      image: 'https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/73024d253161467.6a61a8e81feff.jpg',
      behanceUrl: 'https://www.behance.net/gallery/253161467/BJP-Newspaper-Advertisement',
      desc: 'Series continuation newspaper advertisement showcasing cohesive campaign messaging, print-safe contrast, and clean illustration framing.',
      deliverables: 'Newspaper Print Series • Typography & Layout • Campaign Print File',
    },
    {
      label: 'Print Ad #4',
      badge: 'Print Ad #4',
      category: 'Newspaper Print Advertisement',
      title: 'Vaishali Nagar 22 Schemes — Full-Page Hindi Newspaper Ad',
      image: 'assets/images/newspaper/newspaper-ad-4.jpg',
      desc: 'Full-page Hindi newspaper campaign layout detailing 22 public welfare initiatives with structured two-column typography and cutout compositing.',
      deliverables: 'Full-Page Hindi Print Ad • Typography Grid • Press-Ready CMYK Artwork',
    },
    {
      label: 'Print Ad #5',
      badge: 'Print Ad #5',
      category: 'Newspaper Print Advertisement',
      title: 'Vaishali Nagar Shakti Initiative — Newspaper Print Feature',
      image: 'assets/images/newspaper/newspaper-ad-5.jpg',
      desc: 'Two-part editorial newspaper advertisement combining an employment helpline announcement with a 22-point card-based infographic.',
      deliverables: 'Broadsheet Infographic Ad • Bilingual Callout • Press-Ready Print File',
    },
  ];

  initSpadeDeck({
    cards: NEWSPAPER_CARDS,
    cardId: '#newspaperSpadeCard',
    imgId: '#newspaperCardImg',
    badgeId: '#newspaperCardBadge',
    counterId: '#newspaperDeckCounter',
    categoryId: '#newspaperCardCategory',
    titleId: '#newspaperCardTitle',
    descId: '#newspaperCardDesc',
    deliverablesId: '#newspaperCardDeliverables',
    prevBtnId: '#prevNewspaperCardBtn',
    nextBtnId: '#nextNewspaperCardBtn',
    zoomBtnId: '#zoomNewspaperCardBtn',
    pillsWrapId: '#newspaperFlavorPills',
    defaultService: 'Creative Poster / Key Art',
  });

  // Paginated 6-Card Behance Archive Grid
  const archiveGrid = $('#behanceArchiveGrid');
  const archiveFilters = $('#behanceArchiveFilters');
  const pageStatus = $('#behancePageStatus');
  const rangeText = $('#behanceRangeText');
  const prevPageBtn = $('#behancePrevPageBtn');
  const nextPageBtn = $('#behanceNextPageBtn');

  if (archiveGrid) {
    const PAGE_SIZE = 6;
    let activeGroup = 'all';
    let currentPage = 0;

    function getFilteredProjects() {
      return activeGroup === 'all'
        ? BEHANCE_PROJECTS
        : BEHANCE_PROJECTS.filter((p) => p.group === activeGroup);
    }

    function renderArchivePage() {
      const items = getFilteredProjects();
      const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
      if (currentPage >= totalPages) currentPage = totalPages - 1;

      const start = currentPage * PAGE_SIZE;
      const slice = items.slice(start, start + PAGE_SIZE);

      archiveGrid.innerHTML = slice
        .map((p, idx) => {
          const isVideo = Boolean(p.embedUrl);
          return `
            <div class="col-md-6 col-lg-4">
              <article class="behance-archive-card" tabindex="0" role="button" data-bidx="${start + idx}">
                <div class="behance-archive-thumb">
                  <img src="${p.image}" alt="${p.title}" loading="lazy" referrerpolicy="no-referrer" />
                  <div class="portfolio-overlay">
                    <span class="media-type-pill">${isVideo ? '<i class="bi bi-play-circle-fill me-1 text-accent"></i>' : ''}${p.category}</span>
                    <span class="play-chip" aria-hidden="true"><i class="bi ${isVideo ? 'bi-play-fill fs-5' : 'bi-arrows-fullscreen'}"></i></span>
                  </div>
                </div>
                <div class="p-3">
                  <h3 class="h6 fw-bold mb-1 text-dark">${p.title}</h3>
                  <div class="small text-muted-custom">${isVideo ? 'Click to play video' : 'Click to inspect & open Behance'}</div>
                </div>
              </article>
            </div>`;
        })
        .join('');

      if (pageStatus) pageStatus.textContent = `Page ${currentPage + 1} of ${totalPages}`;
      if (rangeText) rangeText.textContent = `Showing ${start + 1}–${start + slice.length} of ${items.length} projects`;
      if (prevPageBtn) prevPageBtn.disabled = currentPage === 0;
      if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages - 1;
    }

    archiveGrid.addEventListener('click', (e) => {
      const cardEl = e.target.closest('.behance-archive-card');
      if (!cardEl) return;
      const items = getFilteredProjects();
      const proj = items[Number(cardEl.dataset.bidx)];
      if (!proj) return;
      showModalMedia({
        title: proj.title,
        categoryLabel: `Behance · ${proj.category}`,
        image: proj.image,
        embedUrl: proj.embedUrl || '',
        behanceUrl: proj.url,
        description: `Published on Mohit Malviya's Behance portfolio (${proj.category}).`,
        deliverables: proj.embedUrl ? 'Playable Video Embed • Full Case Study on Behance' : 'Graphic Design Showcase • Full Case Study on Behance',
        service: proj.group === 'video' ? 'Video & Podcast Editing' : 'Creative Poster / Key Art',
        spinReveal: !proj.embedUrl,
      });
    });

    if (archiveFilters) {
      archiveFilters.addEventListener('click', (e) => {
        const btn = e.target.closest('.flavor-pill-btn');
        if (!btn) return;
        $$('.flavor-pill-btn', archiveFilters).forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeGroup = btn.dataset.bfilter || 'all';
        currentPage = 0;
        renderArchivePage();
      });
    }

    if (prevPageBtn) {
      prevPageBtn.addEventListener('click', () => {
        if (currentPage > 0) {
          currentPage--;
          renderArchivePage();
        }
      });
    }

    if (nextPageBtn) {
      nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(getFilteredProjects().length / PAGE_SIZE);
        if (currentPage < totalPages - 1) {
          currentPage++;
          renderArchivePage();
        }
      });
    }

    renderArchivePage();
  }

  $$('.numerologist-expand-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      showModalMedia({
        title: btn.dataset.title || 'Numerologist Reel',
        categoryLabel: 'Video Editing • 9:16 Vertical Reel',
        embedUrl: btn.dataset.embed || '',
        behanceUrl: 'https://www.behance.net/gallery/244517397/Numerologist-Video-editing-Service',
        description: 'Vertical Reel edited in Adobe Premiere Pro & Photoshop for astrology and numerology client services.',
        deliverables: '9:16 Vertical Reel • Motion Graphics & Captions • Audio Mix',
        service: 'Video & Podcast Editing',
        isVertical: true,
      });
    });
  });

  // ---------- Portfolio Deep-Link Filter (?filter=podcast|thumbnail|graphic|newspaper) ----------
  const urlFilter = new URLSearchParams(window.location.search).get('filter');
  if (urlFilter && filterBtns.length) {
    const targetBtn = filterBtns.find((b) => b.dataset.filter === urlFilter);
    if (targetBtn) targetBtn.click();
  }

  // ---------- Top Scroll Progress Bar ----------
  const scrollBar = $('#scrollProgressBar');
  if (scrollBar) {
    window.addEventListener(
      'scroll',
      () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
        scrollBar.style.width = `${pct}%`;
      },
      { passive: true }
    );
  }

  // ---------- Scroll Reveal (IntersectionObserver) ----------
  const revealEls = $$('.reveal-up');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- Subtle 3D Mouse Tilt Effect (Hero & Book Cover) ----------
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // ---------- Count-Up Stat Animation (9+ Years) ----------
  $$('.count-up').forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    if (!target) return;
    let current = 1;
    const stepTime = Math.max(40, Math.floor(650 / target));
    const timer = setInterval(() => {
      current++;
      if (current >= target) {
        el.textContent = `${target}${suffix}`;
        clearInterval(timer);
      } else {
        el.textContent = `${current}${suffix}`;
      }
    }, stepTime);
  });

  // ---------- Hero Role Morpher ----------
  const morphEl = $('#heroRoleMorph');
  if (morphEl) {
    const roles = [
      'Podcast Video Edits',
      'High-CTR Thumbnails',
      'Velvex 360° Campaigns',
      'Product Packaging & Ads',
      '9:16 Vertical Reels',
    ];
    let roleIdx = 0;
    setInterval(() => {
      morphEl.classList.add('is-switching');
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        morphEl.textContent = roles[roleIdx];
        morphEl.classList.remove('is-switching');
      }, 240);
    }, 2600);
  }

  // ---------- Interactive Studio Timeline Scrubber ----------
  const SUITE_CLIPS = [
    {
      timecode: '00:00:12:04',
      tag: 'V1 • Podcast Edit',
      title: 'Multi-Cam Podcast Editing',
      desc: 'Synced cameras, crisp voice EQ, dynamic pacing & vertical Reels.',
      image: 'assets/images/podcasts/podcast-edit-1.jpg',
      link: 'portfolio.html?filter=podcast',
      pos: 'center',
    },
    {
      timecode: '00:15:08:19',
      tag: 'V2 • Thumbnails (7)',
      title: 'Green Sharks & STWS Thumbnails',
      desc: 'High-CTR YouTube packaging engineered for mobile and desktop feeds.',
      image: 'assets/images/thumbnails/thumb-greensharks-980cr.jpg',
      link: 'portfolio.html?filter=thumbnail',
      pos: 'center',
    },
    {
      timecode: '00:30:22:11',
      tag: 'V3 • International Brand',
      title: 'Velvex 360° Brand Campaign',
      desc: 'Automotive key visuals, #FluidTechnology storytelling, 3D booths & vans.',
      image: 'assets/images/velvex/velvex-05-cruise-car.webp',
      link: 'portfolio.html?filter=graphic',
      pos: 'center',
    },
    {
      timecode: '00:45:03:00',
      tag: 'FX • Product Design',
      title: 'The Cocoa Boutique Packaging',
      desc: '12-creative jar label system & promotional ad suite across 10+ flavors.',
      image: 'assets/images/products/cocoa-peanut-dragee.webp',
      link: 'portfolio.html?filter=graphic',
      pos: 'center',
    },
    {
      timecode: '01:00:18:22',
      tag: 'PR • Newspaper Ads',
      title: 'Full-Page Newspaper Print Ads',
      desc: 'High-impact regional print campaigns & structured editorial typography.',
      image: 'assets/images/newspaper/newspaper-ad-4.jpg',
      link: 'portfolio.html?filter=newspaper',
      pos: 'top',
    },
  ];

  const suiteImg = $('#suitePreviewImg');
  const suiteTimecode = $('#suiteTimecode');
  const suiteTag = $('#suiteClipTag');
  const suiteTitle = $('#suiteClipTitle');
  const suiteDesc = $('#suiteClipDesc');
  const suiteLink = $('#suiteExploreLink');
  const suiteScrubber = $('#suiteScrubber');
  const suiteTrackList = $('#suiteTrackList');
  const suiteAutoPlayBtn = $('#suiteAutoPlayBtn');

  if (suiteImg && suiteScrubber) {
    let activeClipIdx = 0;
    let autoScrub = true;
    let autoTimer = null;

    SUITE_CLIPS.forEach((c) => {
      const pre = new Image();
      pre.src = c.image;
    });

    function selectSuiteClip(idx) {
      activeClipIdx = (idx + SUITE_CLIPS.length) % SUITE_CLIPS.length;
      const clip = SUITE_CLIPS[activeClipIdx];
      suiteImg.style.opacity = '0.35';
      setTimeout(() => {
        suiteImg.src = clip.image;
        suiteImg.style.objectPosition = clip.pos || 'center';
        suiteImg.style.opacity = '1';
      }, 120);

      if (suiteTimecode) suiteTimecode.textContent = clip.timecode;
      if (suiteTag) suiteTag.textContent = clip.tag;
      if (suiteTitle) suiteTitle.textContent = clip.title;
      if (suiteDesc) suiteDesc.textContent = clip.desc;
      if (suiteLink) suiteLink.href = clip.link;
      suiteScrubber.value = String(activeClipIdx);

      if (suiteTrackList) {
        $$('.suite-track-clip', suiteTrackList).forEach((btn, i) => {
          btn.classList.toggle('active', i === activeClipIdx);
        });
      }
    }

    function startAutoScrub() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        if (autoScrub) selectSuiteClip(activeClipIdx + 1);
      }, 3400);
    }

    suiteScrubber.addEventListener('input', () => {
      autoScrub = false;
      if (suiteAutoPlayBtn) suiteAutoPlayBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i>Auto-Scrub';
      selectSuiteClip(Number(suiteScrubber.value));
    });

    if (suiteTrackList) {
      suiteTrackList.addEventListener('click', (e) => {
        const btn = e.target.closest('.suite-track-clip');
        if (!btn) return;
        autoScrub = false;
        if (suiteAutoPlayBtn) suiteAutoPlayBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i>Auto-Scrub';
        selectSuiteClip(Number(btn.dataset.clip));
      });
    }

    if (suiteAutoPlayBtn) {
      suiteAutoPlayBtn.addEventListener('click', () => {
        autoScrub = !autoScrub;
        suiteAutoPlayBtn.innerHTML = autoScrub
          ? '<i class="bi bi-pause-fill me-1"></i>Auto-Scrubbing'
          : '<i class="bi bi-play-fill me-1"></i>Auto-Scrub';
      });
    }

    startAutoScrub();
  }

  // ---------- Magnetic CTA Buttons & Cursor Card Spotlight ----------
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    $$('.spotlight-hover').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  // ---------- Prefill Timeline on inquiry.html if ?timeline=... is present ----------
  const urlTimeline = new URLSearchParams(window.location.search).get('timeline');
  const timelineInput = $('#projectTimeline');
  if (urlTimeline && timelineInput) {
    timelineInput.value = urlTimeline;
  }

  // ---------- Quick Turnaround & Scope Planner (services.html) ----------
  const estCategory = $('#estCategory');
  const estScale = $('#estScale');
  const estSpeed = $('#estSpeed');
  const estTitle = $('#estSummaryTitle');
  const estDeliv = $('#estSummaryDeliverables');
  const estSendBtn = $('#estSendBtn');

  if (estCategory && estScale && estSpeed) {
    const DELIVERABLE_MAP = {
      'Video & Podcast Editing': {
        Single: '4K Master Cut, EQ Audio Cleanup, Color Grade & 2 Vertical Reels',
        Pack: '4–8 Full Episodes or Reels, Synced Audio & Consistent Show Motion Graphics',
        Monthly: 'Weekly Podcast Production + 16–20 Vertical Shorts/Reels Monthly',
      },
      'YouTube Thumbnail Design': {
        Single: '1280x720 High-CTR Thumbnail + 1 A/B Test Variation',
        Pack: '4–8 Cohesive Episode Thumbnails with Layered PSD/Source Files',
        Monthly: 'Unlimited Scheduled Channel Thumbnails + CTR Refresh Reviews',
      },
      'Creative Poster / Key Art': {
        Single: 'Print-Ready 300 DPI Poster / Ad + Social Story & Feed Crops',
        Pack: 'Multi-SKU Product Packaging Labels or Newspaper Ad Series',
        Monthly: 'Ongoing Brand Campaign Visuals, Print Layouts & Social Creatives',
      },
      'Full Creator Package (Edit + Thumbnails + Posters)': {
        Single: '1 Full Video/Podcast Edit + Custom Thumbnail + Launch Promo Poster',
        Pack: '4 Episodes + 4 Thumbnails + 12 Reels + Launch Graphics',
        Monthly: 'Complete Creative Studio Partner (Video, Podcasts, Thumbnails & Branding)',
      },
    };

    function updateEstimate() {
      const cat = estCategory.value;
      const scale = estScale.value;
      const speed = estSpeed.value;
      const catLabel = estCategory.options[estCategory.selectedIndex].text;
      const scaleLabel = estScale.options[estScale.selectedIndex].text;
      const deliverables = DELIVERABLE_MAP[cat]?.[scale] || 'Custom Creative Scope';

      if (estTitle) estTitle.textContent = `${catLabel} • ${scaleLabel}`;
      if (estDeliv) estDeliv.textContent = `${deliverables} • Est. ${speed}`;
    }

    [estCategory, estScale, estSpeed].forEach((sel) => sel.addEventListener('change', updateEstimate));
    updateEstimate();

    if (estSendBtn) {
      estSendBtn.addEventListener('click', () => {
        const cat = estCategory.value;
        const scaleLabel = estScale.options[estScale.selectedIndex].text;
        const speed = estSpeed.value;
        const timelineNote = `${scaleLabel} — ${speed}`;
        window.location.href = `inquiry.html?service=${encodeURIComponent(cat)}&timeline=${encodeURIComponent(timelineNote)}`;
      });
    }
  }

  // ---------- Fast Click-to-Play Facade for 9:16 Reels ----------
  $$('.reel-facade').forEach((btn) => {
    btn.addEventListener('click', () => {
      const embed = btn.dataset.embed;
      const title = btn.dataset.title || 'Video Reel';
      if (!embed || !btn.parentElement) return;
      btn.parentElement.innerHTML = `<iframe src="${embed}" title="${title}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    });
  });

  // ---------- Global Audio Context Registry (Stops all sound on tab switch / minimize) ----------
  const activeAudioContexts = new Set();
  function registerAudioCtx(ac) {
    if (ac) activeAudioContexts.add(ac);
    return ac;
  }
  function silenceAllAudio() {
    activeAudioContexts.forEach((ac) => {
      if (ac && ac.state === 'running') {
        ac.suspend().catch(() => {});
      }
    });
  }
  // ---------- Background Music & UI Click Sound Engine (100% Free Web Audio API) ----------
  (() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    let ctx = null;
    let musicMaster = null;
    let musicFilter = null;
    let musicInterval = null;
    let musicPlaying = false;
    let chordStep = 0;

    let musicPref = localStorage.getItem('ciar_music_pref') !== 'off';
    let sfxPref = localStorage.getItem('ciar_sfx_pref') !== 'off';

    // Inject floating Music & Click SFX dock cleanly on all pages
    const dock = document.createElement('div');
    dock.className = 'audio-dock';
    dock.setAttribute('role', 'region');
    dock.setAttribute('aria-label', 'Website sound controls');
    dock.innerHTML = `
      <button type="button" id="toggleMusicBtn" class="audio-dock-btn" aria-pressed="false" title="Toggle ambient background music">
        <span class="audio-eq" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="audio-dock-label" id="musicBtnLabel">Music</span>
      </button>
      <span class="audio-dock-divider" aria-hidden="true"></span>
      <button type="button" id="toggleSfxBtn" class="audio-dock-btn${sfxPref ? ' is-active' : ''}" aria-pressed="${sfxPref}" title="Toggle click sound effects">
        <i class="bi ${sfxPref ? 'bi-volume-up-fill' : 'bi-volume-mute-fill'}" id="sfxBtnIcon"></i>
        <span class="audio-dock-label">SFX</span>
      </button>
    `;
    document.body.appendChild(dock);

    const toggleMusicBtn = $('#toggleMusicBtn');
    const musicBtnLabel = $('#musicBtnLabel');
    const toggleSfxBtn = $('#toggleSfxBtn');
    const sfxBtnIcon = $('#sfxBtnIcon');

    function ensureAudioContext() {
      if (!ctx) {
        ctx = registerAudioCtx(new AudioCtx());
        musicFilter = ctx.createBiquadFilter();
        musicFilter.type = 'lowpass';
        musicFilter.frequency.value = 660;
        musicFilter.Q.value = 0.7;

        musicMaster = ctx.createGain();
        musicMaster.gain.value = 0.055;

        musicFilter.connect(musicMaster);
        musicMaster.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    // Soft Apple-style studio ambient chord progression (Cmaj9 -> Am9 -> Fmaj9 -> G6)
    const CHORDS = [
      [130.81, 196.00, 246.94, 293.66], // Cmaj9
      [110.00, 164.81, 246.94, 261.63], // Am9
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 329.63], // G6
    ];

    function playAmbientChord() {
      if (!ctx || !musicPlaying) return;
      const now = ctx.currentTime;
      const notes = CHORDS[chordStep % CHORDS.length];
      chordStep++;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx % 2 === 0 ? 4 : -4), now);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.14, now + 0.9);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

        osc.connect(voiceGain);
        voiceGain.connect(musicFilter);
        osc.start(now);
        osc.stop(now + 3.6);
      });

      // Gentle soft chime accent
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(notes[notes.length - 1] * 2, now + 0.6);
      chimeGain.gain.setValueAtTime(0.0001, now + 0.6);
      chimeGain.gain.linearRampToValueAtTime(0.05, now + 0.68);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
      chime.connect(chimeGain);
      chimeGain.connect(musicFilter);
      chime.start(now + 0.6);
      chime.stop(now + 2.2);
    }

    function updateMusicUI() {
      if (!toggleMusicBtn) return;
      toggleMusicBtn.classList.toggle('is-active', musicPlaying);
      toggleMusicBtn.setAttribute('aria-pressed', String(musicPlaying));
      if (musicBtnLabel) {
        musicBtnLabel.textContent = musicPlaying ? 'Music On' : 'Music Off';
      }
    }

    function startMusic() {
      if (musicPlaying) return;
      ensureAudioContext();
      musicPlaying = true;
      updateMusicUI();
      playAmbientChord();
      musicInterval = setInterval(playAmbientChord, 3200);
    }

    function stopMusic() {
      musicPlaying = false;
      if (musicInterval) {
        clearInterval(musicInterval);
        musicInterval = null;
      }
      updateMusicUI();
    }

    function playClickSound(isCardFlip = false) {
      if (!sfxPref) return;
      ensureAudioContext();
      const now = ctx.currentTime;

      // Crisp short UI tactile click
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isCardFlip ? 560 : 760, now);
      osc.frequency.exponentialRampToValueAtTime(isCardFlip ? 210 : 280, now + 0.042);

      g.gain.setValueAtTime(0.065, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);

      // Subtle card swoosh when spinning 3D Spade Cards
      if (isCardFlip) {
        const bufSize = Math.floor(ctx.sampleRate * 0.09);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400, now);
        bp.frequency.exponentialRampToValueAtTime(420, now + 0.09);

        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.035, now);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

        noise.connect(bp);
        bp.connect(ng);
        ng.connect(ctx.destination);
        noise.start(now);
      }
    }

    // Global click sound on interactive controls (skipping the mute toggle itself when muting)
    document.addEventListener(
      'click',
      (e) => {
        const hit = e.target.closest('a, button, .portfolio-card, .spade-card, .behance-archive-card, .thumbnail-slide-trigger, input[type="range"]');
        if (!hit) return;
        if (hit.id === 'toggleSfxBtn') return;
        const isCard = hit.classList.contains('spade-card') || hit.id.includes('CardBtn');
        playClickSound(isCard);
      },
      { passive: true }
    );

    // Browser autoplay compliance: begin gentle music on first user interaction if enabled
    function unlockFirstInteraction(e) {
      if (e.target.closest('#toggleMusicBtn')) return;
      if (musicPref && !musicPlaying) {
        startMusic();
      }
      document.removeEventListener('pointerdown', unlockFirstInteraction);
      document.removeEventListener('keydown', unlockFirstInteraction);
    }

    document.addEventListener('pointerdown', unlockFirstInteraction, { passive: true });
    document.addEventListener('keydown', unlockFirstInteraction, { passive: true });

    if (toggleMusicBtn) {
      toggleMusicBtn.addEventListener('click', () => {
        if (musicPlaying) {
          musicPref = false;
          localStorage.setItem('ciar_music_pref', 'off');
          stopMusic();
        } else {
          musicPref = true;
          localStorage.setItem('ciar_music_pref', 'on');
          startMusic();
        }
      });
    }

    if (toggleSfxBtn) {
      toggleSfxBtn.addEventListener('click', () => {
        sfxPref = !sfxPref;
        localStorage.setItem('ciar_sfx_pref', sfxPref ? 'on' : 'off');
        toggleSfxBtn.classList.toggle('is-active', sfxPref);
        toggleSfxBtn.setAttribute('aria-pressed', String(sfxPref));
        if (sfxBtnIcon) {
          sfxBtnIcon.className = sfxPref ? 'bi bi-volume-up-fill' : 'bi bi-volume-mute-fill';
        }
        if (sfxPref) playClickSound(false);
      });
    }

    // Pause background music automatically if visitor plays native video
    if (nativeVideo) {
      nativeVideo.addEventListener('play', () => {
        if (musicPlaying) stopMusic();
      });
    }

    // Stop website music & sound effects when switching tabs or minimizing window
    function handleTabHide() {
      if (musicPlaying) stopMusic();
      silenceAllAudio();
      if (nativeVideo && !nativeVideo.paused) {
        nativeVideo.pause();
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        handleTabHide();
      }
    });

    window.addEventListener('pagehide', handleTabHide);

    updateMusicUI();
  })();

  // ---------- Mouse-Over Tricks (Smooth Cursor Halo & Trail Sparks on Desktop) ----------
  if (window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const follower = document.createElement('div');
    follower.className = 'cursor-glow-follower';
    document.body.appendChild(follower);

    let lastSparkTime = 0;
    document.addEventListener(
      'mousemove',
      (e) => {
        follower.style.opacity = '1';
        follower.style.left = `${e.clientX}px`;
        follower.style.top = `${e.clientY}px`;

        const overInteractive = Boolean(
          e.target.closest('a, button, .portfolio-card, .spade-card, .bento-card, .service-card, input, select')
        );
        follower.classList.toggle('is-hovering', overInteractive);

        const now = performance.now();
        if (now - lastSparkTime > 48 && !e.target.closest('#cutterTrack')) {
          lastSparkTime = now;
          const spark = document.createElement('span');
          spark.className = 'cursor-trail-spark';
          spark.style.left = `${e.clientX}px`;
          spark.style.top = `${e.clientY}px`;
          spark.style.background = overInteractive ? '#0b0b0c' : '#22c55e';
          document.body.appendChild(spark);
          setTimeout(() => spark.remove(), 600);
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      follower.style.opacity = '0';
    });
  }

  // ---------- Beat Cutter — Video Editing Rhythm Game ----------
  const cutterCard = $('#cutterCard');
  const cutterMonitor = $('#cutterMonitor');
  const cutterPreviewImg = $('#cutterPreviewImg');
  const cutterSceneLabel = $('#cutterSceneLabel');
  const cutterTimerBadge = $('#cutterTimerBadge');
  const cutterRatingPop = $('#cutterRatingPop');
  const cutterTrack = $('#cutterTrack');
  const cutterMarkersLayer = $('#cutterMarkersLayer');
  const cutterPlayhead = $('#cutterPlayhead');
  const cutterScoreEl = $('#cutterScore');
  const cutterStreakEl = $('#cutterStreak');
  const cutterCutsEl = $('#cutterCuts');
  const cutterBestEl = $('#cutterBest');
  const cutterStatusEl = $('#cutterStatusText');
  const cutterStartBtn = $('#cutterStartBtn');
  const cutterCutBtn = $('#cutterCutBtn');
  const cutterTempoSelect = $('#cutterTempoSelect');

  if (cutterTrack && cutterStartBtn && cutterCutBtn) {
    const CUTTER_SCENES = [
      { label: 'CLIP 01 • PODCAST HOOK', image: 'assets/images/podcasts/podcast-edit-1.jpg', pos: 'center' },
      { label: 'CLIP 02 • VELVEX CRUISE+ KV', image: 'assets/images/velvex/velvex-05-cruise-car.webp', pos: 'center' },
      { label: 'CLIP 03 • STWS THUMBNAIL', image: 'assets/images/thumbnails/thumb-stws-genelia.jpg', pos: 'center' },
      { label: 'CLIP 04 • COCOA PACKAGING', image: 'assets/images/products/cocoa-peanut-dragee.webp', pos: 'center' },
      { label: 'CLIP 05 • ZOOM 4T MOTION', image: 'assets/images/velvex/velvex-07-zoom-bike.webp', pos: 'center' },
      { label: 'CLIP 06 • GREEN SHARKS 980CR', image: 'assets/images/thumbnails/thumb-greensharks-980cr.jpg', pos: 'center' },
      { label: 'CLIP 07 • PRINT BROADSHEET', image: 'assets/images/newspaper/newspaper-ad-4.jpg', pos: 'top' },
    ];

    let score = 0;
    let streak = 0;
    let cutsCount = 0;
    let sceneIdx = 0;
    let timeRemaining = 25.0;
    let running = false;
    let playheadPct = 8; // 0..100
    let markers = [];
    let rafId = null;
    let lastFrameTime = 0;
    let bestScore = Number(localStorage.getItem('ciar_cutter_best') || 0);
    if (cutterBestEl) cutterBestEl.textContent = String(bestScore);

    // Preload the 7 cut-scene frames smoothly
    CUTTER_SCENES.forEach((s) => {
      const pre = new Image();
      pre.src = s.image;
    });

    // Web Audio Razor Snap + Beat Sound
    let cutterAudioCtx = null;
    function playRazorSfx(rating) {
      if (localStorage.getItem('ciar_sfx_pref') === 'off') return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!cutterAudioCtx) cutterAudioCtx = registerAudioCtx(new AC());
      if (cutterAudioCtx.state === 'suspended') cutterAudioCtx.resume().catch(() => {});

      const now = cutterAudioCtx.currentTime;
      const osc = cutterAudioCtx.createOscillator();
      const gain = cutterAudioCtx.createGain();

      if (rating === 'perfect' || rating === 'clean') {
        // Snappy razor blade transient + rising harmonic tone
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(rating === 'perfect' ? 920 : 680, now);
        osc.frequency.exponentialRampToValueAtTime(rating === 'perfect' ? 1480 : 940, now + 0.075);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

        const sub = cutterAudioCtx.createOscillator();
        const sg = cutterAudioCtx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(160, now);
        sub.frequency.exponentialRampToValueAtTime(55, now + 0.08);
        sg.gain.setValueAtTime(0.15, now);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        sub.connect(sg);
        sg.connect(cutterAudioCtx.destination);
        sub.start(now);
        sub.stop(now + 0.1);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(170, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      }

      osc.connect(gain);
      gain.connect(cutterAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    function showRating(text, isMiss = false) {
      if (!cutterRatingPop) return;
      cutterRatingPop.textContent = text;
      cutterRatingPop.classList.remove('is-show', 'is-miss');
      void cutterRatingPop.offsetWidth;
      if (isMiss) cutterRatingPop.classList.add('is-miss');
      cutterRatingPop.classList.add('is-show');
    }

    function cutToNextScene() {
      sceneIdx = (sceneIdx + 1) % CUTTER_SCENES.length;
      const sc = CUTTER_SCENES[sceneIdx];
      if (cutterPreviewImg) {
        cutterPreviewImg.src = sc.image;
        cutterPreviewImg.style.objectPosition = sc.pos;
      }
      if (cutterSceneLabel) cutterSceneLabel.textContent = sc.label;
      if (cutterMonitor) {
        cutterMonitor.classList.remove('is-cut-punch');
        void cutterMonitor.offsetWidth;
        cutterMonitor.classList.add('is-cut-punch');
      }
    }

    function spawnTimelinePassMarkers() {
      if (!cutterMarkersLayer) return;
      // 4 crisp beat markers distributed across the timeline pass
      const slots = [22, 44, 67, 88].map((base) => base + (Math.random() * 6 - 3));
      markers = slots.map((pct, i) => {
        const el = document.createElement('span');
        el.className = 'beat-marker';
        el.style.left = `${pct}%`;
        return { pct, state: 'pending', el, id: i };
      });
      cutterMarkersLayer.innerHTML = '';
      markers.forEach((m) => cutterMarkersLayer.appendChild(m.el));
    }

    function finishEditRound() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);

      let rank = 'Rhythm Editor';
      if (score >= 450) rank = 'Frame-Accurate Director!';
      else if (score >= 280) rank = 'Senior Cutter!';
      else if (score >= 150) rank = 'Timeline Ninja!';

      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('ciar_cutter_best', String(bestScore));
        if (cutterBestEl) cutterBestEl.textContent = String(bestScore);
      }

      if (cutterStartBtn) cutterStartBtn.innerHTML = '<i class="bi bi-arrow-repeat me-1"></i>Cut Again';
      if (cutterStatusEl) cutterStatusEl.textContent = `Wrap! ${rank} (${cutsCount} cuts)`;
      showRating(`${rank}`, false);
    }

    function tickTimeline(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      timeRemaining = Math.max(0, timeRemaining - dt);
      if (cutterTimerBadge) cutterTimerBadge.textContent = `${timeRemaining.toFixed(1)}s`;
      if (timeRemaining <= 0) {
        finishEditRound();
        return;
      }

      const speedPctPerSec = Number(cutterTempoSelect?.value || 26);
      playheadPct += speedPctPerSec * dt;

      // Highlight markers when playhead is inside cut window & mark missed if passed
      let anyInZone = false;
      markers.forEach((m) => {
        if (m.state === 'pending') {
          const inZone = Math.abs(playheadPct - m.pct) <= 5.2;
          m.el.classList.toggle('is-in-zone', inZone);
          if (inZone) anyInZone = true;

          if (playheadPct > m.pct + 5.2) {
            m.state = 'missed';
            m.el.classList.remove('is-in-zone');
            m.el.classList.add('is-missed');
            streak = 0;
            if (cutterStreakEl) cutterStreakEl.textContent = '0x';
          }
        }
      });
      if (cutterCutBtn) cutterCutBtn.classList.toggle('is-ready-cut', anyInZone);

      // Loop playhead smoothly to next timeline bar with fresh beat markers
      if (playheadPct >= 98) {
        playheadPct = 4;
        spawnTimelinePassMarkers();
      }

      if (cutterPlayhead) cutterPlayhead.style.left = `${playheadPct}%`;
      rafId = requestAnimationFrame(tickTimeline);
    }

    function startEditRound() {
      score = 0;
      streak = 0;
      cutsCount = 0;
      timeRemaining = 25.0;
      playheadPct = 4;
      running = true;

      if (cutterScoreEl) cutterScoreEl.textContent = '0';
      if (cutterStreakEl) cutterStreakEl.textContent = '0x';
      if (cutterCutsEl) cutterCutsEl.textContent = '0';
      if (cutterTimerBadge) cutterTimerBadge.textContent = '25.0s';
      if (cutterStartBtn) { cutterStartBtn.innerHTML = '<i class="bi bi-stop-fill me-1"></i>Stop'; cutterStartBtn.blur(); }
      if (cutterStatusEl) cutterStatusEl.textContent = 'Press SPACE on each green marker!';

      spawnTimelinePassMarkers();
      lastFrameTime = performance.now();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tickTimeline);
    }

    function performRazorCut() {
      if (!running) {
        startEditRound();
        return;
      }

      // Find closest pending beat marker
      let bestMarker = null;
      let bestDist = Infinity;
      markers.forEach((m) => {
        if (m.state !== 'pending') return;
        const d = Math.abs(playheadPct - m.pct);
        if (d < bestDist) {
          bestDist = d;
          bestMarker = m;
        }
      });

      if (bestMarker && bestDist <= 5.2) {
        const isPerfect = bestDist <= 2.3;
        bestMarker.state = 'hit';
        bestMarker.el.classList.add('is-hit');

        streak++;
        cutsCount++;
        const gained = (isPerfect ? 50 : 25) + Math.min(streak - 1, 6) * 5;
        score += gained;

        if (cutterScoreEl) cutterScoreEl.textContent = String(score);
        if (cutterStreakEl) cutterStreakEl.textContent = `${streak}x`;
        if (cutterCutsEl) cutterCutsEl.textContent = String(cutsCount);

        showRating(isPerfect ? `FRAME PERFECT! +${gained}` : `CLEAN CUT! +${gained}`, false);
        playRazorSfx(isPerfect ? 'perfect' : 'clean');
        cutToNextScene();
      } else {
        streak = 0;
        score = Math.max(0, score - 5);
        if (cutterScoreEl) cutterScoreEl.textContent = String(score);
        if (cutterStreakEl) cutterStreakEl.textContent = '0x';
        if (cutterCard) {
          cutterCard.classList.remove('is-shake');
          void cutterCard.offsetWidth;
          cutterCard.classList.add('is-shake');
        }
        showRating('OFF BEAT -5', true);
        playRazorSfx('miss');
      }
    }

    // Draw initial idle preview markers
    spawnTimelinePassMarkers();

    cutterStartBtn.addEventListener('click', () => {
      if (running) {
        finishEditRound();
      } else {
        startEditRound();
      }
    });

    cutterCutBtn.addEventListener('click', performRazorCut);
    cutterTrack.addEventListener('click', performRazorCut);

    document.addEventListener('keydown', (e) => {
      if (!running) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        performRazorCut();
      }
    });
  }

  // ---------- Studio Arcade Switcher + Color Grade Match + CTR Thumbnail Duel ----------
  const arcadeTabBar = $('#arcadeTabBar');
  const arcadePanels = $$('.arcade-panel');

  if (arcadeTabBar && arcadePanels.length) {
    arcadeTabBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-game]');
      if (!btn) return;
      const targetGame = btn.dataset.game;

      $$('[data-game]', arcadeTabBar).forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      arcadePanels.forEach((panel) => {
        panel.classList.toggle('d-none', panel.dataset.gamePanel !== targetGame);
      });
    });
  }

  // Shared subtle arcade feedback tone (uses existing SFX setting)
  let arcadeCtx = null;
  function playArcadeFeedback(isSuccess) {
    if (localStorage.getItem('ciar_sfx_pref') === 'off') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!arcadeCtx) arcadeCtx = registerAudioCtx(new AC());
    if (arcadeCtx.state === 'suspended') arcadeCtx.resume().catch(() => {});

    const now = arcadeCtx.currentTime;
    const freqs = isSuccess ? [523.25, 659.25, 783.99] : [220, 165];
    freqs.forEach((f, idx) => {
      const osc = arcadeCtx.createOscillator();
      const g = arcadeCtx.createGain();
      osc.type = isSuccess ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.08, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.16);
      osc.connect(g);
      g.connect(arcadeCtx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.18);
    });
  }

  // GAME 2: Color Grade Match
  const gradeTargetImg = $('#gradeTargetImg');
  const gradeUserImg = $('#gradeUserImg');
  const sliderBright = $('#sliderBright');
  const sliderContrast = $('#sliderContrast');
  const sliderSat = $('#sliderSat');
  const valBright = $('#valBright');
  const valContrast = $('#valContrast');
  const valSat = $('#valSat');
  const gradeLockBtn = $('#gradeLockBtn');
  const gradeResetBtn = $('#gradeResetBtn');
  const gradeNextBtn = $('#gradeNextBtn');
  const gradeRoundEl = $('#gradeRound');
  const gradeMatchEl = $('#gradeMatchPct');
  const gradeScoreEl = $('#gradeScore');
  const gradeBestEl = $('#gradeBest');
  const gradeFeedbackEl = $('#gradeFeedbackText');

  if (gradeTargetImg && gradeUserImg && sliderBright && sliderContrast && sliderSat) {
    const GRADE_SHOTS = [
      { image: 'assets/images/podcasts/podcast-edit-1.jpg', b: 112, c: 128, s: 120, look: 'Warm Podcast Cinema' },
      { image: 'assets/images/velvex/velvex-05-cruise-car.webp', b: 106, c: 138, s: 135, look: 'Punchy Commercial Ad' },
      { image: 'assets/images/thumbnails/thumb-stws-christmas.jpg', b: 115, c: 122, s: 145, look: 'Vibrant YouTube Pop' },
      { image: 'assets/images/velvex/velvex-06-tractor.webp', b: 92, c: 145, s: 115, look: 'Moody Golden Hour' },
      { image: 'assets/images/about/creator-studio.webp', b: 96, c: 132, s: 82, look: 'Clean Editorial Slate' },
    ];

    let gRound = 0;
    let gScore = 0;
    let locked = false;
    let gBest = Number(localStorage.getItem('ciar_grade_best') || 0);
    if (gradeBestEl) gradeBestEl.textContent = String(gBest);

    function applyUserFilter() {
      const b = sliderBright.value;
      const c = sliderContrast.value;
      const s = sliderSat.value;
      gradeUserImg.style.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
      if (valBright) valBright.textContent = `${b}%`;
      if (valContrast) valContrast.textContent = `${c}%`;
      if (valSat) valSat.textContent = `${s}%`;
    }

    function resetSliders() {
      sliderBright.value = '100';
      sliderContrast.value = '100';
      sliderSat.value = '100';
      applyUserFilter();
    }

    function loadGradeRound(idx) {
      gRound = idx;
      locked = false;
      const shot = GRADE_SHOTS[gRound];
      gradeTargetImg.src = shot.image;
      gradeUserImg.src = shot.image;
      gradeTargetImg.style.filter = `brightness(${shot.b}%) contrast(${shot.c}%) saturate(${shot.s}%)`;
      resetSliders();

      if (gradeRoundEl) gradeRoundEl.textContent = `${gRound + 1} / ${GRADE_SHOTS.length}`;
      if (gradeLockBtn) gradeLockBtn.disabled = false;
      if (gradeNextBtn) gradeNextBtn.classList.add('d-none');
      if (gradeFeedbackEl) {
        gradeFeedbackEl.textContent = `Shot ${gRound + 1} (${shot.look}): Match the target grade on the left!`;
      }
    }

    [sliderBright, sliderContrast, sliderSat].forEach((sl) => {
      sl.addEventListener('input', applyUserFilter);
    });

    if (gradeResetBtn) gradeResetBtn.addEventListener('click', resetSliders);

    if (gradeLockBtn) {
      gradeLockBtn.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        gradeLockBtn.disabled = true;

        const shot = GRADE_SHOTS[gRound];
        const diff =
          Math.abs(Number(sliderBright.value) - shot.b) +
          Math.abs(Number(sliderContrast.value) - shot.c) +
          Math.abs(Number(sliderSat.value) - shot.s);
        const accuracy = Math.max(0, Math.round(100 - diff * 0.55));
        const pts = accuracy >= 90 ? 100 : accuracy >= 75 ? 70 : Math.max(15, accuracy);

        gScore += pts;
        if (gradeMatchEl) gradeMatchEl.textContent = `${accuracy}%`;
        if (gradeScoreEl) gradeScoreEl.textContent = String(gScore);

        if (gScore > gBest) {
          gBest = gScore;
          localStorage.setItem('ciar_grade_best', String(gBest));
          if (gradeBestEl) gradeBestEl.textContent = String(gBest);
        }

        playArcadeFeedback(accuracy >= 75);
        const isLast = gRound >= GRADE_SHOTS.length - 1;
        if (gradeFeedbackEl) {
          gradeFeedbackEl.textContent = isLast
            ? `${accuracy}% match (+${pts} pts)! Final Colorist Score: ${gScore} / 500.`
            : `${accuracy}% match (+${pts} pts)! Target was ${shot.b}% Exp / ${shot.c}% Con / ${shot.s}% Sat.`;
        }
        if (gradeNextBtn) {
          gradeNextBtn.innerHTML = isLast
            ? 'Play Again <i class="bi bi-arrow-repeat ms-1"></i>'
            : 'Next Shot <i class="bi bi-arrow-right ms-1"></i>';
          gradeNextBtn.classList.remove('d-none');
        }
      });
    }

    if (gradeNextBtn) {
      gradeNextBtn.addEventListener('click', () => {
        if (gRound >= GRADE_SHOTS.length - 1) {
          gScore = 0;
          if (gradeScoreEl) gradeScoreEl.textContent = '0';
          if (gradeMatchEl) gradeMatchEl.textContent = '—';
          loadGradeRound(0);
        } else {
          loadGradeRound(gRound + 1);
        }
      });
    }

    loadGradeRound(0);
  }

  // GAME 3: CTR Thumbnail Duel
  const ctrRoundEl = $('#ctrRound');
  const ctrScoreEl = $('#ctrScore');
  const ctrStreakEl = $('#ctrStreak');
  const ctrBestEl = $('#ctrBest');
  const ctrOptionA = $('#ctrOptionA');
  const ctrOptionB = $('#ctrOptionB');
  const ctrImgA = $('#ctrImgA');
  const ctrImgB = $('#ctrImgB');
  const ctrTitleA = $('#ctrTitleA');
  const ctrTitleB = $('#ctrTitleB');
  const ctrFeedback = $('#ctrFeedback');
  const ctrNextBtn = $('#ctrNextBtn');
  const ctrRestartBtn = $('#ctrRestartBtn');

  if (ctrOptionA && ctrOptionB && ctrImgA && ctrImgB) {
    const CTR_DUELS = [
      {
        imgA: 'assets/images/thumbnails/thumb-greensharks-980cr.jpg',
        titleA: '"From Rs. 400/Month to a ₹980 Crore Listed Company"',
        imgB: 'assets/images/thumbnails/thumb-greensharks-batliboi.jpg',
        titleB: '"Episode 14: Interview With Business Owner Today"',
        winner: 'A',
        reason: 'Specific numeric contrast (Rs. 400 → ₹980 Cr) creates an instant curiosity gap on mobile feeds!',
      },
      {
        imgA: 'assets/images/thumbnails/thumb-stws-christmas.jpg',
        titleA: '"Podcast Episode About Holiday Traditions"',
        imgB: 'assets/images/thumbnails/thumb-stws-genelia.jpg',
        titleB: '"Biggest Lie About Vegetarian Diet — Genelia Deshmukh"',
        winner: 'B',
        reason: 'Challenging a common belief ("Biggest Lie") + recognizable celebrity anchor drives way higher CTR.',
      },
      {
        imgA: 'assets/images/thumbnails/thumb-greensharks-rudra.jpg',
        titleA: '"The Company That Recycles 88 Lakh Bottles Daily"',
        imgB: 'assets/images/thumbnails/thumb-stws-empathy.jpg',
        titleB: '"Sustainability Talk With Guests Part 2"',
        winner: 'A',
        reason: 'Concrete scale ("88 Lakh Bottles Daily") + angled yellow/red contrast beats generic episode titles.',
      },
      {
        imgA: 'assets/images/products/cocoa-peanut-dragee.webp',
        titleA: '"New Jar Launch — Available Now in Store"',
        imgB: 'assets/images/products/cocoa-dark-dragee.webp',
        titleB: '"Indulge the Dark Side — Roasted Nuts in Pure Cocoa"',
        winner: 'B',
        reason: 'Sensory hook ("Indulge the Dark Side") + moody lighting sells emotion, not just a catalog announcement.',
      },
      {
        imgA: 'assets/images/velvex/velvex-05-cruise-car.webp',
        titleA: '"The Hand That Feeds You — #FluidTechnology Engine Protection"',
        imgB: 'assets/images/velvex/velvex-02-brief.webp',
        titleB: '"Read Our 8-Point Communication Strategy Document"',
        winner: 'A',
        reason: 'A dramatic 3D visual metaphor stops scrollers in under 0.3 seconds compared to text-heavy slides.',
      },
    ];

    let cRound = 0;
    let cScore = 0;
    let cStreak = 0;
    let answered = false;
    let cBest = Number(localStorage.getItem('ciar_ctr_best') || 0);
    if (ctrBestEl) ctrBestEl.textContent = String(cBest);

    function loadCtrRound(idx) {
      cRound = idx;
      answered = false;
      const duel = CTR_DUELS[cRound];

      ctrOptionA.classList.remove('is-correct', 'is-wrong');
      ctrOptionB.classList.remove('is-correct', 'is-wrong');
      ctrImgA.src = duel.imgA;
      ctrImgB.src = duel.imgB;
      if (ctrTitleA) ctrTitleA.textContent = duel.titleA;
      if (ctrTitleB) ctrTitleB.textContent = duel.titleB;
      if (ctrRoundEl) ctrRoundEl.textContent = `${cRound + 1} / ${CTR_DUELS.length}`;
      if (ctrFeedback) ctrFeedback.textContent = 'Pick Concept A or Concept B — which earns the higher CTR?';
      if (ctrNextBtn) ctrNextBtn.classList.add('d-none');
    }

    function pickOption(choice) {
      if (answered) return;
      answered = true;
      const duel = CTR_DUELS[cRound];
      const isRight = choice === duel.winner;

      const chosenEl = choice === 'A' ? ctrOptionA : ctrOptionB;
      const winnerEl = duel.winner === 'A' ? ctrOptionA : ctrOptionB;

      winnerEl.classList.add('is-correct');
      if (!isRight) chosenEl.classList.add('is-wrong');

      if (isRight) {
        cStreak++;
        cScore += 20 + (cStreak - 1) * 5;
      } else {
        cStreak = 0;
      }

      if (cScore > cBest) {
        cBest = cScore;
        localStorage.setItem('ciar_ctr_best', String(cBest));
        if (ctrBestEl) ctrBestEl.textContent = String(cBest);
      }

      if (ctrScoreEl) ctrScoreEl.textContent = String(cScore);
      if (ctrStreakEl) ctrStreakEl.textContent = `${cStreak}x`;
      playArcadeFeedback(isRight);

      if (ctrFeedback) {
        ctrFeedback.textContent = `${isRight ? 'Spot on!' : 'Not quite!'} ${duel.reason}`;
      }
      if (ctrNextBtn) {
        ctrNextBtn.innerHTML =
          cRound >= CTR_DUELS.length - 1
            ? 'Finish &amp; Replay <i class="bi bi-arrow-repeat ms-1"></i>'
            : 'Next Round <i class="bi bi-arrow-right ms-1"></i>';
        ctrNextBtn.classList.remove('d-none');
      }
    }

    ctrOptionA.addEventListener('click', () => pickOption('A'));
    ctrOptionB.addEventListener('click', () => pickOption('B'));

    if (ctrNextBtn) {
      ctrNextBtn.addEventListener('click', () => {
        if (cRound >= CTR_DUELS.length - 1) {
          cScore = 0;
          cStreak = 0;
          if (ctrScoreEl) ctrScoreEl.textContent = '0';
          if (ctrStreakEl) ctrStreakEl.textContent = '0x';
          loadCtrRound(0);
        } else {
          loadCtrRound(cRound + 1);
        }
      });
    }

    if (ctrRestartBtn) {
      ctrRestartBtn.addEventListener('click', () => {
        cScore = 0;
        cStreak = 0;
        if (ctrScoreEl) ctrScoreEl.textContent = '0';
        if (ctrStreakEl) ctrStreakEl.textContent = '0x';
        loadCtrRound(0);
      });
    }

    loadCtrRound(0);
  }

  // ---------- Global Interactive Polish Across All 6 Pages ----------
  // 1. Click Ripple Effect on Buttons & Pills
  document.addEventListener(
    'pointerdown',
    (e) => {
      const target = e.target.closest('.btn, .filter-btn, .flavor-pill-btn, .tool-pill');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ui-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(ripple);
      setTimeout(() => ripple.remove(), 580);
    },
    { passive: true }
  );

  // 2. Universal Cursor Spotlight Glow on Cards Across All Pages
  if (window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const glowCards = $$('.service-card, .portfolio-card, .contact-card, .contact-method-box, .thumbnail-slider-card, .behance-archive-card, .chapter-pill');
    glowCards.forEach((card) => {
      card.classList.add('interactive-card-glow');
      card.addEventListener(
        'mousemove',
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });

    // Apply subtle 3D tilt to About studio image as well
    $$('.about-image-wrap').forEach((el) => {
      el.classList.add('tilt-3d');
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // 3. Auto-Reveal Cards Smoothly Across Subpages Too
  const subRevealTargets = $$('.service-card, .contact-method-box, .about-image-wrap, .thumbnail-slider-card');
  if (subRevealTargets.length && 'IntersectionObserver' in window) {
    const subObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    subRevealTargets.forEach((el) => {
      if (!el.classList.contains('reveal-up')) {
        const rect = el.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.95) {
          el.classList.add('reveal-up');
          subObs.observe(el);
        }
      }
    });
  }

  // 4. Interactive Tool Pills on about.html (Click any tool to see workflow note)
  const toolPills = $$('.tool-pill');
  if (toolPills.length) {
    const TOOL_NOTES = {
      'Premiere Pro': 'Premiere Pro — Multi-cam podcast timelines, story pacing, dynamic cuts & 4K exports.',
      'DaVinci Resolve': 'DaVinci Resolve — Cinema color grading, skin-tone balancing & studio finishing.',
      'After Effects': 'After Effects — Kinetic typography, logo reveals, motion callouts & VFX.',
      'Adobe Audition': 'Adobe Audition — Broadcast vocal EQ, de-reverb, noise removal & loudness mastering.',
      'Photoshop': 'Photoshop — High-CTR YouTube thumbnails, cutouts, compositing & product retouching.',
      'Illustrator': 'Illustrator — Vector brand logos, packaging dielines, typography & mascot icons.',
      'Blender 3D': 'Blender 3D — 3D exhibition stalls, roadshow van renders & product visualization.',
      'Figma': 'Figma — Digital layouts, social carousels & UI design systems.',
      'InDesign & CorelDRAW': 'InDesign & CorelDRAW — Full-page newspaper broadsheets, CMYK print & editorial books.',
      'Lightroom': 'Lightroom — Color presets & consistent portrait/product tone matching.',
      'CapCut Pro': 'CapCut Pro — Fast-turnaround vertical Reels, Shorts & viral animated captions.',
      'Canva Pro': 'Canva Pro — Editable social kits & rapid client templates.',
      'AI Audio & Upscale Suite': 'AI Audio & Upscale Suite — Voice clarity enhancement & 4K frame upscaling.',
    };

    const toolsWrap = toolPills[0].parentElement;
    const captionBox = document.createElement('div');
    captionBox.className = 'tool-live-caption';
    captionBox.innerHTML = '<i class="bi bi-cursor-fill text-accent me-2"></i>Click any tool badge above to inspect how I use it in client projects.';
    if (toolsWrap && toolsWrap.parentElement) {
      toolsWrap.insertAdjacentElement('afterend', captionBox);
    }

    toolPills.forEach((pill) => {
      pill.setAttribute('role', 'button');
      pill.setAttribute('tabindex', '0');
      const activateTool = () => {
        toolPills.forEach((p) => p.classList.remove('is-selected'));
        pill.classList.add('is-selected');
        const name = pill.textContent.trim();
        captionBox.innerHTML = `<i class="bi bi-check-circle-fill text-accent me-2"></i>${TOOL_NOTES[name] || name}`;
      };
      pill.addEventListener('click', activateTool);
      pill.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateTool();
        }
      });
    });
  }

  // 5. Interactive Chapter Jump on intro-video.html
  const introChapters = $$('#intro-video ~ * .chapter-pill, main .chapter-pill');
  if (introChapters.length && $('#introVideoShell')) {
    const timestamps = [0, 3.5, 7.5];
    introChapters.forEach((pill, idx) => {
      pill.addEventListener('click', () => {
        introChapters.forEach((p) => p.classList.remove('is-playing-chapter'));
        pill.classList.add('is-playing-chapter');
        if (overlay) overlay.classList.add('hidden');
        if (useNativeVideo && nativeVideo) {
          nativeVideo.currentTime = timestamps[idx] || 0;
          nativeVideo.play().catch(() => {});
        } else {
          reelPausedElapsed = (timestamps[idx] || 0) * 1000;
          reelStartTime = 0;
          startShowreel();
        }
      });
    });
  }

  // ---------- Apple-Style Big Text Intro (Letter-Wave Hover & Cursor Aura) ----------
  const appleIntroStage = $('#appleIntroStage');
  const appleBigHeadline = $('#appleBigHeadline');

  if (appleIntroStage && appleBigHeadline) {
    // Split each word into interactive character spans for fluid Apple-style wave hover
    const words = $$('.apple-hover-word', appleBigHeadline);
    const allChars = [];
    words.forEach((wordEl) => {
      const text = wordEl.textContent;
      wordEl.textContent = '';
      Array.from(text).forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'apple-char';
        span.textContent = ch;
        wordEl.appendChild(span);
        allChars.push(span);
      });
    });

    allChars.forEach((ch, idx) => {
      ch.addEventListener('mouseenter', () => {
        ch.classList.add('is-active');
        if (allChars[idx - 1]) allChars[idx - 1].classList.add('is-near');
        if (allChars[idx + 1]) allChars[idx + 1].classList.add('is-near');
      });
      ch.addEventListener('mouseleave', () => {
        ch.classList.remove('is-active');
        if (allChars[idx - 1]) allChars[idx - 1].classList.remove('is-near');
        if (allChars[idx + 1]) allChars[idx + 1].classList.remove('is-near');
      });
    });

    appleIntroStage.addEventListener(
      'mousemove',
      (e) => {
        const rect = appleIntroStage.getBoundingClientRect();
        appleIntroStage.style.setProperty('--intro-mx', `${e.clientX - rect.left}px`);
        appleIntroStage.style.setProperty('--intro-my', `${e.clientY - rect.top}px`);
      },
      { passive: true }
    );
  }
})();