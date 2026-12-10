
(() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.2,.76,.26,1)';

  function group(nodes, className) {
    const box = document.createElement('div');
    box.className = className;
    nodes[0].before(box);
    box.append(...nodes);
    return box;
  }

  function normalFlow(node) {
    for (const property of ['position','left','right','top','bottom','width','height','transform-origin']) {
      node.style.removeProperty(property);
    }
    node.classList.add('flow-item');
    return node;
  }

  function heading(intro, title) {
    const row = group([intro,title],'creator-heading');
    title.classList.add('creator-heading-title');
    intro.classList.add('creator-heading-note');
    return row;
  }

  function setupCreatorLayout() {
    const layers = new Map();
    all('.creator-panel > section').forEach(section => {
      const panel = section.parentElement;
      const canvas = all('div[style*="width: 1600px"]',section)[0];
      if (!canvas) return;
      for (const svg of all('svg:has(> path[pathLength="1"])',section)) {
        if (!svg.querySelector('path').style.transition) svg.classList.add('retired-rail');
      }
      panel.classList.add('flow-panel');
      section.style.removeProperty('height');
      const shell = normalFlow(canvas);
      canvas.style.removeProperty('transform');
      canvas.classList.add('creator-shell');
      layers.set(panel.id, shell);
      if (panel.id === 'process') {
        normalFlow(canvas.parentElement).classList.add('process-frame');
      }
    });

    const children = shell => [...shell.children].filter(node => node.tagName.toLowerCase() !== 'svg');
    for (const [key, shell] of layers) {
      const parts = children(shell).map(normalFlow);
      if (key === 'about') {
        const phrases = parts.filter(node => node.tagName === 'P');
        const badges = parts.filter(node => node.tagName === 'SPAN');
        if (phrases.length) group(phrases,'creator-manifesto');
        if (badges.length) group(badges,'creator-badges');
      }
      if (['portfolio','brands','services','testimonials-examples','pricing','process'].includes(key)) {
        heading(parts[0],parts[1]);
      }
      if (key === 'portfolio') {
        parts[2].classList.add('portfolio-tabs');
        parts.slice(3).forEach(part => part.classList.add('portfolio-tile'));
        group(parts.slice(3),'creator-portfolio-grid');
      }
      if (key === 'brands') parts[2].classList.add('creator-brand-tickers');
      if (key === 'services') {
        const cards = parts.filter(part => part.querySelector('img'));
        for (const card of cards) {
          card.classList.add('creator-service');
          const media = one('img',card).parentElement;
          media.style.removeProperty('transform');
          media.style.removeProperty('opacity');
          media.classList.add('service-media');
        }
        parts.slice(2).filter(part => !cards.includes(part)).forEach(part => { part.hidden = true; });
        group(cards,'creator-service-grid');
      }
      if (key === 'results') {
        const panel = parts[0];
        panel.classList.add('creator-results-panel');
        const blocks = children(panel).map(normalFlow);
        heading(blocks[0],blocks[1]);
        group(blocks.slice(2,6),'creator-results-grid');
        blocks[6].classList.add('creator-result-ticker');
      }
      if (key === 'testimonials-examples') {
        parts[2].classList.add('creator-testimonial-frame');
        const deck = one('figure',parts[2]).parentElement;
        deck.classList.add('creator-quote-deck');
        deck.style.removeProperty('height');
      }
      if (key === 'pricing') {
        parts[2].classList.add('creator-pricing-grid');
        children(parts[2]).map(normalFlow);
        parts[3].classList.add('creator-pricing-note');
      }
      if (key === 'process') {
        const wrappers = parts.slice(5);
        wrappers.forEach(wrapper => {
          const card = children(wrapper).find(node => node.tagName === 'DIV');
          if (card) normalFlow(card);
          one('span',wrapper)?.classList.add('retired-rail');
        });
        const progress = group(parts.slice(2,5),'creator-process-meter');
        const bars = group(parts.slice(3,5),'creator-progress-bars');
        bars.children[1].classList.add('creator-meter-fill');
        progress.children[0].classList.add('creator-step-counter');
        group(wrappers,'creator-process-grid');
      }
      if (key === 'contact') {
        group(parts.slice(0,3),'creator-contact-copy');
        parts[3]?.remove();
      }
      if (key === 'closing') {
        group(parts.slice(0,2),'creator-closing-copy');
        group(parts.slice(2,4),'creator-closing-links');
        parts.slice(4).forEach(part => part.classList.add('creator-closing-wide'));
      }
    }
  }

  setupCreatorLayout();

  const reveal = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('motion-pending');
      if (!reduced.matches) target.animate([
        {opacity:0, translate:'0 22px', filter:'blur(4px)'},
        {opacity:1, translate:'0 0', filter:'blur(0)'}
      ], {duration:620,easing});
      reveal.unobserve(target);
    }
  },{rootMargin:'0px 0px -4% 0px'});

  all('.creator-source section [style*="opacity: 0;"], .creator-service').forEach(node => {
    if (node.matches('.portfolio-tile, figure, .service-media')) return;
    if (node.style.filter === 'blur(12px)' || node.matches('.creator-service') ||
        (node.tagName === 'SPAN' && node.style.willChange === 'transform')) {
      ['opacity','transform','filter','transition'].forEach(property => node.style.removeProperty(property));
      if (!reduced.matches) {
        if (node.getBoundingClientRect().top > innerHeight * .96) node.classList.add('motion-pending');
        reveal.observe(node);
      }
    }
  });


  const manifesto = one('.creator-manifesto');
  const words = manifesto ? all('p > span',manifesto) : [];
  if (words.length) {
    const lightUp = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      lightUp.disconnect();
      words.forEach((word,index) => {
        word.style.removeProperty('color');
        word.classList.add('manifesto-word');
        if (!reduced.matches) word.animate(
          [{color:'#a9ed7180',opacity:.52},{color:'#f0ffea',opacity:1}],
          {duration:490,delay:index * 31,easing,fill:'backwards'}
        );
      });
    },{threshold:.25});
    lightUp.observe(manifesto);
  }


  const process = one('#process');
  const stepWrappers = all('.creator-process-grid > div',process);
  const fill = one('.creator-meter-fill',process);
  const stepCounter = one('.creator-step-counter span span',process);
  let activeStep = -1;
  let manualStep = false;
  let processFrame = 0;
  function setStep(index) {
    if (index === activeStep) return;
    activeStep = index;
    fill.style.transform = 'scaleX(' + (index + 1) / stepWrappers.length + ')';
    stepCounter.textContent = String(index + 1).padStart(2,'0');
    stepWrappers.forEach((wrapper, position) => {
      const card = wrapper.querySelector('.flow-item');
      card.firstElementChild.classList.toggle('jake-active-step',position === index);
      wrapper.setAttribute('aria-pressed',String(position === index));
    });
  }
  stepWrappers.forEach((wrapper,index) => {
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role','button');
    wrapper.addEventListener('click', () => { manualStep = true; setStep(index); });
    wrapper.addEventListener('keydown', event => {
      if (!['Enter',' '].includes(event.key)) return;
      event.preventDefault();
      wrapper.click();
    });
  });
  function updateProcess() {
    processFrame = 0;
    const rect = process.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) {
      manualStep = false;
      return;
    }
    if (manualStep || reduced.matches) return;
    const range = Math.max(1,rect.height);
    const progress = Math.max(0,Math.min(.999,(innerHeight * .65 - rect.top) / range));
    setStep(Math.floor(progress * stepWrappers.length));
  }
  setStep(0);
  addEventListener('scroll', () => {
    if (!processFrame) processFrame = requestAnimationFrame(updateProcess);
  },{passive:true});
  updateProcess();

  const marquees = new Map();
  function resumeTicker(series) {
    const track = series.parentElement;
    const prior = marquees.get(series);
    const elapsed = prior?.currentTime || 0;
    prior?.cancel();
    if (reduced.matches || !series.offsetWidth) return;
    const duration = series.offsetWidth * 24;
    const keyframes = [{transform:'translateX(0)'},{transform:'translateX(-' + series.offsetWidth + 'px)'}];
    if (track.dataset.reverse === 'true') keyframes.reverse();
    const animation = track.animate(keyframes,{duration,iterations:Infinity});
    animation.currentTime = elapsed % duration;
    marquees.set(series,animation);
  }
  const marqueesObserver = new ResizeObserver(entries => entries.forEach(({target}) => resumeTicker(target)));
  all('.creator-source section .flex.w-max > [aria-hidden="false"]').forEach((series,index) => {
    const track = series.parentElement;
    track.dataset.reverse = String(index % 2 === 1);
    marqueesObserver.observe(series);
    track.parentElement.addEventListener('pointerenter', () => marquees.get(series)?.pause());
    track.parentElement.addEventListener('pointerleave', () => marquees.get(series)?.play());
  });
  reduced.addEventListener('change',() => {
    marquees.forEach((_,series) => resumeTicker(series));
  });


  const testimonialSection = one('#testimonials-examples');
  const slides = all('figure', testimonialSection);
  const dots = all('button[aria-label^="Exemplo "]', testimonialSection);
  const poses = ['none','translateY(-22px) rotate(4deg) scale(.96)','translateY(-40px) rotate(-5deg) scale(.92)','translateY(-40px) scale(.9)','translateX(-70%) translateY(40px) rotate(-16deg)'];
  let testimonial = 0;
  function showTestimonial(index) {
    testimonial = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const rank = (position - testimonial + slides.length) % slides.length;
      slide.style.transform = poses[rank];
      slide.style.opacity = rank < 3 ? '1' : '0';
      slide.style.zIndex = [4,3,2,1,5][rank];
      slide.setAttribute('aria-hidden', String(rank !== 0));
      dots[position].style.width = rank === 0 ? '40px' : '6px';
      dots[position].style.opacity = rank === 0 ? '1' : '.5';
      dots[position].setAttribute('aria-pressed', String(rank === 0));
    });
  }
  one('button[aria-label="Anterior"]',testimonialSection).addEventListener('click', () => showTestimonial(testimonial-1));
  one('button[aria-label="Próximo"]',testimonialSection).addEventListener('click', () => showTestimonial(testimonial+1));
  dots.forEach((dot,index) => dot.addEventListener('click', () => showTestimonial(index)));
  showTestimonial(0);

  const work = one('#portfolio');
  const tabs = all('[role="tab"]', work);
  const thumbnails = all('img[alt]', work);
  const cards = thumbnails.map(image => image.parentElement.parentElement.parentElement);

  const categories = ['Resenha','Abertura de embalagem','Passo a passo','Variações de abertura','Resenha','Abertura de embalagem','Passo a passo','Variações de abertura'];
  const contactCard = all('span', work).find(label => label.textContent.trim() === 'Seu próximo vídeo').parentElement;
  const contactTitle = contactCard.children[1];
  const categoryLabels = ['vídeos','aberturas de embalagem','resenhas','passos a passo','variações de abertura'];
  contactCard.hidden = true;
  function filterWork(index) {
    const category = tabs[index].firstChild.textContent.trim();

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    cards.forEach((card, cardIndex) => {
      const visible = index === 0 || categories[cardIndex] === category;
      card.hidden = !visible;
      if (visible) {

        const content = card.firstElementChild;
        content.style.opacity = '1';
        content.style.transform = 'none';
        content.style.filter = 'none';
        content.classList.remove('motion-pending');
        reveal.unobserve(content);
        if (!reduced.matches) card.animate([{opacity:.25,translate:'0 12px'},{opacity:1,translate:'0 0'}], {duration:420,easing});
      }
    });
    contactCard.hidden = index === 0;
    if (!contactCard.hidden) {
      contactCard.style.opacity = '1';
      contactCard.style.transform = 'none';
      contactCard.style.pointerEvents = 'auto';
      contactTitle.textContent = 'Quer editar ' + categoryLabels[index] + ' pelo WhatsApp?';
    }
  }
  tabs.forEach((tab,index) => {
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.addEventListener('click', () => filterWork(index));
    tab.addEventListener('keydown', event => {
      const keys = {ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
      if (!(event.key in keys)) return;
      event.preventDefault();
      filterWork(keys[event.key]);
      tabs[keys[event.key]].focus();
    });
  });

  const lightbox = one('#jake-preview');
  const previewImage = one('img', lightbox);
  const previewTitle = one('h2', lightbox);
  thumbnails.forEach(image => {
    const card = image.parentElement;
    card.tabIndex = 0;
    card.setAttribute('role','button');
    card.setAttribute('aria-label','Ver prévia: ' + image.alt);
    function openPreview() {
      previewTitle.textContent = image.alt;
      previewImage.src = image.currentSrc || image.src;
      previewImage.alt = image.alt;
      lightbox.showModal();
    }
    card.addEventListener('click', openPreview);
    card.addEventListener('keydown', event => {
      if (!['Enter',' '].includes(event.key)) return;
      event.preventDefault();
      openPreview();
    });
  });
  one('button', lightbox).addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });

})();
