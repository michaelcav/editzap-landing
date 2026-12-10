const featureSteps = [
  ["01.", "", "“Modelos de edição pré-selecionados”", "", "Selecione um estilo de edição disponível no seu plano."],
  ["02.", "", "Legendas para postar", "", "Inclua legendas no vídeo de acordo com o modelo escolhido."],
  ["03.", "", "Efeitos no seu estilo", "", "Indique como quer o vídeo e envie sua logo junto do pedido."]
];
const faqAnswers = ["A EditZap organiza pedidos de edição de vídeo pelo WhatsApp. O cadastro e a assinatura são gerenciados pelo painel.","O sistema identifica seu número e verifica a assinatura, o pagamento e o saldo diário. Se estiver tudo certo, reserva um crédito e encaminha o pedido para edição.","O resultado retorna à EditZap e é enviado na mesma conversa do WhatsApp.","Escolha e pague uma assinatura pelo painel. A ativação ocorre após a confirmação do pagamento. O painel também é o local para fazer upgrade.","A EditZap informa que seu limite foi atingido e apresenta a opção de upgrade.","Quando a mensalidade está atrasada, a EditZap envia um link para regularização."];
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.16,1,.3,1)';

  const staticTransforms = '.hiw-big-number,.hiw-card-heading,.hiw-card-subheading';
  const reveals = $$('[style*="opacity: 0;"]').filter(element =>
    !element.closest('.creator-source') && !element.matches(staticTransforms + ',.ft-img-card'));
  const observer = new IntersectionObserver(entries => {
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting) continue;
      const from = {opacity: 0, transform: target.dataset.entryTransform};
      target.style.removeProperty('opacity');
      target.style.removeProperty('transform');
      if (!reduced.matches) target.animate([from, {opacity: 1, transform: 'none'}], {
        duration: 680, easing
      });
      observer.unobserve(target);
    }
  }, {threshold: 0.04});
  $$(staticTransforms).forEach(element => {
    element.style.removeProperty('opacity');
    element.style.removeProperty('transform');
  });
  reveals.forEach(element => {
    element.dataset.entryTransform = element.style.transform || 'translateY(24px)';
    observer.observe(element);
  });
  if (!reduced.matches) {
    $$('.vkf-hero-heading,.vkf-hero-subheading,.vkf-hero-input-group').forEach((element, index) => {
      element.animate([{opacity: 0, transform: 'translateY(24px)'}, {opacity: 1, transform: 'none'}],
        {duration: 750, delay: index * 95, easing, fill: 'backwards'});
    });
  }

  const stage = $('.vkf-stage');
  const track = $('.vkf-track');
  const carouselCards = $$('.vkf-card-wrap', track);
  let angle = -122.5;
  let pointer = null;
  let lastFrame = null;
  let lastScroll = scrollY;
  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let momentum = 0;
  function renderCarousel(now) {
    const elapsed = lastFrame === null ? 0 : Math.min((now - lastFrame) / 1000, .05);
    lastFrame = now;
    const scrollDelta = scrollY - lastScroll;
    lastScroll = scrollY;
    if (!pointer && !reduced.matches) {
      angle += (momentum - 7.5) * elapsed - scrollDelta * .022;
      momentum *= Math.exp(-elapsed * 4);
    }
    tiltX += (targetTiltX - tiltX) * .2;
    tiltY += (targetTiltY - tiltY) * .2;
    const radius = Math.max(120, Math.min(575, stage.clientWidth * .43));
    track.style.transform = 'rotateX(' + tiltX + 'deg) rotateY(' + tiltY + 'deg)';
    carouselCards.forEach((card, index) => {
      const degrees = (angle + index * 360 / carouselCards.length) % 360;
      const radians = degrees * Math.PI / 180;
      const depth = Math.cos(radians);
      const front = (depth + 1) / 2;
      card.style.transform = 'translate3d(' + (Math.sin(radians) * radius) + 'px,0,' +
        ((depth - 1) * radius) + 'px) rotateY(' + -degrees + 'deg) scale(' + (.62 + .66 * front) + ')';
      card.style.opacity = .25 + .75 * front;
      card.style.filter = 'none';
      card.style.zIndex = Math.round(1000 * front);
    });
  }
  let tick = null;
  function animateCarousel(now) {
    renderCarousel(now);
    tick = requestAnimationFrame(animateCarousel);
  }
  new IntersectionObserver(([entry]) => {
    if (tick !== null) cancelAnimationFrame(tick);
    tick = null;
    lastFrame = null;
    lastScroll = scrollY;
    if (entry.isIntersecting && !reduced.matches) tick = requestAnimationFrame(animateCarousel);
    else renderCarousel(performance.now());
  }).observe(stage);
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = {id: event.pointerId, x: event.clientX, lastX: event.clientX, lastTime: event.timeStamp, angle};
    momentum = 0;
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('grabbing');
  });
  stage.addEventListener('pointermove', event => {
    const rect = stage.getBoundingClientRect();
    if (!reduced.matches) {
      targetTiltX = -6 * ((event.clientY - rect.top) / rect.height * 2 - 1);
      targetTiltY = 4.2 * ((event.clientX - rect.left) / rect.width * 2 - 1);
    }
    if (pointer?.id === event.pointerId) {
      angle = pointer.angle + .28 * (event.clientX - pointer.x);
      const elapsed = Math.max(9, event.timeStamp - pointer.lastTime);
      momentum = Math.max(-125, Math.min(125, (event.clientX - pointer.lastX) / elapsed * 145));
      pointer.lastX = event.clientX;
      pointer.lastTime = event.timeStamp;
    }
    renderCarousel(performance.now());
  });
  stage.addEventListener('lostpointercapture', () => {
    pointer = null;
    stage.classList.remove('grabbing');
  });
  stage.addEventListener('pointerleave', () => {
    targetTiltX = targetTiltY = 0;
    renderCarousel(performance.now());
  });

  stage.tabIndex = 0;
  stage.setAttribute('role','group');
  stage.setAttribute('aria-label','Carrossel de clipes. Use as setas para navegar.');
  stage.addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    angle += event.key === 'ArrowLeft' ? 36 : -36;
    momentum = 0;
    renderCarousel(performance.now());
  });
  new ResizeObserver(() => renderCarousel(performance.now())).observe(stage);
  const gallery = $$('.gallery-marquee-row');
  const galleryObserver = new ResizeObserver(() => {
    gallery.forEach((row, index) => {
      const cards = [...row.children];
      const repeat = cards[Math.floor(cards.length / 3)];
      if (!repeat) return;
      const cycle = repeat.offsetLeft - cards[0].offsetLeft;
      const elapsed = row.getAnimations()[0]?.currentTime || 0;
      row.getAnimations().forEach(animation => animation.cancel());
      if (cycle <= 0 || reduced.matches) return;
      const states = [{transform:'translateX(0)'}, {transform:'translateX(-' + cycle + 'px)'}];
      if (index === 1) states.reverse();
      const duration = cycle * (index === 0 ? 29 : 33);
      const animation = row.animate(states, {duration, iterations: Infinity});
      animation.currentTime = elapsed % duration;
    });
  });
  gallery.forEach(row => {
    galleryObserver.observe(row);
    row.addEventListener('pointerenter',() => row.getAnimations().forEach(animation => animation.pause()));
    row.addEventListener('pointerleave',() => row.getAnimations().forEach(animation => animation.play()));
  });

  const featureSection = $('.features-pinned-wrapper');
  const featureCards = $$('.ft-img-card:not([hidden])', featureSection);
  const heading = $('.ft-card-heading', featureSection);
  const gradient = $('.ft-gradient-text', heading);
  let featureIndex = -1;
  function showFeature(index) {
    if (index === featureIndex) return;
    featureIndex = index;
    const [number, prefix, emphasis, suffix, description] = featureSteps[index];
    gradient.textContent = emphasis;
    heading.replaceChildren(prefix, gradient, suffix);
    if (!reduced.matches) heading.animate([{opacity:.4, translate:'0 9px'},{opacity:1, translate:'0 0'}], {duration:360,easing});
    Array.from(stepButtons.children).forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
    $('.ft-card-subheading', featureSection).textContent = description;
    $('.ft-number-text', featureSection).textContent = number;
    $('.ft-progress-fill', featureSection).style.width = ((index + 1) / featureSteps.length * 100) + '%';
    featureCards.forEach((card, cardIndex) => {
      const distance = cardIndex - index;
      card.style.transition = reduced.matches ? 'none' : 'transform .6s ' + easing + ', opacity .6s';
      card.style.transform = distance === 0 ? 'none' :
        distance < 0 ? 'translateY(-30px) scale(.95)' :
        'translateY(' + (48 * distance + 26) + 'px) scale(' + (.93 - .03 * distance) + ')';
      card.style.opacity = distance === 0 ? 1 : distance < 0 ? 0 : Math.max(0,.85 - .2 * distance);
      card.style.zIndex = distance === 0 ? 10 : Math.max(1, 5 - distance);
      card.setAttribute('aria-hidden', String(distance !== 0));
    });
  }
  const mobileFeatures = matchMedia('(max-width: 1024px)');
  function scrollFeatures() {
    if (featureSection.id === 'demonstracao' || mobileFeatures.matches || reduced.matches) return;
    const rect = featureSection.getBoundingClientRect();
    const progress = -rect.top / (rect.height - innerHeight);
    const index = Math.floor((progress - .05) / .9 * featureSteps.length);
    showFeature(Math.max(0, Math.min(featureSteps.length - 1, index)));
  }
  let featureFrame = 0;
  addEventListener('scroll', () => {
    if (featureFrame) return;
    featureFrame = requestAnimationFrame(() => {
      featureFrame = 0;
      scrollFeatures();
    });
  }, {passive: true});
  const stepButtons = document.createElement('div');
  stepButtons.className = 'local-feature-controls';
  for (const [index, [number]] of featureSteps.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = ['Corte','Legenda','Efeitos'][index] || number;
    button.setAttribute('aria-label', button.textContent);
    button.addEventListener('click', () => showFeature(index));
    stepButtons.append(button);
  }
  $('.ft-left-col', featureSection).append(stepButtons);
  showFeature(0);
  scrollFeatures();

  function makeClickable(element, action) {
    if (!element.matches('button,a')) {
      element.setAttribute('role', 'button');
      element.tabIndex = 0;
      element.addEventListener('keydown', event => {
        if (!['Enter',' '].includes(event.key)) return;
        event.preventDefault();
        element.click();
      });
    }
    element.addEventListener('click', action);
  }
  for (const selector of ['.hiw-card', '.wedo-card']) {
    const cards = $$(selector);
    cards.forEach(card => makeClickable(card, () => {
      cards.forEach(item => item.classList.toggle('active', item === card));
    }));
  }

  const faqCards = $$('.faq-card');
  faqCards.forEach((card, index) => {
    const header = $('.faq-card-header', card);
    let wrapper = $('.faq-answer-wrapper', card);
    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.className = 'faq-answer-wrapper';
      const inner = document.createElement('div');
      inner.className = 'faq-answer-inner';
      const answer = document.createElement('p');
      answer.className = 'faq-answer-text';
      answer.textContent = faqAnswers[index];
      inner.append(answer);
      wrapper.append(inner);
      card.append(wrapper);
    }
    wrapper.id = 'local-faq-' + index;
    header.setAttribute('aria-controls', wrapper.id);
    header.setAttribute('aria-expanded', String(index === 0));
    wrapper.hidden = index !== 0;
    const icon = $('.faq-icon-btn', header);
    const svg = $('svg', icon);
    if (!$('line[x1="12"]', svg)) {
      const vertical = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      for (const [key, value] of Object.entries({x1: 12, y1: 5, x2: 12, y2: 19})) {
        vertical.setAttribute(key, value);
      }
      svg.append(vertical);
    }
    if (icon?.matches('button')) {
      header.setAttribute('role', 'group');
      icon.setAttribute('aria-controls', wrapper.id);
      icon.setAttribute('aria-expanded', String(index === 0));
    }
    function toggle() {
      const shouldOpen = wrapper.hidden;
      faqCards.forEach(item => {
        const open = item === card && shouldOpen;
        const content = $('.faq-answer-wrapper', item);
        const itemHeader = $('.faq-card-header', item);
        item.classList.toggle('active', open);
        item.classList.toggle('inactive', !open);
        itemHeader.setAttribute('aria-expanded', String(open));
        $('.faq-icon-btn', itemHeader)?.setAttribute('aria-expanded', String(open));
        content.hidden = !open;
        if (open && !reduced.matches) content.animate(
          [{height:'0px',opacity:0},{height:content.scrollHeight+'px',opacity:1}], {duration:350,easing}
        );
      });
    }
    if (icon?.matches('button')) header.addEventListener('click', toggle);
    else makeClickable(header, toggle);
  });

  const burger = $('.vkf-burger');
  const menu = $('.vkf-mobile-menu');
  if (burger && menu) {
    burger.setAttribute('aria-expanded', 'false');
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    });
  }

  $$('video[data-video-src]').forEach(video => {
    video.muted = true;
    const container = video.parentElement;
    function fallback() {
      container.classList.add('local-media-fallback');
    }
    video.addEventListener('error', fallback, {once:true});
    if (video.error) fallback();
  });
})();
