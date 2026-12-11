(() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 1100px)');
  const hero = one('#top section');

  const canvases = all('.ugc-canvas');
  const process = one('#process section');
  const processCanvas = one('.ugc-canvas', process);
  const steps = all('.copy-grid > div', process);
  const requests = one('#testimonials section');
  const requestsCanvas = one('.ugc-canvas', requests);
  const requestsCarousel = one('.copy-carousel', requests);
  const sectionCurves = new Map();
  all('main use[data-scroll-path]').forEach(path => {
    const section = path.closest('section');
    if (!sectionCurves.has(section)) sectionCurves.set(section, []);
    sectionCurves.get(section).push(path);
  });
  const pinProcess = () => !compact.matches && !reduced.matches;
  let frame = 0;
  let pinnedDistance = 0;
  let activeStep = -1;
  let requestsDistance = 0;
  let requestsOffset = 0;
  let updateRequestsSlide;
  let updateDemoFromScroll;
  const measuredContent = '.copy-faq, .ugc-portfolio-grid, .pricing-plans';


  function fitCanvases() {
    requestsDistance = reduced.matches ? 0 : Math.max(300, innerHeight * (compact.matches ? .62 : .7));
    requests.style.setProperty('--requests-distance', requestsDistance + 'px');
    requestsOffset = 0;
    requestsCanvas.style.top = '0px';
    requestsCarousel.style.removeProperty('--requests-offset');
    canvases.forEach(surface => {
      const section = surface.parentElement;
      const scale = section.clientWidth / 1600;
      const content = one(measuredContent, surface);
      const base = Number(surface.dataset.height || parseFloat(surface.style.height));
      const fit = content ? content.offsetTop + content.offsetHeight + 105 : base;
      const height = surface.closest('#portfolio') && content ? fit : Math.max(base, fit);
      surface.style.transform = 'scale(' + scale + ')';
      const scaledHeight = height * scale;
      if (surface === processCanvas) {
        pinnedDistance = pinProcess() ? Math.min(innerHeight * 1.3, scaledHeight * 1.5) : 0;
      }
      let extraHeight = 0;
      if (surface === processCanvas) extraHeight = pinnedDistance;
      if (surface === requestsCanvas) extraHeight = requestsDistance;
      section.style.height = scaledHeight + extraHeight + 'px';
    });
    queueScroll();
  }

  function updateScroll() {
    frame = 0;
    revealVisiblePlans();
    updateDemoFromScroll?.();

    if (requestsDistance) {
      const bounds = requests.getBoundingClientRect();
      if (bounds.top < innerHeight && bounds.bottom > 0) {
        const start = requestsCarousel.getBoundingClientRect().top - requestsOffset;
        requestsOffset = Math.max(0, Math.min(requestsDistance, innerHeight * .12 - start));
        if (compact.matches) {
          requestsCarousel.style.setProperty('--requests-offset', requestsOffset + 'px');
        } else {
          requestsCanvas.style.top = requestsOffset + 'px';
        }
        const slide = Math.min(2, Math.floor(3 * requestsOffset / requestsDistance));
        updateRequestsSlide?.(slide, requestsOffset > 0 && requestsOffset < requestsDistance);
      }
    }
    sectionCurves.forEach((paths, section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top > innerHeight + 80 || rect.bottom < -80) return;
      const progress = Math.max(0, Math.min(1, (innerHeight * .9 - rect.top) / Math.min(rect.height, innerHeight * .9)));
      const offset = reduced.matches ? '0' : String(1 - progress);
      paths.forEach(path => { path.style.strokeDashoffset = offset; });
    });
    const rect = process.getBoundingClientRect();
    const offset = Math.min(pinnedDistance, Math.max(0, -rect.top));
    const progress = pinnedDistance ? offset / pinnedDistance
      : Math.max(0, Math.min(1, (innerHeight * .62 - rect.top) / Math.max(1, rect.height)));
    processCanvas.style.top = offset + 'px';
    process.style.setProperty('--process-progress', progress);
    const nextStep = Math.min(steps.length - 1, Math.floor(progress * steps.length));
    if (nextStep === activeStep) return;
    steps.forEach((step, index) => step.classList.toggle('is-current-step', index === nextStep));
    activeStep = nextStep;
  }

  function queueScroll() {
    if (!frame) frame = requestAnimationFrame(updateScroll);
  }

  addEventListener('scroll', queueScroll, {passive: true});
  addEventListener('resize', fitCanvases);
  const resizeContent = new ResizeObserver(fitCanvases);
  all(measuredContent).forEach(element => resizeContent.observe(element));
  hero.querySelectorAll('[style*="blur(12px)"]').forEach(element => {
    element.style.opacity = '1';
    element.style.transform = 'none';
    element.style.filter = 'none';
  });
  const vsl = one('.hero-vsl-video', hero);
  const vslSource = vsl?.dataset.vslSrc?.trim();
  if (vslSource) {
    const status = one('.hero-vsl-status', hero);
    const audio = one('.hero-vsl-audio', hero);
    const button = one('.hero-vsl-sound', audio);
    const tooltip = one('.hero-vsl-tooltip', audio);
    const mutedIcon = one('.hero-icon-muted', button);
    const playingIcon = one('.hero-icon-playing', button);

    function syncVslAudio() {
      const muted = vsl.muted || vsl.volume === 0;
      button.setAttribute('aria-label', muted ? 'Ativar som do vídeo' : 'Silenciar vídeo');
      if (muted) button.setAttribute('aria-describedby', tooltip.id);
      else button.removeAttribute('aria-describedby');
      tooltip.hidden = !muted;
      mutedIcon.toggleAttribute('hidden', !muted);
      playingIcon.toggleAttribute('hidden', muted);
    }

    vsl.muted = true;
    vsl.addEventListener('loadedmetadata', () => {
      vsl.hidden = false;
      audio.hidden = false;
      status.hidden = true;
      syncVslAudio();
      if (vsl.autoplay) vsl.play().catch(() => {});
    }, {once: true});
    vsl.addEventListener('error', () => {
      vsl.hidden = true;
      audio.hidden = true;
      status.textContent = 'Vídeo indisponível';
      status.hidden = false;
    });
    vsl.addEventListener('volumechange', syncVslAudio);
    button.addEventListener('click', () => {
      const enableSound = vsl.muted || vsl.volume === 0;
      if (enableSound && vsl.volume === 0) vsl.volume = 1;
      vsl.muted = !enableSound;
      syncVslAudio();
      if (enableSound && vsl.paused) vsl.play().catch(() => {});
    });
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      vsl.autoplay = !reduced.matches;
      vsl.preload = 'metadata';
      vsl.src = vslSource;
    }).observe(vsl.parentElement);
  }
  const easing = 'cubic-bezier(.16,1,.3,1)';
  const animated = new Set();
  function animate(element, keyframes, options) {
    if (reduced.matches) return;
    const animation = element.animate(keyframes, {easing, ...options});
    animated.add(animation);
    animation.finished.catch(() => {}).finally(() => animated.delete(animation));
    return animation;
  }
  function onHorizontalSwipe(element, changeSlide) {
    let start;
    element.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    element.addEventListener('touchend', event => {
      if (!start) return;
      const touch = event.changedTouches[0];
      const x = touch.clientX - start.clientX;
      const y = touch.clientY - start.clientY;
      start = null;
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) changeSlide(x < 0 ? 1 : -1);
    }, {passive: true});
    element.addEventListener('touchcancel', () => { start = null; });
  }
  const pendingPlans = new Set(all('.pricing-plans .copy-plan'));
  function revealVisiblePlans() {
    pendingPlans.forEach(card => {
      const bounds = card.getBoundingClientRect();
      if (bounds.top > innerHeight * .9 || bounds.bottom <= 0) return;
      pendingPlans.delete(card);
      const index = Array.prototype.indexOf.call(card.parentElement.children, card);
      const delay = (index % (compact.matches ? 2 : 4)) * 75;
      animate(card, [
        {opacity: .12, translate: '0 42px', scale: .98},
        {offset: .76, opacity: 1, translate: '0 -3px', scale: 1},
        {opacity: 1, translate: '0 0', scale: 1}
      ], {duration: 520, delay, fill: 'backwards'});
      const offer = one('.plan-promotion', card);
      if (offer) {
        animate(offer, [
          {scale: 1, filter: 'brightness(1)'},
          {offset: .48, scale: 1.025, filter: 'brightness(1.2)'},
          {scale: 1, filter: 'brightness(1)'}
        ], {duration: 490, delay: delay + 300});
      }
    });
  }
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      reveal.unobserve(target);
      if (target.matches('.copy-format')) {
        const index = Array.prototype.indexOf.call(target.parentElement.children, target);
        animate(target, [
          {opacity: 0, translate: '0 46px', rotate: index % 2 ? '3deg' : '-3deg', scale: .96},
          {offset: .62, opacity: 1, translate: '0 -8px', rotate: '0deg', scale: 1.02},
          {offset: .82, translate: '0 2px', scale: 1},
          {opacity: 1, translate: '0 0', rotate: '0deg', scale: 1}
        ], {duration: 620, delay: (index % 3) * 85, fill: 'backwards'});
        return;
      }
      animate(target, [
        {opacity: .18, translate: '0 22px', filter: 'blur(5px)'},
        {opacity: 1, translate: '0 0', filter: 'blur(0)'}
      ], {duration: 460});
    });
  }, {threshold: .12});
  all('.ugc-heading, .copy-proof, .copy-format, .copy-status, .copy-faq, .ugc-portfolio-grid > div')
    .forEach(element => reveal.observe(element));
  all('#top h1, #top .editzap-hero-copy, #top .hero-phone-deck').forEach((element, index) => {
    animate(element, [{opacity: 0, translate: '0 28px'}, {opacity: 1, translate: '0 0'}], {
      duration: 520,
      delay: index * 85,
      fill: 'backwards'
    });
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) animated.forEach(animation => animation.cancel());
    fitCanvases();
  });
  const ribbon = one('.hero-ribbon-track');
  if (ribbon?.firstElementChild) {
    const group = ribbon.firstElementChild;
    for (let index = 0; index < 3; index++) {
      const copy = group.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      ribbon.append(copy);
    }
    ribbon.classList.add('is-ready');
  }

  const gallery = one('.editzap-video-gallery');
  if (gallery) setupGallery(gallery);

  function setupGallery(gallery) {
    const rows = all('.gallery-marquee-row', gallery);
    const pauseButton = one('.gallery-pause', gallery);
    const manualLayout = matchMedia('(max-width: 900px), (pointer: coarse)');
    const visible = new Map();
    const playing = new Set();
    const tracks = new Map();
    let paused = false;
    let hovering = false;
    let galleryVisible = false;

    const posterObserver = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        posterObserver.unobserve(target);
        if (target.dataset.poster) target.poster = target.dataset.poster;
      }
    }, {rootMargin: '180px 100px'});
    const videoObserver = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, intersectionRatio} of entries) {
        if (isIntersecting && intersectionRatio >= .3) visible.set(target, intersectionRatio);
        else visible.delete(target);
      }
      syncPlayback();
    }, {threshold: .3});

    function watchVideo(video) {
      posterObserver.observe(video);
      videoObserver.observe(video);
    }

    function syncPlayback() {
      const limit = reduced.matches || paused || document.hidden ? 0 : manualLayout.matches ? 2 : 4;
      const candidates = [...visible].sort((left, right) => right[1] - left[1]);
      const selected = new Set(candidates.slice(0, limit).map(([video]) => video));
      for (const video of playing) {
        if (selected.has(video)) continue;
        video.pause();
        playing.delete(video);
      }
      for (const video of selected) {
        if (playing.has(video)) continue;
        if (!video.getAttribute('src')) video.src = video.dataset.videoSrc;
        playing.add(video);
        video.play().catch(() => playing.delete(video));
      }
    }

    function syncMotion() {
      for (const {animation} of tracks.values()) {
        if (paused || hovering || !galleryVisible || document.hidden) animation.pause();
        else animation.play();
      }
      syncPlayback();
    }

    function cloneCard(card, suffix) {
      const duplicate = card.cloneNode(true);
      duplicate.setAttribute('aria-hidden', 'true');
      const replacements = new Map();
      for (const element of all('[id]', duplicate)) {
        const id = element.id;
        element.id += '-' + suffix;
        replacements.set(id, element.id);
      }
      for (const element of all('[fill^="url(#"]', duplicate)) {
        const id = element.getAttribute('fill').slice(5, -1);
        if (replacements.has(id)) element.setAttribute('fill', 'url(#' + replacements.get(id) + ')');
      }
      const video = one('video', duplicate);
      video.removeAttribute('src');
      video.removeAttribute('poster');
      return duplicate;
    }

    function fitGallery() {
      const manual = reduced.matches || manualLayout.matches;
      gallery.classList.toggle('gallery-manual', manual);
      pauseButton.hidden = reduced.matches;
      rows.forEach((row, index) => {
        const copies = all('.gallery-card[aria-hidden="true"]', row);
        row.tabIndex = manual ? 0 : -1;
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', 'Fileira ' + (index + 1) + ' de exemplos');
        const prior = tracks.get(row);
        if (manual) {
          prior?.animation.cancel();
          tracks.delete(row);
          for (const copy of copies) {
            const video = one('video', copy);
            posterObserver.unobserve(video);
            videoObserver.unobserve(video);
            video.pause();
            visible.delete(video);
            playing.delete(video);
            copy.remove();
          }
          return;
        }
        if (!copies.length) {
          const originals = all('.gallery-card', row);
          for (let cycle = 1; cycle <= 2; cycle++) {
            originals.forEach((original, position) => {
              const clone = cloneCard(original, [index, cycle, position].join('-'));
              row.append(clone);
              watchVideo(one('video', clone));
            });
          }
        }
        const firstCopy = one('.gallery-card[aria-hidden="true"]', row);
        const distance = firstCopy.offsetLeft - row.firstElementChild.offsetLeft;
        if (distance <= 0 || prior?.distance === distance) return;
        const elapsed = prior?.animation.currentTime ?? 0;
        prior?.animation.cancel();
        const duration = distance * 33;
        const animation = row.animate(
          [{translate: '0 0'}, {translate: -distance + 'px 0'}],
          {duration, direction: index === 0 ? 'normal' : 'reverse', iterations: Infinity}
        );
        animation.currentTime = elapsed % duration;
        tracks.set(row, {animation, distance});
      });
      syncMotion();
    }

    all('video', gallery).forEach(watchVideo);
    new IntersectionObserver(([entry]) => {
      galleryVisible = entry.isIntersecting;
      syncMotion();
    }).observe(gallery);
    const wrapper = one('.gallery-marquee-wrapper', gallery);
    wrapper.addEventListener('pointerenter', () => { hovering = true; syncMotion(); });
    wrapper.addEventListener('pointerleave', () => { hovering = false; syncMotion(); });
    pauseButton.addEventListener('click', () => {
      paused = !paused;
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.textContent = paused ? 'Retomar galeria' : 'Pausar galeria';
      syncMotion();
    });
    document.addEventListener('visibilitychange', syncMotion);
    manualLayout.addEventListener('change', fitGallery);
    reduced.addEventListener('change', fitGallery);
    new ResizeObserver(fitGallery).observe(gallery);
    fitGallery();
  }
  const demo = one('.editzap-demo');
  if (demo) {
    const panel = one('.features-sticky-container', demo);
    const originalCopy = one('.ft-card-heading', demo).parentElement;
    const copyStack = document.createElement('div');
    copyStack.className = 'ft-copy-stack';
    originalCopy.replaceWith(copyStack);
    const number = one('.ft-number-text', demo);
    const progress = one('.ft-progress-fill', demo);
    const stack = one('.ft-right-stack', demo);
    const cards = all('.ft-img-card:not([hidden])', demo);
    const buttons = all('.local-feature-controls button', demo);
    const steps = [
      ['Modelos de edição pré-selecionados', 'Selecione um estilo de edição disponível no seu plano.'],
      ['Legendas para postar', 'Inclua legendas no vídeo de acordo com o modelo escolhido.'],
      ['Efeitos no seu estilo', 'Indique como quer o vídeo e envie sua logo junto do pedido.']
    ];
    cards.forEach((card, index) => {
      one('.ft-card-tag', card).textContent = ['Modelo de edição', 'Legendas', 'Efeitos'][index];
      one('.ft-metric-val', card).textContent = String(index + 1).padStart(2, '0') + ' / 03';
      one('.ft-mockup-frame span', card).textContent = 'Prévia ilustrativa';
    });

    const copies = steps.map(([title, description], index) => {
      const copy = index === 0 ? originalCopy : originalCopy.cloneNode(true);
      one('.ft-gradient-text', copy).textContent = title;
      one('.ft-card-subheading', copy).textContent = description;
      copyStack.append(copy);
      return copy;
    });
    reveal.observe(one('.ft-top-row', demo));
    reveal.observe(stack);
    let active = -1;
    let scrollStep = 0;
    let scrollDistance = 0;
    let pinTop = 0;
    let slideMotion;
    let copyMotion;

    function showDemoStep(index) {
      if (index === active) return;
      const previous = active;
      slideMotion?.cancel();
      copyMotion?.cancel();
      active = index;
      copies.forEach((copy, position) => copy.setAttribute('aria-hidden', String(position !== index)));
      number.textContent = String(index + 1).padStart(2, '0') + '.';
      progress.style.width = (index + 1) / steps.length * 100 + '%';
      buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
      cards.forEach((card, position) => {
        card.dataset.position = String((position - index + cards.length) % cards.length);
      });
      if (previous < 0) return;
      const direction = index < previous ? -1 : 1;
      slideMotion = animate(cards[index], [
        {opacity: .4, translate: direction * 38 + 'px 14px', rotate: direction * 2 + 'deg', scale: .97},
        {offset: .65, opacity: 1, translate: -direction * 6 + 'px -5px', rotate: '0deg', scale: 1.017},
        {opacity: 1, translate: '0 0', rotate: '0deg', scale: 1}
      ], {duration: 470});
      copyMotion = animate(copies[index], [
        {opacity: .25, translate: direction * 14 + 'px 6px'},
        {opacity: 1, translate: '0 0'}
      ], {duration: 350});
    }

    buttons.forEach((button, index) => button.addEventListener('click', () => showDemoStep(index)));
    onHorizontalSwipe(stack, direction => showDemoStep((active + direction + steps.length) % steps.length));
    one('.local-feature-controls', demo).addEventListener('keydown', event => {
      const direction = {ArrowLeft: -1, ArrowRight: 1}[event.key];
      if (!direction) return;
      event.preventDefault();
      const next = (active + direction + steps.length) % steps.length;
      showDemoStep(next);
      buttons[next].focus();
    });
    showDemoStep(0);

    function fitDemoScroll() {
      const spareHeight = innerHeight - panel.offsetHeight;
      const canPin = !reduced.matches && panel.offsetHeight > 0 && spareHeight >= 18;
      pinTop = canPin ? Math.min(18, spareHeight / 2) : 0;
      scrollDistance = canPin ? Math.round(Math.min(415, Math.max(210, innerHeight * .43))) : 0;
      demo.classList.toggle('is-scroll-demo', canPin);
      demo.style.setProperty('--demo-pin-top', pinTop + 'px');
      demo.style.setProperty('--demo-scroll-distance', scrollDistance + 'px');
      queueScroll();
    }

    updateDemoFromScroll = () => {
      if (reduced.matches) return;
      const bounds = demo.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
      const stackBounds = stack.getBoundingClientRect();
      const fraction = scrollDistance
        ? (pinTop - bounds.top) / scrollDistance
        : (innerHeight * .76 - stackBounds.top) / Math.min(innerHeight * .55, stackBounds.height * .72);
      const index = Math.max(0, Math.min(steps.length - 1, Math.floor(fraction * steps.length)));
      if (index === scrollStep) return;
      scrollStep = index;
      showDemoStep(index);
    };
    new ResizeObserver(fitDemoScroll).observe(panel);
    addEventListener('resize', fitDemoScroll);
    reduced.addEventListener('change', fitDemoScroll);
    fitDemoScroll();
  }

  all('.copy-carousel').forEach(carousel => {
    const slides = all('figure', carousel);
    const dots = all('.copy-carousel-dots button', carousel);
    const deck = one('.copy-slide-deck', carousel);
    const isRequests = carousel === requestsCarousel;
    let active = 0;
    let scrollIndex = 0;

    function showSlide(index) {
      const next = (index + slides.length) % slides.length;
      if (next === active) return;
      const direction = index < active ? -1 : 1;
      active = next;
      slides.forEach((slide, position) => {
        const selected = position === active;
        slide.hidden = !selected;
        slide.setAttribute('aria-hidden', String(!selected));
        dots[position].setAttribute('aria-pressed', String(selected));
      });
      if (isRequests) {
        animate(slides[active], [
          {opacity: .2, translate: (direction * 70) + 'px 14px', rotate: (direction * 3) + 'deg', scale: .94},
          {offset: .58, opacity: 1, translate: (-direction * 11) + 'px -7px', rotate: (-direction * .7) + 'deg', scale: 1.025},
          {offset: .8, translate: (direction * 4) + 'px 2px', rotate: '0deg', scale: .995},
          {opacity: 1, translate: '0 0', rotate: '0deg', scale: 1}
        ], {duration: 480});
      } else {
        animate(slides[active], [
          {opacity: .25, translate: (direction * 25) + 'px 8px', rotate: (direction * 2) + 'deg', scale: .98},
          {opacity: 1, translate: '0 0', rotate: '0deg', scale: 1}
        ], {duration: 330});
      }
    }

    if (isRequests) {
      updateRequestsSlide = (index, inside) => {
        if (index === scrollIndex) return;
        scrollIndex = index;
        if (inside || index === 2) showSlide(index);
      };
    }

    one('[aria-label="Anterior"]', carousel).addEventListener('click', () => showSlide(active - 1));
    one('[aria-label="Próximo"]', carousel).addEventListener('click', () => showSlide(active + 1));
    dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));
    onHorizontalSwipe(deck, direction => showSlide(active + direction));
  });

  const tabs = all('#portfolio [role="tab"]');
  const frames = all('#portfolio [data-category]');

  function showCategory(index) {
    tabs.forEach((tab, position) => {
      tab.setAttribute('aria-selected', String(index === position));
      tab.tabIndex = index === position ? 0 : -1;
    });
    frames.forEach((frame, position) => {
      const card = frame.parentElement.parentElement;
      card.hidden = index !== 0 && Number(frame.dataset.category) !== index;
      if (!card.hidden) {
        animate(card, [{opacity: .25, translate: '0 14px'}, {opacity: 1, translate: '0 0'}], {
          duration: 320,
          delay: Math.min(position * 24, 110),
          fill: 'backwards'
        });
      }
    });
    syncInlinePreviews();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showCategory(index));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      showCategory(next);
      tabs[next].focus();
    });
  });

  all('[data-gallery-filter]').forEach(link => {
    link.addEventListener('click', () => showCategory(Number(link.dataset.galleryFilter)));
  });

  const preview = one('#jake-preview');
  const video = one('video', preview);
  const inlinePreviews = all('.portfolio-inline-preview[data-preview-src]');
  const visiblePreviews = new Set();

  function syncInlinePreviews() {
    for (const clip of inlinePreviews) {
      const shouldPlay = visiblePreviews.has(clip) && !clip.closest('[hidden]') &&
        !document.hidden && !preview.open && !reduced.matches;
      if (!shouldPlay) {
        clip.pause();
        continue;
      }
      if (!clip.getAttribute('src')) clip.src = clip.dataset.previewSrc;
      if (clip.paused) clip.play().catch(() => {});
    }
  }

  const portfolioObserver = new IntersectionObserver(entries => {
    for (const {target, isIntersecting, intersectionRatio} of entries) {
      if (isIntersecting && intersectionRatio >= .35) visiblePreviews.add(target);
      else visiblePreviews.delete(target);
    }
    syncInlinePreviews();
  }, {threshold: .35});
  inlinePreviews.forEach(clip => {
    clip.muted = true;
    clip.addEventListener('playing', () => clip.setAttribute('data-playing', ''));
    clip.addEventListener('pause', () => clip.removeAttribute('data-playing'));
    portfolioObserver.observe(clip);
  });
  document.addEventListener('visibilitychange', syncInlinePreviews);
  reduced.addEventListener('change', syncInlinePreviews);

  frames.forEach(frame => {
    const image = one('img', frame);
    frame.tabIndex = 0;
    frame.setAttribute('role', 'button');
    frame.setAttribute('aria-label', 'Abrir prévia: ' + image.alt);

    function openPreview() {
      one('h2', preview).textContent = image.alt;
      video.poster = image.currentSrc || image.src;
      video.src = frame.dataset.video;
      preview.showModal();
      syncInlinePreviews();
    }

    frame.addEventListener('click', openPreview);
    frame.addEventListener('keydown', event => {
      if (!['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      openPreview();
    });
  });

  one('button', preview).addEventListener('click', () => preview.close());
  preview.addEventListener('click', event => { if (event.target === preview) preview.close(); });
  preview.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    syncInlinePreviews();
  });
  compact.addEventListener('change', fitCanvases);
  fitCanvases();
})();
