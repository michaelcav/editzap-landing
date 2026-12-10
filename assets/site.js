(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  function setupEditor() {
    const dialog = one('#editor-dialog');
    const video = one('#editor-video');
    const empty = one('#editor-empty');
    const file = one('#editor-file');
    const start = one('#trim-start');
    const end = one('#trim-end');
    const play = one('#play-trim');
    const status = one('#editor-status');
    let objectUrl = null;
    let segmentEnd = null;

    function setReady(ready) {
      start.disabled = !ready;
      end.disabled = !ready;
      play.disabled = !ready;
    }

    function unload() {
      segmentEnd = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      video.hidden = true;
      empty.hidden = false;
      empty.textContent = 'Selecione um vídeo para ver a prévia.';
      status.textContent = '';
      setReady(false);
    }

    function load(source) {
      empty.textContent = 'Carregando metadados…';
      video.src = source;
    }

    all('[data-open-editor]').forEach(trigger => trigger.addEventListener('click', () => dialog.showModal()));
    file.addEventListener('change', () => {
      const chosen = file.files[0];
      if (!chosen) return;
      unload();
      objectUrl = URL.createObjectURL(chosen);
      load(objectUrl);
    });
    video.addEventListener('loadedmetadata', () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        status.textContent = 'Escolha um vídeo com duração definida para testar o trecho.';
        empty.textContent = 'Prévia indisponível para esta mídia.';
        return;
      }
      video.hidden = false;
      empty.hidden = true;
      const duration = Math.floor(video.duration * 1000) / 1000;
      start.max = duration;
      end.max = duration;
      start.value = 0;
      end.value = duration;
      setReady(true);
    });
    video.addEventListener('error', () => {
      if (!video.hasAttribute('src')) return;
      empty.hidden = false;
      empty.textContent = 'Prévia indisponível para esta mídia.';
      video.hidden = true;
      setReady(false);
      status.textContent = 'Não foi possível abrir o vídeo. Tente um arquivo MP4 ou WebM.';
    });
    play.addEventListener('click', async () => {
      const from = start.valueAsNumber;
      const to = end.valueAsNumber;
      if (!Number.isFinite(from) || !Number.isFinite(to) || from < 0 || to <= from || to > video.duration) {
        status.textContent = 'Escolha um início menor que o fim, dentro da duração do vídeo.';
        return;
      }
      status.textContent = '';
      segmentEnd = to;
      video.currentTime = from;
      try {
        await video.play();
      } catch {
        segmentEnd = null;
        if (dialog.open) status.textContent = 'O navegador não conseguiu reproduzir o trecho.';
      }
    });
    video.addEventListener('timeupdate', () => {
      if (segmentEnd === null || video.currentTime < segmentEnd) return;
      const stopAt = segmentEnd;
      segmentEnd = null;
      video.pause();
      video.currentTime = stopAt;
    });
    [start,end].forEach(field => field.addEventListener('input', () => { segmentEnd = null; }));
    dialog.addEventListener('close', () => {
      unload();
      file.value = '';
    });
  }



  function setupTemplateConnections() {
    const branding = window.LandingContent.brand;
    document.title = branding.name + ' | Edição de vídeos pelo WhatsApp';
    all('[data-brand]').forEach(label => {
      label.textContent = branding.name;
      if (!branding.logo) return;
      const logo = document.createElement('img');
      logo.alt = branding.name;
      logo.src = branding.logo;
      logo.addEventListener('load', () => {
        label.classList.add('has-logo');
        label.replaceChildren(logo);
      }, {once:true});
    });

    const editor = one('#editor-dialog');
    one('#editor-dialog [data-close]').addEventListener('click', () => editor.close());
    editor.addEventListener('click', event => {
      if (event.target !== editor) return;
      const bounds = editor.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) editor.close();
    });

    all('.vkf-signin-btn,.vkf-signup-btn').forEach(button => {
      button.addEventListener('click', () => {
        location.hash = 'inicio';
      });
    });

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const previews = all('video[data-video-src]');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting || reduced.matches || document.hidden) {
          target.pause();
          return;
        }
        if (!target.getAttribute('src')) target.src = target.dataset.videoSrc;
        if (!target.error) target.play().catch(() => {});
      });
    }, {threshold:.35});
    previews.forEach(video => {
      video.muted = true;
      video.parentElement.style.backgroundImage = 'url("' + video.poster + '")';
      if (!video.closest('.vkf-reflection')) observer.observe(video);
    });
  }


  function setupActions() {
    const primary = [
      '.vkf-get-clips-btn','.vkf-signup-btn','.pricing-card-btn','.gallery-btn','.cta-btn',
      '.faqs-contact-btn','.creator-source a.group.inline-flex','#contact button[type="submit"]',
      '.dialog .button:not(.button-ghost)'
    ].join(',');
    const secondary = '.vkf-upload-btn,.vkf-signin-btn,.dialog .button-ghost';
    all(primary).forEach(node => node.classList.add('brand-action'));
    all(secondary).forEach(node => node.classList.add('brand-action','secondary-action'));
    one('.gallery-btn')?.addEventListener('click', () => {
      one('#portfolio').scrollIntoView({block:'start'});
    });
  }



  const ribbons = one('.studio-crossing');
  if (ribbons && 'IntersectionObserver' in window) {
    const crossingObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      ribbons.classList.add('is-crossing');
      crossingObserver.disconnect();
    }, {threshold: .25});
    crossingObserver.observe(ribbons);
  }
  setupActions();
  setupEditor();
  setupTemplateConnections();
})();
