/* Project editor — loaded by js/main.js only when the site is opened from your
   own computer. Adds "+ Add project" and Edit / Delete / Move buttons to the
   projects section and saves straight into your portfolio folder:
   js/projects.js, images in assets/projects/, videos in assets/videos/,
   downloads in assets/downloads/. */
(function () {
  'use strict';

  var TYPES = window.FILE_TYPES;
  var PORTFOLIO = window.PORTFOLIO;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var LEFT_PATH = 'M19 12H5m0 0 6-6m-6 6 6 6';
  var RIGHT_PATH = 'M5 12h14m0 0-6-6m6 6-6 6';
  var X_PATH = 'M6 6l12 12M18 6 6 18';
  var SUPPORTED = 'showDirectoryPicker' in window;

  // fields the form owns; anything else in a project is kept as it is
  var FORM_KEYS = ['title', 'category', 'year', 'client', 'description', 'tags', 'link', 'image', 'alt', 'video', 'downloads'];
  var WEB_VIDEO = ['mp4', 'webm'];
  var BIG_VIDEO = 10 * 1024 * 1024;
  var MODEL_TYPES = ['fbx', 'obj', 'glb', 'gltf'];
  var ARCHIVES = ['zip', 'rar', '7z'];
  var SOURCE_2D = ['psd', 'psb', 'kra', 'clip', 'ai', 'xcf', 'procreate', 'afphoto', 'afdesign'];
  var SOURCE_3D = ['max', 'ma', 'mb', 'c4d', 'ztl', 'zpr', 'skp', '3dm', 'spp', 'hip'];

  var ZIP_OPTIONS = [
    ['', 'What\u2019s inside?'], ['png', 'PNG images'], ['jpg', 'JPG images'],
    ['fbx', 'FBX models'], ['glb', 'GLB models'], ['obj', 'OBJ models'],
    ['blend', 'Blender files'], ['zip', 'Something else']
  ];
  var LINK_OPTIONS = [
    ['', 'File type?'], ['fbx', 'FBX model'], ['glb', 'GLB model'], ['obj', 'OBJ model'],
    ['png', 'PNG image'], ['jpg', 'JPG image'], ['blend', 'Blender file'], ['zip', 'ZIP file']
  ];

  var MARKUP = `
<dialog class="ed-dialog" id="ed-dialog" aria-labelledby="ed-heading">
  <div class="ed-dialog__head">
    <h2 class="ed-dialog__title" id="ed-heading">New project</h2>
    <button type="button" class="ed-icon-btn" id="ed-close" aria-label="Close"></button>
  </div>

  <div class="ed-view" id="ed-view-unsupported" hidden>
    <p class="ed-copy">
      To add projects, open this page in <strong>Microsoft Edge</strong> or <strong>Google Chrome</strong>
      on your computer. Right-click <code>index.html</code>, choose <strong>Open with</strong>, and pick one of them.
    </p>
  </div>

  <div class="ed-view" id="ed-view-connect" hidden>
    <p class="ed-copy">Your projects are saved inside your portfolio folder. Connect it once and the page remembers it.</p>
    <ol class="ed-steps">
      <li>Click <strong>Choose portfolio folder</strong> and pick the folder that has <code>index.html</code> in it.</li>
      <li>When the browser asks, click <strong>Edit files</strong>.</li>
    </ol>
    <button class="btn btn--primary" type="button" id="ed-choose">Choose portfolio folder</button>
    <p class="ed-error" id="ed-connect-error" role="alert" hidden></p>
  </div>

  <form class="ed-view ed-form" id="ed-form" novalidate hidden>
    <div class="ed-form__body">
      <div class="ed-field">
        <label class="ed-label" for="ed-title">Title <span class="ed-req">Required</span></label>
        <input class="ed-input" id="ed-title" autocomplete="off">
      </div>

      <div class="ed-row">
        <div class="ed-field">
          <label class="ed-label" for="ed-category">Category</label>
          <input class="ed-input" id="ed-category" list="ed-categories" placeholder="e.g. 3D Game Asset" autocomplete="off">
          <datalist id="ed-categories">
            <option value="3D Model"></option>
            <option value="3D Game Asset"></option>
            <option value="3D Character"></option>
            <option value="3D Render"></option>
            <option value="Product Visualization"></option>
            <option value="3D Animation"></option>
            <option value="2D Sprite"></option>
            <option value="2D Illustration"></option>
            <option value="Graphic Design"></option>
            <option value="Web Design"></option>
          </datalist>
        </div>
        <div class="ed-field">
          <label class="ed-label" for="ed-year">Year</label>
          <input class="ed-input" id="ed-year" inputmode="numeric" maxlength="4" autocomplete="off">
        </div>
      </div>

      <div class="ed-field">
        <label class="ed-label" for="ed-description">Description</label>
        <textarea class="ed-input" id="ed-description" rows="3" placeholder="One or two sentences about the work"></textarea>
      </div>

      <div class="ed-field">
        <label class="ed-label" for="ed-tags">Tools &amp; skills</label>
        <input class="ed-input" id="ed-tags" placeholder="Blender, Texturing, Photoshop" autocomplete="off">
        <p class="ed-hint">Separate them with commas.</p>
      </div>

      <fieldset class="ed-group">
        <legend class="ed-label">Cover image</legend>
        <div class="ed-cover">
          <div class="ed-cover__preview" id="ed-cover-preview"></div>
          <div class="ed-cover__controls">
            <label class="btn btn--ghost btn--sm ed-file-btn">
              Choose image
              <input type="file" id="ed-image" accept="image/*" class="sr-only">
            </label>
            <button type="button" class="ed-text-btn" id="ed-remove-image" hidden>Remove</button>
            <p class="ed-hint">A 16:10 screenshot or render works best. Without one, a styled cover is made from the title.</p>
          </div>
        </div>
        <div class="ed-field">
          <label class="ed-label" for="ed-alt">Describe the image</label>
          <input class="ed-input" id="ed-alt" placeholder="e.g. Low-poly robot standing in a scrapyard" autocomplete="off">
        </div>
      </fieldset>

      <fieldset class="ed-group">
        <legend class="ed-label">Video (optional)</legend>
        <div class="ed-cover">
          <div class="ed-cover__preview" id="ed-video-preview"></div>
          <div class="ed-cover__controls">
            <label class="btn btn--ghost btn--sm ed-file-btn">
              Choose video
              <input type="file" id="ed-video" accept="video/*" class="sr-only">
            </label>
            <button type="button" class="ed-text-btn" id="ed-remove-video" hidden>Remove</button>
            <p class="ed-hint">
              A short silent loop, like a turntable or product animation: 5&ndash;15 seconds, MP4, under 10&nbsp;MB.
              It plays on the card while the card is on screen, and the cover image shows until it starts.
            </p>
          </div>
        </div>
        <ul class="ed-tips" id="ed-video-tips"></ul>
      </fieldset>

      <fieldset class="ed-group">
        <legend class="ed-label">Downloads</legend>
        <p class="ed-hint">
          Files people can download. For 3D, add both an <code>.fbx</code> and a <code>.glb</code>.
          For 2D, add a <code>.png</code> with a transparent background.
        </p>
        <ul class="ed-drows" id="ed-drows"></ul>
        <div class="ed-drows__add">
          <label class="btn btn--ghost btn--sm ed-file-btn">
            + Add files
            <input type="file" id="ed-downloads" multiple class="sr-only">
          </label>
          <button type="button" class="btn btn--ghost btn--sm" id="ed-add-link">+ Add a link</button>
        </div>
        <p class="dl-engines" id="ed-engines" hidden></p>
        <ul class="ed-tips" id="ed-tips"></ul>
      </fieldset>

      <details class="ed-more">
        <summary class="ed-label">More details (optional)</summary>
        <div class="ed-more__body">
          <div class="ed-field">
            <label class="ed-label" for="ed-client">Client</label>
            <input class="ed-input" id="ed-client" autocomplete="off">
            <p class="ed-hint">Who it was for. Each client counts toward &ldquo;Satisfied Clients&rdquo;. Leave empty for personal projects.</p>
          </div>
          <div class="ed-field">
            <label class="ed-label" for="ed-link">Link</label>
            <input class="ed-input" id="ed-link" type="url" placeholder="https://" autocomplete="off">
            <p class="ed-hint">Makes the card clickable. A live site, or your ArtStation, Sketchfab or itch.io page.</p>
          </div>
        </div>
      </details>

      <p class="ed-error" id="ed-form-error" role="alert" hidden></p>
    </div>

    <div class="ed-form__foot">
      <button class="btn btn--ghost" type="button" id="ed-cancel">Cancel</button>
      <button class="btn btn--primary" type="submit" id="ed-save">Add project</button>
    </div>
  </form>
</dialog>
<div class="ed-toast" id="ed-toast" role="status" aria-live="polite"></div>
<p class="ed-badge" id="ed-badge">Edit mode &middot; only you see the edit buttons</p>`;

  var folder = null;      // the portfolio folder, once connected
  var sourceText = '';    // js/projects.js as last read or written
  var projects = Array.isArray(window.PROJECTS) ? window.PROJECTS.filter(Boolean) : [];

  var editIndex = -1;     // position in `projects` being edited; -1 while adding
  var image = null;       // { file } when newly picked, { path } when already saved
  var video = null;       // same, for the project's video
  var rows = [];          // downloads in the form
  var previewUrl = null;
  var videoUrl = null;
  var afterConnect = null;
  var dirty = false;
  var busy = false;

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function icon(d) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    var path = document.createElementNS(SVG_NS, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }

  function isExternal(path) { return /^https?:\/\//i.test(path); }

  // the projects that appear on the page, in order (main.js skips any without a title)
  function shown() { return projects.filter(function (p) { return p && p.title; }); }

  function slugify(text) {
    return String(text).toLowerCase()
      .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
      .slice(0, 60);
  }

  // "Bahay Kubo.FBX" -> "bahay-kubo.fbx"
  function safeName(name, fallback) {
    var ext = TYPES.extension(name);
    var base = ext ? name.slice(0, -(ext.length + 1)) : name;
    return (slugify(base) || fallback) + (ext ? '.' + ext : '');
  }

  // "www.site.com" -> "https://www.site.com"; paths and full links stay as they are
  function normalizeLink(value) {
    var v = value.trim();
    if (!v || /^[a-z][a-z0-9+.-]*:/i.test(v) || /^[#\/.]/.test(v) || /^assets\//i.test(v)) return v;
    return /^[^\s\/]+\.[a-z]{2,}(\/|$)/i.test(v) ? 'https://' + v : v;
  }

  /* ---------- reading and writing js/projects.js ---------- */

  function parseSource(text) {
    var scope = {};
    new Function('window', text)(scope);
    return Array.isArray(scope.PROJECTS) ? scope.PROJECTS.filter(Boolean) : [];
  }

  function quote(text) {
    return '\'' + String(text)
      .replace(/\\/g, '\\\\').replace(/'/g, '\\\'')
      .replace(/\r\n?|\n/g, '\\n')
      .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + '\'';
  }

  function key(name) { return /^[A-Za-z_$][\w$]*$/.test(name) ? name : quote(name); }

  function literal(value) {
    if (typeof value === 'string') return quote(value);
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (Array.isArray(value)) return '[' + value.map(literal).join(', ') + ']';
    if (value && typeof value === 'object') {
      var parts = Object.keys(value)
        .filter(function (k) { return value[k] !== undefined; })
        .map(function (k) { return key(k) + ': ' + literal(value[k]); });
      return parts.length ? '{ ' + parts.join(', ') + ' }' : '{}';
    }
    return 'null';
  }

  function projectSource(project) {
    var lines = Object.keys(project)
      .filter(function (k) { return project[k] !== undefined; })
      .map(function (k) {
        var value = project[k];
        if (k === 'downloads' && Array.isArray(value) && value.length) {
          return '    downloads: [\n' +
            value.map(function (d) { return '      ' + literal(d); }).join(',\n') +
            '\n    ]';
        }
        return '    ' + key(k) + ': ' + literal(value);
      });
    return '  {\n' + lines.join(',\n') + '\n  }';
  }

  // keeps everything above the project list (your notes and settings) untouched
  function buildSource(text, list) {
    var start = /^window\.PROJECTS\s*=\s*\[/m.exec(text);
    var head = start ? text.slice(0, start.index) : text.replace(/\s*$/, '\n\n');
    var body = list.length ? '\n' + list.map(projectSource).join(',\n\n') + '\n' : '\n\n';
    return head + 'window.PROJECTS = [' + body + '];\n';
  }

  async function projectsFile(dir) {
    var js = await dir.getDirectoryHandle('js');
    return js.getFileHandle('projects.js');
  }

  async function readSource(dir) {
    return (await (await projectsFile(dir)).getFile()).text();
  }

  function loadSource(text) {
    var list;
    try {
      list = parseSource(text);
    } catch (err) {
      throw new Error('Your js/projects.js has a mistake in it (' + err.message + '), so the editor ' +
        'can\u2019t read your projects. This is usually a missing comma, quote or bracket. ' +
        'Fix it, then try again.');
    }
    sourceText = text;
    projects = list;
  }

  // reloads the list if js/projects.js was changed in another program
  async function ensureFresh() {
    var current = await readSource(folder);
    if (current === sourceText) return true;
    var editing = editIndex >= 0 ? projects[editIndex] : null;
    loadSource(current);
    if (editing) {
      editIndex = projects.findIndex(function (p) { return p.title === editing.title; });
      setFormLabels();
    }
    PORTFOLIO.render(projects);
    return false;
  }

  async function writeProjects(list) {
    var text = buildSource(sourceText, list);
    var writable = await (await projectsFile(folder)).createWritable();
    await writable.write(text);
    await writable.close();
    sourceText = text;
    projects = list;
    PORTFOLIO.render(projects);
  }

  /* ---------- files in the portfolio folder ---------- */

  async function fileAt(path) {
    var parts = path.split('/').filter(function (p) { return p && p !== '.'; });
    var dir = folder;
    for (var i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i]);
    return (await dir.getFileHandle(parts[parts.length - 1])).getFile();
  }

  async function exists(dir, name) {
    try {
      await dir.getFileHandle(name);
      return true;
    } catch (err) {
      if (err.name === 'NotFoundError') return false;
      if (err.name === 'TypeMismatchError') return true;
      throw err;
    }
  }

  // copies a picked file into the folder without replacing anything already there
  async function copyInto(dirs, name, file) {
    var dir = folder;
    for (var i = 0; i < dirs.length; i++) dir = await dir.getDirectoryHandle(dirs[i], { create: true });
    var ext = TYPES.extension(name);
    var base = ext ? name.slice(0, -(ext.length + 1)) : name;
    var finalName = name;
    for (var n = 2; await exists(dir, finalName); n++) {
      finalName = base + '-' + n + (ext ? '.' + ext : '');
    }
    var writable = await (await dir.getFileHandle(finalName, { create: true })).createWritable();
    await writable.write(file);
    await writable.close();
    return dirs.join('/') + '/' + finalName;
  }

  /* ---------- remembering the folder between visits ---------- */

  function store(mode, action) {
    return new Promise(function (resolve, reject) {
      var open = indexedDB.open('portfolio-editor', 1);
      open.onupgradeneeded = function () { open.result.createObjectStore('kv'); };
      open.onerror = function () { reject(open.error); };
      open.onsuccess = function () {
        var tx = open.result.transaction('kv', mode);
        var request = action(tx.objectStore('kv'));
        tx.oncomplete = function () { resolve(request.result); };
        tx.onerror = function () { reject(tx.error); };
      };
    });
  }

  function rememberFolder(handle) {
    return store('readwrite', function (s) { return s.put(handle, 'folder'); }).catch(function () {});
  }

  function savedFolder() {
    return store('readonly', function (s) { return s.get('folder'); }).catch(function () { return null; });
  }

  /* ---------- connecting the folder ---------- */

  async function connect(handle, ask) {
    if (handle.queryPermission) {
      var state = await handle.queryPermission({ mode: 'readwrite' });
      if (state !== 'granted' && ask) state = await handle.requestPermission({ mode: 'readwrite' });
      if (state !== 'granted') {
        throw new Error('The page needs permission to save in your portfolio folder. Try again and click Edit files.');
      }
    }

    var text;
    try {
      text = await readSource(handle);
    } catch (err) {
      if (err.name !== 'NotFoundError' && err.name !== 'TypeMismatchError') throw err;
      throw new Error('\u201c' + handle.name + '\u201d doesn\u2019t have js/projects.js in it. ' +
        'Choose the folder that has index.html inside.');
    }

    await rememberFolder(handle);
    loadSource(text);
    folder = handle;
    $('ed-badge').textContent = 'Edit mode \u00b7 saving to \u201c' + handle.name + '\u201d \u00b7 only you see the edit buttons';
    PORTFOLIO.render(projects);
  }

  // runs `action` once the portfolio folder is connected, asking for it if needed
  async function withFolder(action) {
    if (busy) return;
    if (folder) return action();
    if (!SUPPORTED) return openDialog('unsupported');

    connectError('');
    var saved = await savedFolder();
    if (saved) {
      try {
        await connect(saved, true);
        return action();
      } catch (err) {
        connectError(err.message);
      }
    }
    afterConnect = action;
    openDialog('connect');
  }

  async function chooseFolder() {
    var handle;
    try {
      handle = await window.showDirectoryPicker({ id: 'portfolio', mode: 'readwrite' });
    } catch (err) {
      if (err.name !== 'AbortError') connectError(err.message);
      return;
    }
    try {
      await connect(handle, true);
    } catch (err) {
      connectError(err.message);
      return;
    }
    var next = afterConnect;
    afterConnect = null;
    if (next) next();
    else $('ed-dialog').close();
  }

  function connectError(message) {
    $('ed-connect-error').textContent = message || '';
    $('ed-connect-error').hidden = !message;
  }

  /* ---------- dialog ---------- */

  function showView(view) {
    ['unsupported', 'connect', 'form'].forEach(function (name) {
      var node = name === 'form' ? $('ed-form') : $('ed-view-' + name);
      node.hidden = name !== view;
    });
    $('ed-heading').textContent = view === 'unsupported' ? 'Open in Edge or Chrome'
      : view === 'connect' ? 'Connect your portfolio folder'
      : editIndex >= 0 ? 'Edit project' : 'New project';
  }

  function openDialog(view) {
    showView(view);
    if (!$('ed-dialog').open) $('ed-dialog').showModal();
  }

  function confirmDiscard() {
    return !dirty || window.confirm('You have unsaved changes. Throw them away?');
  }

  function closeDialog() {
    if (busy || !confirmDiscard()) return;
    dirty = false;
    afterConnect = null;
    $('ed-dialog').close();
  }

  /* ---------- buttons on the page ---------- */

  function addButton(text, extra) {
    var button = el('button', 'btn btn--primary ed-add' + (extra ? ' ' + extra : ''), text);
    button.type = 'button';
    button.addEventListener('click', startAdd);
    return button;
  }

  function tool(content, label, disabled, onClick, extra) {
    var button = el('button', 'ed-tool' + (extra ? ' ' + extra : ''));
    button.type = 'button';
    button.disabled = disabled;
    if (typeof content === 'string') button.textContent = content;
    else button.appendChild(content);
    if (label) button.setAttribute('aria-label', label);
    button.addEventListener('click', onClick);
    return button;
  }

  // puts Edit / Delete / Move buttons on every project card
  function decorate() {
    var list = shown();
    document.querySelectorAll('#project-grid > .project').forEach(function (item, i) {
      var title = list[i] ? String(list[i].title) : 'project';
      var tools = el('div', 'ed-tools');
      tools.appendChild(tool(icon(LEFT_PATH), 'Move ' + title + ' earlier', i === 0,
        function () { moveProject(i, -1); }, 'ed-tool--icon'));
      tools.appendChild(tool(icon(RIGHT_PATH), 'Move ' + title + ' later', i === list.length - 1,
        function () { moveProject(i, 1); }, 'ed-tool--icon'));
      tools.appendChild(tool('Edit', 'Edit ' + title, false, function () { startEdit(i); }));
      tools.appendChild(tool('Delete', 'Delete ' + title, false, function () { deleteProject(i); }, 'ed-tool--danger'));
      item.appendChild(tools);
    });
  }

  /* ---------- project actions ---------- */

  function startAdd() {
    withFolder(function () {
      fillForm(-1);
      openDialog('form');
      $('ed-title').focus();
    });
  }

  function startEdit(i) {
    withFolder(function () {
      var target = shown()[i];
      if (!target) return;
      fillForm(projects.indexOf(target));
      openDialog('form');
      $('ed-title').focus();
    });
  }

  function deleteProject(i) {
    withFolder(function () {
      var target = shown()[i];
      if (!target) return;
      if (!window.confirm('Delete \u201c' + target.title + '\u201d from your portfolio?\n\n' +
        'Its image and download files stay in the assets folder.')) return;

      return run(async function () {
        if (!(await ensureFresh())) {
          toast('js/projects.js was changed in another program, so the list was reloaded. Try again.', true);
          return;
        }
        await writeProjects(projects.filter(function (p) { return p !== target; }));
        toast('Deleted \u201c' + target.title + '\u201d.');
      });
    });
  }

  function moveProject(i, step) {
    withFolder(function () {
      return run(async function () {
        if (!(await ensureFresh())) {
          toast('js/projects.js was changed in another program, so the list was reloaded. Try again.', true);
          return;
        }
        var list = shown();
        var a = projects.indexOf(list[i]);
        var b = projects.indexOf(list[i + step]);
        if (a < 0 || b < 0) return;
        var next = projects.slice();
        next[a] = projects[b];
        next[b] = projects[a];
        await writeProjects(next);
      });
    });
  }

  /* ---------- project form ---------- */

  function setFormLabels() {
    $('ed-heading').textContent = editIndex >= 0 ? 'Edit project' : 'New project';
    $('ed-save').textContent = editIndex >= 0 ? 'Save changes' : 'Add project';
  }

  function fillForm(at) {
    var project = at >= 0 ? projects[at] : null;
    editIndex = project ? at : -1;
    setFormLabels();

    $('ed-title').value = project ? project.title || '' : '';
    $('ed-category').value = project ? project.category || '' : '';
    $('ed-year').value = project ? project.year || '' : String(new Date().getFullYear());
    $('ed-client').value = project ? project.client || '' : '';
    $('ed-description').value = project ? project.description || '' : '';
    $('ed-tags').value = project && Array.isArray(project.tags) ? project.tags.join(', ') : '';
    $('ed-link').value = project ? project.link || '' : '';
    $('ed-alt').value = project ? project.alt || '' : '';
    $('ed-form').querySelector('.ed-more').open = !!(project && (project.client || project.link));

    image = project && project.image ? { path: String(project.image) } : null;
    video = project && project.video ? { path: String(project.video) } : null;
    rows =(project && Array.isArray(project.downloads) ? project.downloads : [])
      .filter(function (d) { return d && d.file; })
      .map(function (d) {
        return {
          path: String(d.file),
          file: null,
          link: isExternal(String(d.file)),
          label: d.label ? String(d.label) : '',
          format: d.format ? String(d.format).toLowerCase() : '',
          original: d
        };
      });

    formError('');
    renderImage();
    renderVideo();
    renderRows();
    dirty = false;
  }

  function formError(message) {
    $('ed-form-error').textContent = message || '';
    $('ed-form-error').hidden = !message;
  }

  async function renderImage() {
    var box = $('ed-cover-preview');
    box.textContent = '';
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
    $('ed-remove-image').hidden = !image;
    renderVideoTips();
    if (!image) {
      box.appendChild(el('span', '', 'No image yet'));
      return;
    }

    var picked = image;
    var img = el('img');
    img.alt = '';
    if (image.file) {
      previewUrl = URL.createObjectURL(image.file);
      img.src = previewUrl;
    } else if (isExternal(image.path)) {
      img.src = image.path;
    } else {
      try {
        var file = await fileAt(image.path);
        if (picked !== image) return;
        previewUrl = URL.createObjectURL(file);
        img.src = previewUrl;
      } catch (err) {
        if (picked === image) box.appendChild(el('span', 'ed-missing', image.path + ' isn\u2019t in your folder'));
        return;
      }
    }
    box.appendChild(img);
  }

  async function renderVideo() {
    var box = $('ed-video-preview');
    box.textContent = '';
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      videoUrl = null;
    }
    $('ed-remove-video').hidden = !video;
    renderVideoTips();
    if (!video) {
      box.appendChild(el('span', '', 'No video'));
      return;
    }

    var picked = video;
    var clip = el('video');
    clip.muted = true;
    clip.loop = true;
    clip.autoplay = true;
    clip.setAttribute('playsinline', '');
    if (video.file) {
      videoUrl = URL.createObjectURL(video.file);
      clip.src = videoUrl;
    } else if (isExternal(video.path)) {
      clip.src = video.path;
    } else {
      try {
        var file = await fileAt(video.path);
        if (picked !== video) return;
        videoUrl = URL.createObjectURL(file);
        clip.src = videoUrl;
      } catch (err) {
        if (picked === video) box.appendChild(el('span', 'ed-missing', video.path + ' isn\u2019t in your folder'));
        return;
      }
    }
    box.appendChild(clip);
  }

  // what to fix so the video plays everywhere and loads quickly
  function renderVideoTips() {
    var tips = [];
    if (video) {
      var ext = TYPES.extension(video.file ? video.file.name : video.path);
      if (ext && WEB_VIDEO.indexOf(ext) === -1) {
        tips.push('Not every browser can play .' + ext + ' videos. Export it as an MP4 (H.264 video) so everyone can see it.');
      }
      if (video.file && video.file.size > BIG_VIDEO) {
        tips.push('This video is ' + TYPES.formatBytes(video.file.size) + ', so it will load slowly on phones. ' +
          'Use a shorter clip, or export it smaller (about 1280 pixels wide is plenty for a card).');
      }
      if (!image) {
        tips.push('Add a cover image too. It shows while the video loads, and wherever the video can\u2019t play on its own.');
      }
    }
    var list = $('ed-video-tips');
    list.textContent = '';
    tips.forEach(function (tip) { list.appendChild(el('li', '', tip)); });
  }

  function rowType(row) {
    var ext = TYPES.extension(row.file ? row.file.name : row.path);
    return { ext: ext, format: row.format || ext };
  }

  function needsFormat(row) {
    var ext = rowType(row).ext;
    return ARCHIVES.indexOf(ext) !== -1 || (row.link && !TYPES.opensIn[ext]);
  }

  function formatSelect(row, name) {
    var select = el('select', 'ed-input ed-drow__format');
    select.setAttribute('aria-label', row.link ? 'File type of ' + name : 'What\u2019s inside ' + name);
    (row.link ? LINK_OPTIONS : ZIP_OPTIONS).forEach(function (option) {
      var node = el('option', '', option[1]);
      node.value = option[0];
      select.appendChild(node);
    });
    select.value = row.format;
    if (select.value !== row.format) select.value = '';
    select.addEventListener('change', function () {
      row.format = select.value;
      dirty = true;
      renderAdvice();
    });
    return select;
  }

  function renderRows() {
    var list = $('ed-drows');
    list.textContent = '';

    rows.forEach(function (row, i) {
      var type = rowType(row);
      var name = row.file ? row.file.name : row.path.split('/').pop() || 'link';
      var item = el('li', 'ed-drow');

      if (needsFormat(row)) {
        item.appendChild(formatSelect(row, name));
      } else {
        var chip = type.format.toUpperCase() +
          (type.ext && type.ext !== type.format ? ' \u00b7 ' + type.ext.toUpperCase() : '');
        item.appendChild(el('span', 'dl__format', chip || 'File'));
      }

      var main = el('div', 'ed-drow__main');
      if (row.link) {
        var url = el('input', 'ed-input ed-drow__url');
        url.type = 'url';
        url.placeholder = 'https://drive.google.com/...';
        url.value = row.path;
        url.setAttribute('aria-label', 'Link to the file');
        url.addEventListener('input', function () { row.path = url.value; dirty = true; });
        url.addEventListener('change', function () {
          renderRows();
          $('ed-drows').children[i].querySelector('.ed-drow__label').focus();
        });
        main.appendChild(url);
      } else {
        var line = el('p', 'ed-drow__name', name);
        var size = el('span', 'ed-drow__size');
        line.appendChild(size);
        main.appendChild(line);
        if (row.file) {
          size.textContent = TYPES.formatBytes(row.file.size);
        } else {
          fileAt(row.path).then(function (file) {
            size.textContent = TYPES.formatBytes(file.size);
          }, function () {
            size.textContent = 'not found in your folder';
            size.classList.add('ed-missing');
          });
        }
      }

      var label = el('input', 'ed-input ed-drow__label');
      label.placeholder = 'Label, e.g. 3D model';
      label.value = row.label;
      label.setAttribute('aria-label', 'Label for ' + name);
      label.addEventListener('input', function () { row.label = label.value; dirty = true; });
      main.appendChild(label);
      item.appendChild(main);

      var remove = el('button', 'ed-icon-btn');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove ' + name);
      remove.appendChild(icon(X_PATH));
      remove.addEventListener('click', function () {
        rows.splice(i, 1);
        dirty = true;
        renderRows();
      });
      item.appendChild(remove);

      list.appendChild(item);
    });

    renderAdvice();
  }

  // which engines open this project's files, and what to add so more of them do
  function renderAdvice() {
    var formats = rows.map(function (row) { return rowType(row).format; });
    var has = function (f) { return formats.indexOf(f) !== -1; };
    var hasModel = MODEL_TYPES.some(has);
    var engines = {};
    var tips = [];

    formats.forEach(function (f) {
      (TYPES.opensIn[f] || []).forEach(function (name) { engines[name] = true; });
    });

    if (has('blend') && !hasModel) {
      tips.push('.blend files only open in Blender. In Blender, use File \u203a Export \u203a FBX and add the .fbx here so it opens in Unity, Unreal and Godot too.');
    }
    if ((has('glb') || has('gltf')) && !has('fbx') && !has('obj')) {
      tips.push('Unity can\u2019t open .glb without a plugin. Add an .fbx export too so Unity users can open it.');
    }
    if (has('fbx') && !has('glb') && !has('gltf')) {
      tips.push('Good to go: .fbx opens in Unity, Unreal, Godot and Blender. Adding a .glb export as well gives people a second option.');
    }
    rows.forEach(function (row) {
      var ext = rowType(row).ext;
      if (ARCHIVES.indexOf(ext) !== -1 && !row.format) {
        tips.push('Choose what\u2019s inside ' + (row.file ? row.file.name : 'the .' + ext) + ' so the card can say which engines open it.');
      }
    });
    formats.filter(function (f, i) { return formats.indexOf(f) === i; }).forEach(function (f) {
      if (SOURCE_2D.indexOf(f) !== -1) {
        tips.push('Most game engines can\u2019t open .' + f + ' files. Export a PNG and add it too.');
      } else if (SOURCE_3D.indexOf(f) !== -1) {
        tips.push('Most game engines can\u2019t open .' + f + ' files. Export an .fbx and add it too.');
      }
    });

    var names = TYPES.engines.filter(function (name) { return engines[name]; });
    var line = $('ed-engines');
    line.textContent = '';
    line.hidden = !names.length;
    if (names.length) {
      line.appendChild(document.createTextNode('Opens in '));
      line.appendChild(el('span', '', names.join(' \u00b7 ')));
    }

    var list = $('ed-tips');
    list.textContent = '';
    tips.forEach(function (tip) {
      list.appendChild(el('li', tip.indexOf('Good to go') === 0 ? 'is-ok' : '', tip));
    });
  }

  function guessLabel(ext) {
    if (MODEL_TYPES.indexOf(ext) !== -1) return '3D model';
    if (ext === 'blend') return 'Blender file';
    return '';
  }

  async function saveProject(event) {
    event.preventDefault();
    formError('');

    var title = $('ed-title').value.trim();
    if (!title) {
      formError('Give your project a title.');
      $('ed-title').focus();
      return;
    }

    var linkRows = rows.filter(function (row) { return row.link && row.path.trim(); });
    for (var i = 0; i < linkRows.length; i++) {
      var url = normalizeLink(linkRows[i].path);
      if (!isExternal(url)) {
        formError('Download links need to be full links that start with https://');
        return;
      }
      linkRows[i].path = url;
    }

    await run(async function () {
      if (!(await ensureFresh())) {
        formError('js/projects.js was changed in another program, so the list was reloaded. ' +
          'Check the form and press Save again.');
        return;
      }

      var slug = slugify(title) || 'project';
      var base = editIndex >= 0 ? projects[editIndex] : {};
      var project = { title: title };
      var text = function (id) { return $(id).value.trim(); };
      var tags = text('ed-tags').split(',')
        .map(function (t) { return t.trim(); })
        .filter(Boolean);

      if (text('ed-category')) project.category = text('ed-category');
      if (text('ed-year')) project.year = text('ed-year');
      if (text('ed-client')) project.client = text('ed-client');
      if (text('ed-description')) project.description = text('ed-description');
      if (tags.length) project.tags = tags;
      if (text('ed-link')) project.link = normalizeLink(text('ed-link'));

      if (image && image.file) {
        var imageName = safeName(slug + '.' + (TYPES.extension(image.file.name) || 'jpg'), slug);
        project.image = await copyInto(['assets', 'projects'], imageName, image.file);
      } else if (image) {
        project.image = image.path;
      }
      if (project.image && text('ed-alt')) project.alt = text('ed-alt');

      if (video && video.file) {
        var videoName = safeName(slug + '.' + (TYPES.extension(video.file.name) || 'mp4'), slug);
        project.video = await copyInto(['assets', 'videos'], videoName, video.file);
      } else if (video) {
        project.video = video.path;
      }

      var downloads = [];
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        var path = row.path.trim();
        if (row.file) path = await copyInto(['assets', 'downloads'], safeName(row.file.name, slug), row.file);
        if (!path) continue;
        var entry = Object.assign({}, row.original, { file: path });
        delete entry.label;
        delete entry.format;
        if (row.label.trim()) entry.label = row.label.trim();
        if (row.format) entry.format = row.format;
        downloads.push(entry);
      }
      if (downloads.length) project.downloads = downloads;

      // keep any extra fields that were added to js/projects.js by hand
      Object.keys(base).forEach(function (k) {
        if (FORM_KEYS.indexOf(k) === -1) project[k] = base[k];
      });

      var list = projects.slice();
      var added = editIndex < 0;
      if (added) list.push(project);
      else list[editIndex] = project;
      await writeProjects(list);

      dirty = false;
      $('ed-dialog').close();
      toast((added ? 'Added' : 'Saved') + ' \u201c' + title + '\u201d.');

      var card = $('project-grid').children[shown().indexOf(project)];
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* ---------- shared ---------- */

  var toastTimer;
  function toast(message, isError) {
    var node = $('ed-toast');
    node.textContent = message;
    node.className = 'ed-toast is-shown' + (isError ? ' ed-toast--error' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.className = 'ed-toast'; }, isError ? 7000 : 4000);
  }

  // runs one save at a time and reports anything that goes wrong
  async function run(task) {
    if (busy) return;
    busy = true;
    document.body.classList.add('ed-busy');
    var save = $('ed-save');
    var saveText = save.textContent;
    save.disabled = true;
    save.textContent = 'Saving\u2026';

    try {
      await task();
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'SecurityError') {
        folder = null;
        toast('The browser stopped letting this page save to your folder. Try again and click Edit files.', true);
      } else {
        formError(err.message || String(err));
        toast('Couldn\u2019t save: ' + (err.message || err), true);
      }
    } finally {
      save.disabled = false;
      if (save.textContent === 'Saving\u2026') save.textContent = saveText;
      busy = false;
      document.body.classList.remove('ed-busy');
    }
  }

  /* ---------- start ---------- */

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'css/editor.css';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', MARKUP);
  $('ed-close').appendChild(icon(X_PATH));

  var head = document.querySelector('#projects .section__head');
  if (head) head.appendChild(addButton('+ Add project', 'btn--sm'));
  var empty = $('projects-empty');
  if (empty) {
    var getInTouch = empty.querySelector('.link-arrow');
    if (getInTouch) getInTouch.hidden = true;
    empty.appendChild(addButton('+ Add your first project'));
  }

  document.addEventListener('projects:rendered', decorate);
  decorate();

  $('ed-close').addEventListener('click', closeDialog);
  $('ed-cancel').addEventListener('click', closeDialog);
  $('ed-dialog').addEventListener('cancel', function (event) {
    event.preventDefault();
    closeDialog();
  });
  $('ed-choose').addEventListener('click', chooseFolder);
  $('ed-form').addEventListener('submit', saveProject);
  $('ed-form').addEventListener('input', function () { dirty = true; });

  $('ed-image').addEventListener('change', function (event) {
    var file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    image = { file: file };
    dirty = true;
    renderImage();
  });

  $('ed-remove-image').addEventListener('click', function () {
    image = null;
    dirty = true;
    renderImage();
  });

  $('ed-video').addEventListener('change', function (event) {
    var file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    video = { file: file };
    dirty = true;
    renderVideo();
  });

  $('ed-remove-video').addEventListener('click', function () {
    video = null;
    dirty = true;
    renderVideo();
  });

  // stop the preview playing once the dialog is closed
  $('ed-dialog').addEventListener('close', function () {
    var clip = $('ed-video-preview').querySelector('video');
    if (clip) clip.pause();
  });

  $('ed-downloads').addEventListener('change', function (event) {
    Array.prototype.forEach.call(event.target.files, function (file) {
      rows.push({ path: '', file: file, link: false, label: guessLabel(TYPES.extension(file.name)), format: '', original: {} });
    });
    event.target.value = '';
    dirty = true;
    renderRows();
  });

  $('ed-add-link').addEventListener('click', function () {
    rows.push({ path: '', file: null, link: true, label: '', format: '', original: {} });
    dirty = true;
    renderRows();
    var inputs = $('ed-drows').querySelectorAll('.ed-drow__url');
    inputs[inputs.length - 1].focus();
  });

  window.addEventListener('beforeunload', function (event) {
    if (!dirty || !$('ed-dialog').open) return;
    event.preventDefault();
    event.returnValue = '';
  });

  // reconnect quietly if the browser still remembers the folder from last time
  if (SUPPORTED) {
    savedFolder().then(function (handle) {
      if (!handle) return;
      return handle.queryPermission({ mode: 'readwrite' }).then(function (state) {
        if (state === 'granted') return connect(handle, false);
      });
    }).catch(function () {});
  }
})();
