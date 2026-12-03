/* Arwin Kile Hongoy — portfolio interactions */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var ARROW_PATH = 'M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5';
  var DOWNLOAD_PATH = 'M12 3.5v12m0 0-5-5m5 5 5-5M4.5 20.5h15';
  var PLAY_PATH = 'M8 5.5v13l10.5-6.5L8 5.5Z';
  var PAUSE_PATH = 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z';
  var EXPAND_PATH = 'M15 4h5v5m-6 1 6-6M9 20H4v-5m6-1-6 6';
  var CHEV_LEFT_PATH = 'M15 6l-6 6 6 6';
  var CHEV_RIGHT_PATH = 'M9 6l6 6-6 6';
  var CLOSE_PATH = 'M6 6l12 12M18 6 6 18';
  var MODEL_EXTS = { fbx: true, glb: true, gltf: true, obj: true };
  var TYPES = window.FILE_TYPES;
  var currentProjects = [];

  /* ---------- projects (edit js/projects.js to add your own) ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function icon(className, d) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    var path = document.createElementNS(SVG_NS, 'path');
    svg.setAttribute('class', className);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }

  // fills in the file size, and flags a wrong path while you're testing
  function showSize(url, node) {
    if (!window.fetch) return;
    fetch(url, { method: 'HEAD' }).then(function (res) {
      if (!res.ok) {
        console.warn('Download not found (check the name and capitals): ' + url);
        return;
      }
      var bytes = parseInt(res.headers.get('content-length'), 10);
      if (bytes > 0) node.textContent = TYPES.formatBytes(bytes);
    }).catch(function () {});
  }

  function isPreviewableModel(file, format) {
    if (!file) return false;
    var ext = TYPES.extension(file);
    var fmt = String(format || ext).toLowerCase();
    return Boolean(MODEL_EXTS[ext] || MODEL_EXTS[fmt]);
  }

  function getProjectModels(project) {
    if (!Array.isArray(project.downloads)) return [];
    return project.downloads.filter(function (d) {
      return d && d.file && !/^https?:\/\//i.test(String(d.file)) && isPreviewableModel(d.file, d.format);
    });
  }

  function downloadList(files, options) {
    var opts = options || {};
    var list = el('ul', 'dl-list');
    var engines = {};

    files.forEach(function (d) {
      if (!d || !d.file) return;
      var file = String(d.file);
      var ext = TYPES.extension(file);
      var format = String(d.format || ext).toLowerCase();
      var external = /^https?:\/\//i.test(file);
      (TYPES.opensIn[format] || []).forEach(function (name) { engines[name] = true; });

      var link = el('a', 'dl');
      link.href = file;
      if (external) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      } else {
        link.setAttribute('download', '');
      }

      var chip = format.toUpperCase() + (ext && ext !== format ? ' · ' + ext.toUpperCase() : '');
      var size = el('span', 'dl__size');
      link.appendChild(icon('dl__icon', DOWNLOAD_PATH));
      link.appendChild(el('span', 'sr-only', 'Download '));
      link.appendChild(el('span', 'dl__format', chip || 'File'));
      link.appendChild(el('span', 'dl__label', d.label || 'Download'));
      link.appendChild(size);
      if (external) link.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
      else showSize(file, size);

      var row = el('li', 'dl-row');
      row.appendChild(link);

      if (opts.onPreview3d && !external && isPreviewableModel(file, format)) {
        var previewBtn = el('button', 'dl__preview', '3D');
        previewBtn.type = 'button';
        previewBtn.setAttribute('aria-label', 'Preview ' + (d.label || file) + ' in 3D');
        previewBtn.title = 'Interactive 3D preview';
        previewBtn.addEventListener('click', function () {
          opts.onPreview3d(d);
        });
        row.appendChild(previewBtn);
      }

      list.appendChild(row);
    });

    if (!list.children.length) return null;

    var box = el('div', 'project__downloads');
    box.appendChild(list);
    var names = TYPES.engines.filter(function (name) { return engines[name]; });
    if (names.length) {
      var line = el('p', 'dl-engines', 'Opens in ');
      line.appendChild(el('span', '', names.join(' · ')));
      box.appendChild(line);
    }
    return box;
  }

  // styled stand-in when a project has no screenshot (or it fails to load)
  function cover(project, index, num) {
    var node = el('div', 'project__media cover cover--' + (index % 3));
    var bar = el('div', 'cover__bar');
    bar.appendChild(el('span'));
    bar.appendChild(el('span'));
    bar.appendChild(el('span'));
    var body = el('div', 'cover__body');
    body.appendChild(el('p', 'cover__kicker', project.category || 'Project'));
    body.appendChild(el('p', 'cover__title', project.title));
    var mark = el('span', 'cover__num', num);
    mark.setAttribute('aria-hidden', 'true');
    node.appendChild(bar);
    node.appendChild(body);
    node.appendChild(mark);
    return node;
  }

  // project videos play only while they're on screen
  var videoWatcher = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (!entry.isIntersecting) video.pause();
      else if (!video.dataset.held) video.play().catch(function () {});
    });
  }, { threshold: 0.4 }) : null;

  // a short silent clip that loops on the card, with the image as its poster.
  // It waits for the play button when the device is set to reduce motion.
  function projectVideo(project, title) {
    var video = el('video', 'project__media project__video');
    var toggle = el('button', 'project__play');
    video.muted = true;
    video.setAttribute('muted', '');
    video.loop = true;
    video.setAttribute('playsinline', '');
    video.preload = project.image ? 'none' : 'metadata';
    if (project.image) video.poster = project.image;
    video.setAttribute('aria-label', project.alt || 'Video of ' + title);
    if (reducedMotion) video.dataset.held = '1';
    video.src = project.video;

    toggle.type = 'button';
    function sync() {
      toggle.textContent = '';
      toggle.appendChild(icon('', video.paused ? PLAY_PATH : PAUSE_PATH));
      toggle.setAttribute('aria-label', (video.paused ? 'Play' : 'Pause') + ' video of ' + title);
    }
    toggle.addEventListener('click', function (event) {
      event.stopPropagation();
      if (video.paused) {
        delete video.dataset.held;
        video.play().catch(function () {});
      } else {
        video.dataset.held = '1';
        video.pause();
      }
    });
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    sync();

    if (videoWatcher) videoWatcher.observe(video);
    else if (!reducedMotion) video.autoplay = true;
    return { video: video, toggle: toggle };
  }

  /* ---------- full art & 3D preview modal ---------- */
  var modalState = {
    dialog: null,
    index: -1,
    mode: 'media',
    modelIndex: 0,
    zoomed: false,
    viewer3d: null,
    loadToken: 0,
    lastFocus: null
  };

  function ensureModal() {
    if (modalState.dialog) return modalState.dialog;

    var dialog = el('dialog', 'art-modal');
    dialog.id = 'art-modal';
    dialog.setAttribute('aria-labelledby', 'art-modal-title');
    dialog.innerHTML =
      '<div class="art-modal__bar">' +
        '<div class="art-modal__bar-left">' +
          '<span class="art-modal__counter" id="art-modal-counter"></span>' +
          '<div class="art-modal__tabs" id="art-modal-tabs" role="tablist"></div>' +
        '</div>' +
        '<div class="art-modal__bar-right">' +
          '<button type="button" class="art-modal__nav" id="art-modal-prev" aria-label="Previous project"></button>' +
          '<button type="button" class="art-modal__nav" id="art-modal-next" aria-label="Next project"></button>' +
          '<button type="button" class="art-modal__close" id="art-modal-close" aria-label="Close preview"></button>' +
        '</div>' +
      '</div>' +
      '<div class="art-modal__layout">' +
        '<div class="art-modal__stage-wrap">' +
          '<div class="art-modal__stage" id="art-modal-stage"></div>' +
          '<div class="art-modal__tools" id="art-modal-tools"></div>' +
        '</div>' +
        '<aside class="art-modal__info">' +
          '<div class="art-modal__head">' +
            '<span class="art-modal__num" id="art-modal-num"></span>' +
            '<div>' +
              '<h2 class="art-modal__title" id="art-modal-title"></h2>' +
              '<p class="art-modal__sub" id="art-modal-sub"></p>' +
            '</div>' +
          '</div>' +
          '<p class="art-modal__client" id="art-modal-client" hidden></p>' +
          '<p class="art-modal__desc" id="art-modal-desc" hidden></p>' +
          '<ul class="project__tags art-modal__tags" id="art-modal-tags" hidden></ul>' +
          '<a class="btn btn--primary art-modal__link" id="art-modal-link" target="_blank" rel="noopener noreferrer" hidden>Visit project</a>' +
          '<div class="art-modal__downloads" id="art-modal-downloads" hidden></div>' +
        '</aside>' +
      '</div>';

    document.body.appendChild(dialog);
    dialog.querySelector('#art-modal-prev').appendChild(icon('', CHEV_LEFT_PATH));
    dialog.querySelector('#art-modal-next').appendChild(icon('', CHEV_RIGHT_PATH));
    dialog.querySelector('#art-modal-close').appendChild(icon('', CLOSE_PATH));

    dialog.querySelector('#art-modal-close').addEventListener('click', closeArtModal);
    dialog.querySelector('#art-modal-prev').addEventListener('click', function () {
      stepArtModal(-1);
    });
    dialog.querySelector('#art-modal-next').addEventListener('click', function () {
      stepArtModal(1);
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeArtModal();
    });
    dialog.addEventListener('close', cleanupModalStage);
    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft' && event.target.tagName !== 'VIDEO') {
        event.preventDefault();
        stepArtModal(-1);
      } else if (event.key === 'ArrowRight' && event.target.tagName !== 'VIDEO') {
        event.preventDefault();
        stepArtModal(1);
      }
    });

    modalState.dialog = dialog;
    return dialog;
  }

  function cleanupModalStage() {
    modalState.loadToken += 1;
    modalState.zoomed = false;
    var dialog = modalState.dialog;
    if (!dialog) return;

    var stage = dialog.querySelector('#art-modal-stage');
    if (stage) {
      stage.querySelectorAll('video').forEach(function (v) {
        v.pause();
        v.removeAttribute('src');
        v.load();
      });
      stage.classList.remove('is-zoomed', 'is-3d');
      stage.textContent = '';
    }

    if (modalState.viewer3d) {
      try { modalState.viewer3d.dispose(); } catch (e) {}
      modalState.viewer3d = null;
    }

    if (!dialog.open && modalState.lastFocus && typeof modalState.lastFocus.focus === 'function') {
      modalState.lastFocus.focus();
      modalState.lastFocus = null;
    }
  }

  function closeArtModal() {
    if (modalState.dialog && modalState.dialog.open) {
      modalState.dialog.close();
    }
  }

  function stepArtModal(delta) {
    if (!currentProjects.length) return;
    var next = (modalState.index + delta + currentProjects.length) % currentProjects.length;
    openArtModal(next);
  }

  function renderModalStage() {
    var dialog = modalState.dialog;
    var project = currentProjects[modalState.index];
    if (!dialog || !project) return;

    cleanupModalStage();

    var stage = dialog.querySelector('#art-modal-stage');
    var tools = dialog.querySelector('#art-modal-tools');
    var tabs = dialog.querySelector('#art-modal-tabs');
    tools.textContent = '';
    tabs.textContent = '';

    var models = getProjectModels(project);
    var hasVideo = Boolean(project.video);
    var hasImage = Boolean(project.image);
    var hasModel = models.length > 0;

    var availableModes = [];
    if (hasVideo) availableModes.push({ id: 'video', label: 'Animation' });
    if (hasImage) availableModes.push({ id: 'image', label: hasVideo ? 'Still Image' : 'Full Art' });
    if (!hasVideo && !hasImage) availableModes.push({ id: 'cover', label: 'Preview' });
    if (hasModel) availableModes.push({ id: '3d', label: '3D Model' });

    var activeExists = availableModes.some(function (m) { return m.id === modalState.mode; });
    if (!activeExists) modalState.mode = availableModes[0].id;

    if (availableModes.length > 1) {
      availableModes.forEach(function (tab) {
        var btn = el('button', 'art-modal__tab' + (tab.id === modalState.mode ? ' is-active' : ''), tab.label);
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', tab.id === modalState.mode ? 'true' : 'false');
        btn.addEventListener('click', function () {
          modalState.mode = tab.id;
          renderModalStage();
        });
        tabs.appendChild(btn);
      });
    }

    var num = (modalState.index < 9 ? '0' : '') + (modalState.index + 1);

    if (modalState.mode === 'image') {
      var img = el('img', 'art-modal__img');
      img.src = project.image;
      img.alt = project.alt || String(project.title);

      var dimBadge = el('span', 'art-modal__meta-pill', '');
      var zoomBtn = el('button', 'art-modal__tool-btn', 'Actual size (1:1)');
      zoomBtn.type = 'button';

      function toggleZoom() {
        modalState.zoomed = !modalState.zoomed;
        stage.classList.toggle('is-zoomed', modalState.zoomed);
        zoomBtn.textContent = modalState.zoomed ? 'Fit to screen' : 'Actual size (1:1)';
        zoomBtn.classList.toggle('is-active', modalState.zoomed);
      }

      img.addEventListener('load', function () {
        if (img.naturalWidth && img.naturalHeight) {
          dimBadge.textContent = img.naturalWidth + ' \u00d7 ' + img.naturalHeight + ' px';
        }
      });
      img.addEventListener('error', function () {
        stage.textContent = '';
        stage.appendChild(cover(project, modalState.index, num));
        tools.textContent = '';
      });
      img.addEventListener('click', toggleZoom);
      zoomBtn.addEventListener('click', toggleZoom);

      stage.appendChild(img);
      tools.appendChild(zoomBtn);
      tools.appendChild(dimBadge);
      tools.appendChild(el('span', 'art-modal__hint', 'Click image to zoom'));
      return;
    }

    if (modalState.mode === 'video') {
      var video = el('video', 'art-modal__video');
      video.src = project.video;
      video.controls = true;
      video.autoplay = !reducedMotion;
      video.loop = true;
      video.playsInline = true;
      if (project.image) video.poster = project.image;
      video.setAttribute('aria-label', project.alt || 'Video of ' + project.title);

      video.addEventListener('error', function () {
        stage.textContent = '';
        var fallback = el('div', 'art-modal__fallback');
        fallback.appendChild(el('p', 'art-modal__fallback-title', 'This browser cannot play this video inline'));
        fallback.appendChild(el('p', 'art-modal__fallback-copy',
          'Videos saved as .mkv work in some desktop browsers, while .mp4 works everywhere. You can still download the clip below to watch it.'));
        var dl = el('a', 'btn btn--primary', 'Download video');
        dl.href = project.video;
        dl.setAttribute('download', '');
        fallback.appendChild(dl);
        stage.appendChild(fallback);
      });

      stage.appendChild(video);
      var ext = TYPES.extension(project.video).toUpperCase();
      if (ext) tools.appendChild(el('span', 'art-modal__meta-pill', ext + ' Video'));
      var dlLink = el('a', 'art-modal__tool-btn', 'Download clip');
      dlLink.href = project.video;
      dlLink.setAttribute('download', '');
      tools.appendChild(dlLink);
      return;
    }

    if (modalState.mode === '3d' && models.length) {
      stage.classList.add('is-3d');
      var entry = models[Math.min(modalState.modelIndex, models.length - 1)];
      var ext3d = TYPES.extension(entry.file);
      var token = ++modalState.loadToken;

      var canvasHost = el('div', 'art-modal__canvas-host');
      var status = el('div', 'art-modal__status');
      var statusText = el('p', '', 'Loading 3D model\u2026');
      status.appendChild(el('span', 'art-modal__spinner'));
      status.appendChild(statusText);
      stage.appendChild(canvasHost);
      stage.appendChild(status);

      var autoRotate = true;
      var wireframe = false;
      var showGrid = true;

      var rotateBtn = el('button', 'art-modal__tool-btn is-active', 'Auto-rotate');
      var wireBtn = el('button', 'art-modal__tool-btn', 'Wireframe');
      var gridBtn = el('button', 'art-modal__tool-btn is-active', 'Grid');
      var resetBtn = el('button', 'art-modal__tool-btn', 'Reset view');
      [rotateBtn, wireBtn, gridBtn, resetBtn].forEach(function (b) { b.type = 'button'; });

      rotateBtn.addEventListener('click', function () {
        autoRotate = !autoRotate;
        rotateBtn.classList.toggle('is-active', autoRotate);
        if (modalState.viewer3d) modalState.viewer3d.setAutoRotate(autoRotate);
      });
      wireBtn.addEventListener('click', function () {
        wireframe = !wireframe;
        wireBtn.classList.toggle('is-active', wireframe);
        if (modalState.viewer3d) modalState.viewer3d.setWireframe(wireframe);
      });
      gridBtn.addEventListener('click', function () {
        showGrid = !showGrid;
        gridBtn.classList.toggle('is-active', showGrid);
        if (modalState.viewer3d) modalState.viewer3d.setGrid(showGrid);
      });
      resetBtn.addEventListener('click', function () {
        if (modalState.viewer3d) modalState.viewer3d.resetView();
      });

      if (models.length > 1) {
        var select = el('select', 'art-modal__select');
        select.setAttribute('aria-label', 'Choose 3D file');
        models.forEach(function (m, idx) {
          var opt = el('option', '', (m.label || 'Model') + ' (.' + TYPES.extension(m.file).toUpperCase() + ')');
          opt.value = String(idx);
          if (idx === modalState.modelIndex) opt.selected = true;
          select.appendChild(opt);
        });
        select.addEventListener('change', function () {
          modalState.modelIndex = parseInt(select.value, 10) || 0;
          renderModalStage();
        });
        tools.appendChild(select);
      }

      tools.appendChild(rotateBtn);
      tools.appendChild(wireBtn);
      tools.appendChild(gridBtn);
      tools.appendChild(resetBtn);
      tools.appendChild(el('span', 'art-modal__hint', 'Drag to orbit \u00b7 Scroll to zoom'));

      import('./js/viewer3d.js').then(function (mod) {
        if (token !== modalState.loadToken) return;
        return mod.mount3DViewer(canvasHost, entry.file, ext3d, {
          onProgress: function (pct) {
            if (token === modalState.loadToken) {
              statusText.textContent = 'Loading 3D model\u2026 ' + pct + '%';
            }
          },
          onReady: function () {
            if (token !== modalState.loadToken) return;
            status.remove();
          },
          onError: function (err) {
            if (token !== modalState.loadToken) return;
            status.remove();
            var fallback = el('div', 'art-modal__fallback');
            fallback.appendChild(el('p', 'art-modal__fallback-title', '3D preview unavailable'));
            fallback.appendChild(el('p', 'art-modal__fallback-copy',
              (err && err.message) ? err.message : 'Could not load this 3D file in the browser.'));
            var dl = el('a', 'btn btn--primary', 'Download ' + ext3d.toUpperCase());
            dl.href = entry.file;
            dl.setAttribute('download', '');
            fallback.appendChild(dl);
            stage.appendChild(fallback);
          }
        });
      }).then(function (viewer) {
        if (!viewer) return;
        if (token !== modalState.loadToken) {
          viewer.dispose();
          return;
        }
        modalState.viewer3d = viewer;
      }).catch(function (err) {
        if (token !== modalState.loadToken) return;
        if (status.parentNode) status.remove();
        if (!stage.querySelector('.art-modal__fallback')) {
          var fallback = el('div', 'art-modal__fallback');
          fallback.appendChild(el('p', 'art-modal__fallback-title', '3D preview unavailable'));
          fallback.appendChild(el('p', 'art-modal__fallback-copy',
            (err && err.message) ? err.message : 'Unable to load the 3D viewer.'));
          stage.appendChild(fallback);
        }
      });
      return;
    }

    stage.appendChild(cover(project, modalState.index, num));
  }

  function openArtModal(index, options) {
    var project = currentProjects[index];
    if (!project) return;

    var opts = options || {};
    var dialog = ensureModal();
    if (!dialog.open) {
      modalState.lastFocus = document.activeElement;
      // Pause inline grid videos while viewing the modal
      projectGrid.querySelectorAll('video').forEach(function (v) { v.pause(); });
    }

    modalState.index = index;
    modalState.modelIndex = opts.modelIndex || 0;
    modalState.mode = opts.mode || (project.video ? 'video' : (project.image ? 'image' : 'cover'));

    var num = (index < 9 ? '0' : '') + (index + 1);
    var total = (currentProjects.length < 10 ? '0' : '') + currentProjects.length;
    dialog.querySelector('#art-modal-counter').textContent = num + ' / ' + total;
    dialog.querySelector('#art-modal-num').textContent = num;
    dialog.querySelector('#art-modal-title').textContent = String(project.title);

    var sub = [project.category, project.year].filter(Boolean).join(' · ');
    var subEl = dialog.querySelector('#art-modal-sub');
    subEl.textContent = sub;
    subEl.hidden = !sub;

    var clientEl = dialog.querySelector('#art-modal-client');
    if (project.client) {
      clientEl.textContent = 'Client: ' + project.client;
      clientEl.hidden = false;
    } else {
      clientEl.hidden = true;
    }

    var descEl = dialog.querySelector('#art-modal-desc');
    if (project.description) {
      descEl.textContent = project.description;
      descEl.hidden = false;
    } else {
      descEl.hidden = true;
    }

    var tagsEl = dialog.querySelector('#art-modal-tags');
    tagsEl.textContent = '';
    if (Array.isArray(project.tags) && project.tags.length) {
      project.tags.forEach(function (tag) { tagsEl.appendChild(el('li', '', tag)); });
      tagsEl.hidden = false;
    } else {
      tagsEl.hidden = true;
    }

    var linkEl = dialog.querySelector('#art-modal-link');
    if (project.link) {
      linkEl.href = project.link;
      linkEl.hidden = false;
    } else {
      linkEl.removeAttribute('href');
      linkEl.hidden = true;
    }

    var dlWrap = dialog.querySelector('#art-modal-downloads');
    dlWrap.textContent = '';
    if (Array.isArray(project.downloads) && project.downloads.length) {
      var dlBox = downloadList(project.downloads, {
        onPreview3d: function (d) {
          var models = getProjectModels(project);
          var idx = models.indexOf(d);
          modalState.modelIndex = idx >= 0 ? idx : 0;
          modalState.mode = '3d';
          renderModalStage();
        }
      });
      if (dlBox) {
        dlWrap.appendChild(dlBox);
        dlWrap.hidden = false;
      } else {
        dlWrap.hidden = true;
      }
    } else {
      dlWrap.hidden = true;
    }

    var multi = currentProjects.length > 1;
    dialog.querySelector('#art-modal-prev').disabled = !multi;
    dialog.querySelector('#art-modal-next').disabled = !multi;

    if (!dialog.open) dialog.showModal();
    renderModalStage();
  }

  function renderProject(project, index) {
    var num = (index < 9 ? '0' : '') + (index + 1);
    var title = String(project.title);
    var item = el('li', 'project reveal');
    var card = el('button', 'project__card');
    card.type = 'button';
    card.setAttribute('aria-label',
      'View ' + title + (project.category ? ' — ' + project.category : ''));
    card.addEventListener('click', function () {
      openArtModal(index);
    });

    // the image, or a styled cover when there's none (or it fails to load)
    function still() {
      if (!project.image) return cover(project, index, num);
      var img = el('img', 'project__media project__img');
      img.src = project.image;
      img.alt = project.alt || 'Screenshot of ' + title;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () {
        card.replaceChild(cover(project, index, num), img);
      });
      return img;
    }

    var clip = project.video ? projectVideo(project, title) : null;
    if (clip) {
      clip.video.addEventListener('error', function () {
        console.warn('Video not found or not playable (check the name and capitals; MP4 works best): ' + project.video);
        if (videoWatcher) videoWatcher.unobserve(clip.video);
        card.replaceChild(still(), clip.video);
        clip.toggle.remove();
      });
      card.appendChild(clip.video);
    } else {
      card.appendChild(still());
    }

    var hasModels = getProjectModels(project).length > 0;
    var peek = el('span', 'project__peek');
    peek.setAttribute('aria-hidden', 'true');
    peek.appendChild(icon('', EXPAND_PATH));
    peek.appendChild(el('span', '', hasModels ? 'View \u00b7 3D' : (clip ? 'Watch' : 'View full')));
    card.appendChild(peek);

    var meta = el('div', 'project__meta');
    var id = el('div', 'project__id');
    var cat = [project.category, project.year].filter(Boolean).join(' · ');
    meta.appendChild(el('span', 'project__num', num));
    var titleBtn = el('button', 'project__name-btn');
    titleBtn.type = 'button';
    titleBtn.appendChild(el('h3', 'project__name', title));
    titleBtn.addEventListener('click', function () {
      openArtModal(index);
    });
    id.appendChild(titleBtn);
    if (cat) id.appendChild(el('p', 'project__cat', cat));
    meta.appendChild(id);
    if (project.link) {
      var extLink = el('a', 'project__ext');
      extLink.href = project.link;
      if (/^https?:\/\//i.test(project.link)) {
        extLink.target = '_blank';
        extLink.rel = 'noopener noreferrer';
      }
      extLink.setAttribute('aria-label', 'Open ' + title + ' link');
      extLink.appendChild(icon('project__arrow', ARROW_PATH));
      meta.appendChild(extLink);
    }

    item.appendChild(card);
    if (clip) item.appendChild(clip.toggle);
    item.appendChild(meta);

    if (project.description) {
      item.appendChild(el('p', 'project__desc', project.description));
    }
    if (Array.isArray(project.tags) && project.tags.length) {
      var tags = el('ul', 'project__tags');
      project.tags.forEach(function (tag) { tags.appendChild(el('li', '', tag)); });
      item.appendChild(tags);
    }
    if (Array.isArray(project.downloads)) {
      var downloads = downloadList(project.downloads, {
        onPreview3d: function (d) {
          var models = getProjectModels(project);
          var mIdx = models.indexOf(d);
          openArtModal(index, { mode: '3d', modelIndex: mIdx >= 0 ? mIdx : 0 });
        }
      });
      if (downloads) item.appendChild(downloads);
    }
    return item;
  }

  var thisYear = new Date().getFullYear();
  var projectGrid = document.getElementById('project-grid');
  var emptyState = document.getElementById('projects-empty');
  var projectCount = document.getElementById('project-count');
  var firstRender = true;

  /* ---------- hero stats (worked out live from js/projects.js) ---------- */
  function updateStats(projects) {
    var profile = window.PROFILE || {};
    var projectYears = projects
      .map(function (p) { return parseInt(p.year, 10); })
      .filter(function (y) { return y > 1900 && y <= thisYear; });
    var startYear = parseInt(profile.startedYear, 10) ||
      (projectYears.length ? Math.min.apply(null, projectYears) : thisYear);

    var clientNames = {};
    projects.forEach(function (p) {
      if (p.client) clientNames[String(p.client).trim().toLowerCase()] = true;
    });

    var statValues = {
      years: Math.max(0, thisYear - startYear),
      projects: projects.length,
      clients: Object.keys(clientNames).length
    };

    // a stat with nothing to show yet stays hidden instead of reading "0"
    document.querySelectorAll('[data-stat]').forEach(function (el) {
      var value = statValues[el.dataset.stat] || 0;
      el.dataset.count = value;
      el.textContent = value + (el.dataset.suffix || '');
      el.closest('.stat').hidden = value === 0;
    });
    var statList = document.querySelector('.stats');
    if (statList) statList.hidden = !statList.querySelector('.stat:not([hidden])');
  }

  // draws the project cards; the editor calls this again after each save
  function renderProjects(list) {
    var projects = (Array.isArray(list) ? list : [])
      .filter(function (p) { return p && p.title; });
    currentProjects = projects;

    if (videoWatcher) {
      projectGrid.querySelectorAll('video').forEach(function (v) { videoWatcher.unobserve(v); });
    }
    projectGrid.textContent = '';
    projects.forEach(function (p, i) {
      var item = renderProject(p, i);
      if (!firstRender) item.classList.add('is-visible');
      projectGrid.appendChild(item);
    });
    projectGrid.hidden = !projects.length;
    emptyState.hidden = projects.length > 0;
    projectCount.hidden = !projects.length;
    projectCount.textContent = (projects.length < 10 ? '0' : '') + projects.length +
      (projects.length === 1 ? ' Project' : ' Projects');

    updateStats(projects);
    firstRender = false;
    document.dispatchEvent(new CustomEvent('projects:rendered'));
  }

  window.PORTFOLIO = { render: renderProjects };
  renderProjects(window.PROJECTS);

  /* ---------- footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = thisYear;

  /* ---------- scroll reveal ---------- */
  var revealables = document.querySelectorAll('.reveal');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealables.forEach(function (el) { revealer.observe(el); });
  }

  /* ---------- stat count-up ---------- */
  var stats = document.querySelectorAll('.stat__num');

  function countUp(el) {
    var target = parseInt(el.dataset.count, 10);
    var suffix = el.dataset.suffix || '';
    var duration = 1100;
    var start = null;

    function step(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      // ease-out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (!reducedMotion && 'IntersectionObserver' in window) {
    var counter = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        counter.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    stats.forEach(function (el) { counter.observe(el); });
  }

  /* ---------- hero backdrop parallax ---------- */
  var backdrop = document.querySelector('.hero__backdrop');
  var hero = document.querySelector('.hero');

  if (backdrop && hero && !reducedMotion && window.matchMedia('(min-width: 621px)').matches) {
    var ticking = false;

    function parallax() {
      var offset = window.scrollY;
      if (offset <= hero.offsetHeight) {
        backdrop.style.transform = 'translateX(-50%) translateY(' + (offset * 0.18) + 'px)';
      }
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(parallax);
    }, { passive: true });
  }

  /* ---------- project editor ----------
     Loads only when the site is opened from your own computer (the
     index.html file, or a local preview server). Visitors to the live
     site never download it or see its buttons. */
  if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    var editor = document.createElement('script');
    editor.src = 'js/editor.js';
    document.body.appendChild(editor);
  }
})();
