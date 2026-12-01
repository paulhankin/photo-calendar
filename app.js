import {
  MONTH_NAMES_BY_LANG,
  MONTH_SHORT_BY_LANG,
  PAGE_WIDTH_MM,
  PAGE_HEIGHT_MM,
  daysInMonth,
  getPalette,
  computeLayout,
  clampPhotoPan,
  ensureFontsLoaded,
  renderCalendar,
  patchPngDpi,
  patchJpegDpi,
} from './renderer.js';

const STORAGE_KEY = 'photo-calendar-studio-v1';

const I18N = {
  en: {
    pageTitle: 'Photo Calendar Studio',
    appTitle: 'Photo Calendar Studio',
    topbarSub: '500 × 600 mm print layout · Photos stay private in your browser',
    downloadBtn: 'Download for Printing',
    detailsTitle: 'Calendar Details',
    titleLabel: 'Title',
    titlePlaceholder: 'e.g. Smith Family Year 2027',
    yearLabel: 'Year',
    holidaysLabel: 'Public Holidays',
    holidaySwiss: 'Swiss Standard',
    holidayZurich: 'Zurich (incl. Sechseläuten & Knabenschiessen)',
    holidayNone: 'None',
    colorLabel: 'Colour Scheme',
    resetDefault: 'Reset default',
    photosTitle: '12 Monthly Photos',
    addPhotosBtn: '+ Add Photos',
    clearAllBtn: 'Clear all',
    photosHint: 'Drop photos onto any month, or drag months onto each other to swap.',
    framingPrefix: 'Framing',
    framingTip: 'Drag directly on the photo in the preview to reposition.',
    zoomLabel: 'Zoom',
    rotateBtn: 'Rotate 90°',
    resetBtn: 'Reset',
    replaceBtn: 'Replace',
    removeBtn: 'Remove',
    birthdaysTitle: 'Birthdays',
    namePlaceholder: 'Name',
    addBtn: 'Add',
    stageHint: 'Click any photo square to upload or drag to pan · Exact 1:1 square photo frames',
    exportTitle: 'Download Calendar for Printing',
    notePrefix: 'Note:',
    missingSuffix: 'Empty slots will show a subtle dotted outline.',
    formatLabel: 'File Format',
    jpegTitle: 'JPEG (High Quality)',
    jpegDesc: 'Recommended for print shops · Smaller file, 96% quality',
    pngTitle: 'PNG (Lossless)',
    pngDesc: 'Crisp pixel-exact text · Larger file size',
    resLabel: 'Print Resolution (500 × 600 mm)',
    dpi406Title: 'Full Print — 8000 × 9600 px (406 DPI)',
    dpi406Desc: 'Original 16 px/mm studio master (desktop recommended)',
    dpi300Title: 'Standard Print — 5906 × 7087 px (300 DPI)',
    dpi300Desc: 'Print-shop standard · Faster on older/mobile devices',
    includeMonthNames: 'Include white month names & drop shadows over photos',
    cancelBtn: 'Cancel',
    confirmExportBtn: 'Render & Download',
    photosBadge: (n) => `${n} / 12 photos`,
    birthdaysCount: (n) => `${n} added`,
    birthdaysEmpty: 'No birthdays added yet.',
    missingPhotos: (n) => `${n} month${n === 1 ? ' still has' : 's still have'} no photo.`,
    clearConfirm: 'Remove all uploaded photos?',
    loadImgErr: (name) => `Could not load "${name}". Please try a JPEG, PNG, or WebP photo.`,
    renderingProgress: 'Rendering full-resolution print canvas…',
    encodingProgress: (fmt, w, h) => `Encoding ${fmt} (${w} × ${h} px)…`,
    memErr: 'Browser canvas memory limit reached. Try Standard Print (300 DPI).',
    exportFailed: (msg) => `Export failed: ${msg}`,
    defaultFilePrefix: 'photo-calendar',
    swatches: [
      'Classic Blue & Pink',
      'Mint & Lavender',
      'Sage & Apricot',
      'Lilac & Sky',
      'Rose & Seafoam',
      'Gold & Periwinkle',
    ],
  },
  de: {
    pageTitle: 'Fotokalender Studio',
    appTitle: 'Fotokalender Studio',
    topbarSub: 'Druckformat 500 × 600 mm · Fotos bleiben privat im Browser',
    downloadBtn: 'Für Druck herunterladen',
    detailsTitle: 'Kalender-Details',
    titleLabel: 'Titel',
    titlePlaceholder: 'z. B. Familie Müller 2027',
    yearLabel: 'Jahr',
    holidaysLabel: 'Feiertage',
    holidaySwiss: 'Schweiz (Standard)',
    holidayZurich: 'Zürich (inkl. Sechseläuten & Knabenschiessen)',
    holidayNone: 'Keine',
    colorLabel: 'Farbschema',
    resetDefault: 'Standard',
    photosTitle: '12 Monatsfotos',
    addPhotosBtn: '+ Fotos wählen',
    clearAllBtn: 'Alle entfernen',
    photosHint: 'Fotos auf einen Monat ziehen oder Monate per Drag & Drop tauschen.',
    framingPrefix: 'Ausschnitt',
    framingTip: 'Foto direkt in der Vorschau ziehen, um den Ausschnitt zu verschieben.',
    zoomLabel: 'Zoom',
    rotateBtn: '90° drehen',
    resetBtn: 'Zurücksetzen',
    replaceBtn: 'Ersetzen',
    removeBtn: 'Entfernen',
    birthdaysTitle: 'Geburtstage',
    namePlaceholder: 'Name',
    addBtn: 'Hinzufügen',
    stageHint: 'Auf ein Fotofeld klicken zum Hochladen oder ziehen zum Verschieben · Exakt quadratisch (1:1)',
    exportTitle: 'Kalender für den Druck herunterladen',
    notePrefix: 'Hinweis:',
    missingSuffix: 'Leere Felder erhalten einen feinen gepunkteten Rahmen.',
    formatLabel: 'Dateiformat',
    jpegTitle: 'JPEG (Hohe Qualität)',
    jpegDesc: 'Empfohlen für Druckereien · Kleinere Datei, 96 % Qualität',
    pngTitle: 'PNG (Verlustfrei)',
    pngDesc: 'Gestochen scharfer Text · Grössere Datei',
    resLabel: 'Druckauflösung (500 × 600 mm)',
    dpi406Title: 'Volle Druckqualität — 8000 × 9600 px (406 DPI)',
    dpi406Desc: 'Original 16 px/mm Studio-Master (für Desktop empfohlen)',
    dpi300Title: 'Standard-Druck — 5906 × 7087 px (300 DPI)',
    dpi300Desc: 'Druckerei-Standard · Schneller auf älteren/mobilen Geräten',
    includeMonthNames: 'Weisse Monatsnamen mit Schatten über den Fotos anzeigen',
    cancelBtn: 'Abbrechen',
    confirmExportBtn: 'Erstellen & Herunterladen',
    photosBadge: (n) => `${n} / 12 Fotos`,
    birthdaysCount: (n) => `${n} eingetragen`,
    birthdaysEmpty: 'Noch keine Geburtstage eingetragen.',
    missingPhotos: (n) => `${n} ${n === 1 ? 'Monat hat' : 'Monate haben'} noch kein Foto.`,
    clearConfirm: 'Alle hochgeladenen Fotos entfernen?',
    loadImgErr: (name) => `Konnte "${name}" nicht laden. Bitte ein JPEG-, PNG- oder WebP-Foto verwenden.`,
    renderingProgress: 'Druckdatei wird in voller Auflösung gerendert…',
    encodingProgress: (fmt, w, h) => `${fmt} wird erstellt (${w} × ${h} px)…`,
    memErr: 'Speicherlimit des Browsers erreicht. Bitte Standard-Druck (300 DPI) versuchen.',
    exportFailed: (msg) => `Export fehlgeschlagen: ${msg}`,
    defaultFilePrefix: 'fotokalender',
    swatches: [
      'Klassisch Blau & Rosa',
      'Minze & Lavendel',
      'Salbei & Aprikose',
      'Flieder & Himmelblau',
      'Rosé & Seegrün',
      'Gold & Kornblume',
    ],
  },
};

const PRESET_SWATCHES = [
  { hue: 0 },
  { hue: 0.85 },
  { hue: 0.74 },
  { hue: 0.14 },
  { hue: 0.34 },
  { hue: 0.56 },
];

// --- Application State ---

const state = {
  lang: 'en',
  title: '2027',
  year: 2027,
  hue: 0,
  holidayPreset: 'swiss',
  showMonthNames: true,
  birthdays: [],
  photos: {}, // month (1..12) -> { img, width, height, zoom, panX, panY, rotation, fileName }
  selectedMonth: null,
};

function t() {
  return I18N[state.lang] || I18N.en;
}

function getMonthNames() {
  return MONTH_NAMES_BY_LANG[state.lang] || MONTH_NAMES_BY_LANG.en;
}

function getMonthShorts() {
  return MONTH_SHORT_BY_LANG[state.lang] || MONTH_SHORT_BY_LANG.en;
}

let currentLayout = null;
let pendingSingleUploadMonth = null;
let draggedMonthCard = null;
let renderScheduled = false;

// --- DOM References ---

const els = {
  langEnBtn: document.getElementById('langEnBtn'),
  langDeBtn: document.getElementById('langDeBtn'),
  titleInput: document.getElementById('titleInput'),
  yearInput: document.getElementById('yearInput'),
  holidayPresetSelect: document.getElementById('holidayPresetSelect'),
  colorSwatches: document.getElementById('colorSwatches'),
  hueSlider: document.getElementById('hueSlider'),
  resetHueBtn: document.getElementById('resetHueBtn'),
  photoProgressBadge: document.getElementById('photoProgressBadge'),
  bulkUploadBtn: document.getElementById('bulkUploadBtn'),
  clearPhotosBtn: document.getElementById('clearPhotosBtn'),
  bulkFileInput: document.getElementById('bulkFileInput'),
  singleFileInput: document.getElementById('singleFileInput'),
  monthPhotoGrid: document.getElementById('monthPhotoGrid'),
  framingPanel: document.getElementById('framingPanel'),
  framingMonthLabel: document.getElementById('framingMonthLabel'),
  closeFramingBtn: document.getElementById('closeFramingBtn'),
  zoomSlider: document.getElementById('zoomSlider'),
  zoomValueLabel: document.getElementById('zoomValueLabel'),
  rotatePhotoBtn: document.getElementById('rotatePhotoBtn'),
  resetFrameBtn: document.getElementById('resetFrameBtn'),
  replacePhotoBtn: document.getElementById('replacePhotoBtn'),
  removePhotoBtn: document.getElementById('removePhotoBtn'),
  birthdayForm: document.getElementById('birthdayForm'),
  bdayMonth: document.getElementById('bdayMonth'),
  bdayDay: document.getElementById('bdayDay'),
  bdayName: document.getElementById('bdayName'),
  birthdayList: document.getElementById('birthdayList'),
  birthdayCount: document.getElementById('birthdayCount'),
  previewCanvas: document.getElementById('previewCanvas'),
  stageHint: document.getElementById('stageHint'),
  openExportBtn: document.getElementById('openExportBtn'),
  exportModal: document.getElementById('exportModal'),
  closeExportModalBtn: document.getElementById('closeExportModalBtn'),
  cancelExportBtn: document.getElementById('cancelExportBtn'),
  confirmExportBtn: document.getElementById('confirmExportBtn'),
  missingPhotosWarning: document.getElementById('missingPhotosWarning'),
  missingPhotosText: document.getElementById('missingPhotosText'),
  exportShowMonthNames: document.getElementById('exportShowMonthNames'),
  exportProgress: document.getElementById('exportProgress'),
  exportProgressText: document.getElementById('exportProgressText'),
};

// --- Persistence (title, year, hue, holidays, birthdays) ---

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.lang === 'en' || saved.lang === 'de') state.lang = saved.lang;
    if (typeof saved.title === 'string') state.title = saved.title;
    if (Number.isInteger(saved.year) && saved.year >= 1900 && saved.year <= 2100) state.year = saved.year;
    if (typeof saved.hue === 'number' && !Number.isNaN(saved.hue)) state.hue = saved.hue;
    if (['swiss', 'zurich', 'none'].includes(saved.holidayPreset)) state.holidayPreset = saved.holidayPreset;
    if (Array.isArray(saved.birthdays)) {
      state.birthdays = saved.birthdays.filter(
        (b) => b && Number.isInteger(b.mon) && Number.isInteger(b.day) && typeof b.name === 'string',
      );
    }
  } catch {
    // Ignore storage errors
  }
}

function saveSettings() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        lang: state.lang,
        title: state.title,
        year: state.year,
        hue: state.hue,
        holidayPreset: state.holidayPreset,
        birthdays: state.birthdays,
      }),
    );
  } catch {
    // Ignore storage errors
  }
}

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = state.lang;
  document.title = dict.pageTitle;

  els.langEnBtn.classList.toggle('active', state.lang === 'en');
  els.langDeBtn.classList.toggle('active', state.lang === 'de');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof dict[key] === 'string') {
      el.textContent = dict[key];
    }
  });

  els.titleInput.placeholder = dict.titlePlaceholder;
  els.bdayName.placeholder = dict.namePlaceholder;

  // Update swatch tooltips
  els.colorSwatches.querySelectorAll('.swatch').forEach((btn, idx) => {
    if (dict.swatches[idx]) btn.title = dict.swatches[idx];
  });

  // Update birthday month select labels while preserving current selection
  const selectedBdayMon = els.bdayMonth.value || '1';
  initBirthdayMonthSelect();
  els.bdayMonth.value = selectedBdayMon;

  refreshPhotoUI();
  renderBirthdayList();
  scheduleRender();
}

// --- Rendering ---

function scheduleRender() {
  if (renderScheduled) return;
  renderScheduled = true;
  requestAnimationFrame(() => {
    renderScheduled = false;
    currentLayout = renderCalendar(els.previewCanvas, state, {
      isPreview: true,
      selectedMonth: state.selectedMonth,
      showEmptyHints: true,
    });
    if (state.selectedMonth && state.photos[state.selectedMonth]) {
      renderMonthThumb(state.selectedMonth);
    }
  });
}

// --- Colour Swatches ---

function buildColorSwatches() {
  els.colorSwatches.innerHTML = '';
  const dict = t();
  PRESET_SWATCHES.forEach((sw, idx) => {
    const pal = getPalette(sw.hue);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.title = dict.swatches[idx] || '';
    btn.dataset.hue = String(sw.hue);
    btn.innerHTML = `<span style="background:${pal.day};border-top:7px solid ${pal.dayHead}"></span><span style="background:${pal.we};border-top:7px solid ${pal.weHead}"></span>`;
    btn.addEventListener('click', () => {
      state.hue = sw.hue;
      els.hueSlider.value = String(sw.hue);
      updateActiveSwatch();
      saveSettings();
      scheduleRender();
    });
    els.colorSwatches.appendChild(btn);
  });
  updateActiveSwatch();
}

function updateActiveSwatch() {
  const buttons = els.colorSwatches.querySelectorAll('.swatch');
  buttons.forEach((btn) => {
    const h = parseFloat(btn.dataset.hue);
    const diff = Math.min(Math.abs(h - state.hue), 1 - Math.abs(h - state.hue));
    btn.classList.toggle('active', diff < 0.015);
  });
}

// --- Image Loading ---

async function decodeImageFile(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { img: bitmap, width: bitmap.width, height: bitmap.height, fileName: file.name };
    } catch {
      // Fallback to HTMLImageElement
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ img, width: img.naturalWidth, height: img.naturalHeight, fileName: file.name });
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

async function setMonthPhoto(month, file) {
  if (!file || !file.type.startsWith('image/')) return;
  try {
    const decoded = await decodeImageFile(file);
    // Dispose previous ImageBitmap if any
    const prev = state.photos[month];
    if (prev && prev.img && typeof prev.img.close === 'function') {
      prev.img.close();
    }
    state.photos[month] = {
      ...decoded,
      zoom: 1,
      panX: 0,
      panY: 0,
      rotation: 0,
    };
    selectMonth(month);
    refreshPhotoUI();
    scheduleRender();
  } catch (err) {
    console.error('Failed to load image', err);
    alert(t().loadImgErr(file.name));
  }
}

async function handleBulkFiles(files) {
  const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
  if (imageFiles.length === 0) return;

  // Fill empty months first, then overwrite from January if more photos were given
  const emptyMonths = [];
  for (let m = 1; m <= 12; m++) {
    if (!state.photos[m]) emptyMonths.push(m);
  }
  const targets = emptyMonths.length > 0 ? emptyMonths : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  for (let i = 0; i < Math.min(imageFiles.length, targets.length); i++) {
    await setMonthPhoto(targets[i], imageFiles[i]);
  }
}

function swapMonths(m1, m2) {
  if (m1 === m2) return;
  const tmp = state.photos[m1];
  state.photos[m1] = state.photos[m2];
  state.photos[m2] = tmp;
  if (!state.photos[m1]) delete state.photos[m1];
  if (!state.photos[m2]) delete state.photos[m2];
  if (state.selectedMonth === m1) state.selectedMonth = m2;
  else if (state.selectedMonth === m2) state.selectedMonth = m1;
  refreshPhotoUI();
  scheduleRender();
}

function removeMonthPhoto(month) {
  const prev = state.photos[month];
  if (prev && prev.img && typeof prev.img.close === 'function') {
    prev.img.close();
  }
  delete state.photos[month];
  if (state.selectedMonth === month) {
    state.selectedMonth = null;
  }
  refreshPhotoUI();
  scheduleRender();
}

function selectMonth(month) {
  state.selectedMonth = month && state.photos[month] ? month : null;
  updateFramingPanel();
  updateMonthCardSelection();
  scheduleRender();
}

// --- Month Grid UI ---

function buildMonthPhotoGrid() {
  els.monthPhotoGrid.innerHTML = '';
  for (let m = 1; m <= 12; m++) {
    const card = document.createElement('div');
    card.className = 'month-card';
    card.dataset.month = String(m);
    card.draggable = true;

    card.addEventListener('click', () => {
      if (state.photos[m]) {
        selectMonth(state.selectedMonth === m ? null : m);
      } else {
        openSingleUploadFor(m);
      }
    });

    // Drag-to-swap between months
    card.addEventListener('dragstart', (e) => {
      if (!state.photos[m]) {
        e.preventDefault();
        return;
      }
      draggedMonthCard = m;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(m));
    });

    card.addEventListener('dragend', () => {
      draggedMonthCard = null;
      els.monthPhotoGrid.querySelectorAll('.drag-over').forEach((c) => c.classList.remove('drag-over'));
    });

    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      card.classList.add('drag-over');
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
    });

    card.addEventListener('drop', async (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        if (e.dataTransfer.files.length === 1) {
          await setMonthPhoto(m, e.dataTransfer.files[0]);
        } else {
          // Fill starting from dropped month
          const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
          for (let i = 0; i < files.length && m + i <= 12; i++) {
            await setMonthPhoto(m + i, files[i]);
          }
        }
      } else if (draggedMonthCard !== null) {
        swapMonths(draggedMonthCard, m);
      }
    });

    els.monthPhotoGrid.appendChild(card);
  }
  refreshPhotoUI();
}

function renderMonthThumb(m) {
  const card = els.monthPhotoGrid.querySelector(`.month-card[data-month="${m}"]`);
  if (!card) return;
  const photo = state.photos[m];
  const thumbCanvas = card.querySelector('canvas.thumb-canvas');
  if (!photo || !thumbCanvas) return;

  const size = 160;
  if (thumbCanvas.width !== size) {
    thumbCanvas.width = size;
    thumbCanvas.height = size;
  }
  const ctx = thumbCanvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const rot = ((photo.rotation || 0) % 360 + 360) % 360;
  const effW = rot % 180 === 0 ? photo.width : photo.height;
  const effH = rot % 180 === 0 ? photo.height : photo.width;
  const zoom = Math.max(1, photo.zoom || 1);
  const { panX, panY } = clampPhotoPan(photo);
  const scale = Math.max(size / effW, size / effH) * zoom;

  ctx.save();
  ctx.translate(size / 2 + panX * size, size / 2 + panY * size);
  if (rot !== 0) ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(
    photo.img,
    (-photo.width * scale) / 2,
    (-photo.height * scale) / 2,
    photo.width * scale,
    photo.height * scale,
  );
  ctx.restore();
}

function refreshPhotoUI() {
  let count = 0;
  const shorts = getMonthShorts();
  for (let m = 1; m <= 12; m++) {
    const photo = state.photos[m];
    if (photo) count++;
    const card = els.monthPhotoGrid.querySelector(`.month-card[data-month="${m}"]`);
    if (!card) continue;

    card.classList.toggle('has-photo', Boolean(photo));
    card.classList.toggle('selected', state.selectedMonth === m);

    const shortName = shorts[m - 1];
    if (photo) {
      const existingBadge = card.querySelector('.month-badge');
      if (!card.querySelector('canvas.thumb-canvas')) {
        card.innerHTML = `<canvas class="thumb-canvas"></canvas><span class="month-badge">${shortName}</span>`;
      } else if (existingBadge) {
        existingBadge.textContent = shortName;
      }
      renderMonthThumb(m);
    } else {
      card.innerHTML = `<span class="plus-icon">+</span><span class="month-badge">${shortName}</span>`;
    }
  }

  els.photoProgressBadge.textContent = t().photosBadge(count);
  els.photoProgressBadge.classList.toggle('complete', count === 12);
  els.clearPhotosBtn.hidden = count === 0;
  updateFramingPanel();
}

function updateMonthCardSelection() {
  els.monthPhotoGrid.querySelectorAll('.month-card').forEach((card) => {
    const m = Number(card.dataset.month);
    card.classList.toggle('selected', state.selectedMonth === m);
  });
}

function updateFramingPanel() {
  const m = state.selectedMonth;
  const photo = m ? state.photos[m] : null;
  if (!photo) {
    els.framingPanel.hidden = true;
    return;
  }
  els.framingPanel.hidden = false;
  els.framingMonthLabel.textContent = `${t().framingPrefix}: ${getMonthNames()[m - 1]}`;
  els.zoomSlider.value = String(photo.zoom || 1);
  els.zoomValueLabel.textContent = `${(photo.zoom || 1).toFixed(2)}\u00d7`;
}

function openSingleUploadFor(month) {
  pendingSingleUploadMonth = month;
  els.singleFileInput.value = '';
  els.singleFileInput.click();
}

// --- Interactive Canvas Pan / Click / Drop ---

function getCanvasPoint(e) {
  const rect = els.previewCanvas.getBoundingClientRect();
  const scaleX = els.previewCanvas.width / rect.width;
  const scaleY = els.previewCanvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function hitTestPhotoSlot(pt) {
  if (!currentLayout) return null;
  for (const slot of currentLayout.months) {
    const r = slot.picRect;
    if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
      return slot;
    }
  }
  return null;
}

function setupPreviewInteractions() {
  let dragState = null;

  els.previewCanvas.addEventListener('pointerdown', (e) => {
    const pt = getCanvasPoint(e);
    const slot = hitTestPhotoSlot(pt);
    if (!slot) {
      if (state.selectedMonth !== null) selectMonth(null);
      return;
    }
    const m = slot.month;
    const photo = state.photos[m];
    if (!photo) {
      openSingleUploadFor(m);
      return;
    }

    selectMonth(m);
    els.previewCanvas.setPointerCapture(e.pointerId);
    els.previewCanvas.classList.add('grabbing');
    dragState = {
      month: m,
      startX: pt.x,
      startY: pt.y,
      startPanX: photo.panX || 0,
      startPanY: photo.panY || 0,
      boxW: slot.picRect.w,
      boxH: slot.picRect.h,
    };
  });

  els.previewCanvas.addEventListener('pointermove', (e) => {
    const pt = getCanvasPoint(e);
    if (dragState) {
      const photo = state.photos[dragState.month];
      if (!photo) return;
      const dx = (pt.x - dragState.startX) / dragState.boxW;
      const dy = (pt.y - dragState.startY) / dragState.boxH;
      photo.panX = dragState.startPanX + dx;
      photo.panY = dragState.startPanY + dy;
      const clamped = clampPhotoPan(photo);
      photo.panX = clamped.panX;
      photo.panY = clamped.panY;
      scheduleRender();
      return;
    }

    const slot = hitTestPhotoSlot(pt);
    els.previewCanvas.classList.toggle('can-grab', Boolean(slot && state.photos[slot.month]));
    els.previewCanvas.classList.toggle('can-click', Boolean(slot && !state.photos[slot.month]));
  });

  const endDrag = () => {
    if (!dragState) return;
    dragState = null;
    els.previewCanvas.classList.remove('grabbing');
  };
  els.previewCanvas.addEventListener('pointerup', endDrag);
  els.previewCanvas.addEventListener('pointercancel', endDrag);

  // Mouse wheel zoom directly over a filled photo
  els.previewCanvas.addEventListener(
    'wheel',
    (e) => {
      const pt = getCanvasPoint(e);
      const slot = hitTestPhotoSlot(pt);
      if (!slot || !state.photos[slot.month]) return;
      e.preventDefault();
      const photo = state.photos[slot.month];
      selectMonth(slot.month);
      const delta = -Math.sign(e.deltaY) * 0.08;
      photo.zoom = Math.max(1, Math.min(3, (photo.zoom || 1) + delta));
      const clamped = clampPhotoPan(photo);
      photo.panX = clamped.panX;
      photo.panY = clamped.panY;
      updateFramingPanel();
      scheduleRender();
    },
    { passive: false },
  );

  // Drag & drop files directly onto a photo square on the large preview canvas
  els.previewCanvas.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  els.previewCanvas.addEventListener('drop', async (e) => {
    e.preventDefault();
    if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;
    const pt = getCanvasPoint(e);
    const slot = hitTestPhotoSlot(pt);
    if (slot && e.dataTransfer.files.length === 1) {
      await setMonthPhoto(slot.month, e.dataTransfer.files[0]);
    } else {
      await handleBulkFiles(e.dataTransfer.files);
    }
  });
}

// --- Birthdays UI ---

function initBirthdayMonthSelect() {
  els.bdayMonth.innerHTML = '';
  getMonthShorts().forEach((shortName, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx + 1);
    opt.textContent = shortName;
    els.bdayMonth.appendChild(opt);
  });
  syncBirthdayMaxDay();
}

function syncBirthdayMaxDay() {
  const m = Number(els.bdayMonth.value) || 1;
  const maxD = daysInMonth(state.year, m);
  els.bdayDay.max = String(maxD);
  if (Number(els.bdayDay.value) > maxD) {
    els.bdayDay.value = String(maxD);
  }
}

function renderBirthdayList() {
  const dict = t();
  const shorts = getMonthShorts();
  const sorted = [...state.birthdays].sort((a, b) => a.mon - b.mon || a.day - b.day || a.name.localeCompare(b.name));
  state.birthdays = sorted;
  els.birthdayCount.textContent = dict.birthdaysCount(sorted.length);
  els.birthdayList.innerHTML = '';

  if (sorted.length === 0) {
    const li = document.createElement('li');
    li.className = 'birthday-empty';
    li.textContent = dict.birthdaysEmpty;
    els.birthdayList.appendChild(li);
    return;
  }

  sorted.forEach((b, index) => {
    const li = document.createElement('li');
    li.className = 'birthday-item';

    const left = document.createElement('div');
    left.className = 'birthday-item-left';

    const tag = document.createElement('span');
    tag.className = 'birthday-date-tag';
    tag.textContent = state.lang === 'de' ? `${b.day}. ${shorts[b.mon - 1]}` : `${shorts[b.mon - 1]} ${b.day}`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'birthday-name';
    nameSpan.textContent = b.name;

    left.appendChild(tag);
    left.appendChild(nameSpan);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn';
    delBtn.title = `${dict.removeBtn} ${b.name}`;
    delBtn.innerHTML = '&times;';
    delBtn.addEventListener('click', () => {
      state.birthdays.splice(index, 1);
      saveSettings();
      renderBirthdayList();
      scheduleRender();
    });

    li.appendChild(left);
    li.appendChild(delBtn);
    els.birthdayList.appendChild(li);
  });
}

// --- Print Export ---

function openExportModal() {
  const filledCount = Object.keys(state.photos).length;
  const missing = 12 - filledCount;
  if (missing > 0) {
    els.missingPhotosWarning.hidden = false;
    els.missingPhotosText.textContent = t().missingPhotos(missing);
  } else {
    els.missingPhotosWarning.hidden = true;
  }
  els.exportShowMonthNames.checked = state.showMonthNames;
  els.exportProgress.hidden = true;
  els.confirmExportBtn.disabled = false;
  els.exportModal.hidden = false;
}

function closeExportModal() {
  els.exportModal.hidden = true;
}

async function runPrintExport() {
  const dict = t();
  const format = document.querySelector('input[name="exportFormat"]:checked')?.value || 'jpeg';
  const dpiChoice = Number(document.querySelector('input[name="exportDpi"]:checked')?.value || '406');
  const showMonthNames = els.exportShowMonthNames.checked;

  els.confirmExportBtn.disabled = true;
  els.exportProgress.hidden = false;
  els.exportProgressText.textContent = dict.renderingProgress;

  // Yield a frame so the spinner renders before heavy canvas work
  await new Promise((r) => setTimeout(r, 40));

  try {
    await ensureFontsLoaded();

    const pixPerMM = dpiChoice === 406 ? 16 : 300 / 25.4;
    const width = Math.round(PAGE_WIDTH_MM * pixPerMM);
    const height = Math.round(PAGE_HEIGHT_MM * pixPerMM);

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = width;
    exportCanvas.height = height;

    renderCalendar(
      exportCanvas,
      { ...state, showMonthNames },
      { isPreview: false, selectedMonth: null, showEmptyHints: false },
    );

    els.exportProgressText.textContent = dict.encodingProgress(format.toUpperCase(), width, height);
    await new Promise((r) => setTimeout(r, 30));

    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'jpeg' ? 0.96 : undefined;

    let blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, mime, quality));
    if (!blob) {
      throw new Error(dict.memErr);
    }

    // Patch physical DPI metadata so print services automatically detect 500 x 600 mm
    if (format === 'png') {
      blob = await patchPngDpi(blob, pixPerMM);
    } else {
      blob = await patchJpegDpi(blob, pixPerMM);
    }

    // Release offscreen canvas memory
    exportCanvas.width = 1;
    exportCanvas.height = 1;

    const yearStr = String(state.year);
    const safeTitle = (state.title || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const ext = format === 'png' ? 'png' : 'jpg';
    const baseName = !safeTitle
      ? `${dict.defaultFilePrefix}-${yearStr}`
      : safeTitle.includes(yearStr)
        ? safeTitle
        : `${safeTitle}-${yearStr}`;
    const filename = `${baseName}.${ext}`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);

    closeExportModal();
  } catch (err) {
    console.error('Export failed:', err);
    alert(dict.exportFailed(err.message || err));
    els.confirmExportBtn.disabled = false;
    els.exportProgress.hidden = true;
  }
}

// --- Event Wiring ---

function bindEvents() {
  const setLang = (lang) => {
    if (state.lang === lang) return;
    state.lang = lang;
    saveSettings();
    applyLanguage();
  };
  els.langEnBtn.addEventListener('click', () => setLang('en'));
  els.langDeBtn.addEventListener('click', () => setLang('de'));

  els.titleInput.addEventListener('input', () => {
    state.title = els.titleInput.value;
    saveSettings();
    scheduleRender();
  });

  els.yearInput.addEventListener('input', () => {
    const val = parseInt(els.yearInput.value, 10);
    if (!Number.isNaN(val) && val >= 1900 && val <= 2100) {
      state.year = val;
      syncBirthdayMaxDay();
      saveSettings();
      scheduleRender();
    }
  });

  els.holidayPresetSelect.addEventListener('change', () => {
    state.holidayPreset = els.holidayPresetSelect.value;
    saveSettings();
    scheduleRender();
  });

  els.hueSlider.addEventListener('input', () => {
    state.hue = parseFloat(els.hueSlider.value);
    updateActiveSwatch();
    saveSettings();
    scheduleRender();
  });

  els.resetHueBtn.addEventListener('click', () => {
    state.hue = 0;
    els.hueSlider.value = '0';
    updateActiveSwatch();
    saveSettings();
    scheduleRender();
  });

  // Bulk & single uploads
  els.bulkUploadBtn.addEventListener('click', () => {
    els.bulkFileInput.value = '';
    els.bulkFileInput.click();
  });

  els.bulkFileInput.addEventListener('change', async () => {
    if (els.bulkFileInput.files) {
      await handleBulkFiles(els.bulkFileInput.files);
    }
  });

  els.singleFileInput.addEventListener('change', async () => {
    if (pendingSingleUploadMonth && els.singleFileInput.files && els.singleFileInput.files[0]) {
      await setMonthPhoto(pendingSingleUploadMonth, els.singleFileInput.files[0]);
    }
    pendingSingleUploadMonth = null;
  });

  els.clearPhotosBtn.addEventListener('click', () => {
    if (!confirm(t().clearConfirm)) return;
    for (let m = 1; m <= 12; m++) {
      const p = state.photos[m];
      if (p && p.img && typeof p.img.close === 'function') p.img.close();
    }
    state.photos = {};
    state.selectedMonth = null;
    refreshPhotoUI();
    scheduleRender();
  });

  // Framing controls
  els.closeFramingBtn.addEventListener('click', () => selectMonth(null));

  els.zoomSlider.addEventListener('input', () => {
    const m = state.selectedMonth;
    const photo = m ? state.photos[m] : null;
    if (!photo) return;
    photo.zoom = parseFloat(els.zoomSlider.value);
    const clamped = clampPhotoPan(photo);
    photo.panX = clamped.panX;
    photo.panY = clamped.panY;
    els.zoomValueLabel.textContent = `${photo.zoom.toFixed(2)}\u00d7`;
    scheduleRender();
  });

  els.rotatePhotoBtn.addEventListener('click', () => {
    const m = state.selectedMonth;
    const photo = m ? state.photos[m] : null;
    if (!photo) return;
    photo.rotation = ((photo.rotation || 0) + 90) % 360;
    const clamped = clampPhotoPan(photo);
    photo.panX = clamped.panX;
    photo.panY = clamped.panY;
    scheduleRender();
  });

  els.resetFrameBtn.addEventListener('click', () => {
    const m = state.selectedMonth;
    const photo = m ? state.photos[m] : null;
    if (!photo) return;
    photo.zoom = 1;
    photo.panX = 0;
    photo.panY = 0;
    photo.rotation = 0;
    updateFramingPanel();
    scheduleRender();
  });

  els.replacePhotoBtn.addEventListener('click', () => {
    if (state.selectedMonth) openSingleUploadFor(state.selectedMonth);
  });

  els.removePhotoBtn.addEventListener('click', () => {
    if (state.selectedMonth) removeMonthPhoto(state.selectedMonth);
  });

  // Birthdays
  els.bdayMonth.addEventListener('change', syncBirthdayMaxDay);
  els.birthdayForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const mon = Number(els.bdayMonth.value);
    const maxD = daysInMonth(state.year, mon);
    const day = Math.max(1, Math.min(maxD, parseInt(els.bdayDay.value, 10) || 1));
    const name = els.bdayName.value.trim();
    if (!name) return;
    state.birthdays.push({ mon, day, name });
    els.bdayName.value = '';
    els.bdayName.focus();
    saveSettings();
    renderBirthdayList();
    scheduleRender();
  });

  // Export modal
  els.openExportBtn.addEventListener('click', openExportModal);
  els.closeExportModalBtn.addEventListener('click', closeExportModal);
  els.cancelExportBtn.addEventListener('click', closeExportModal);
  els.exportModal.addEventListener('click', (e) => {
    if (e.target === els.exportModal) closeExportModal();
  });
  els.confirmExportBtn.addEventListener('click', runPrintExport);

  // Sync month names preview when toggled inside export modal
  els.exportShowMonthNames.addEventListener('change', () => {
    state.showMonthNames = els.exportShowMonthNames.checked;
    scheduleRender();
  });

  setupPreviewInteractions();
}

// --- Bootstrap ---

async function init() {
  loadSavedSettings();

  els.titleInput.value = state.title;
  els.yearInput.value = String(state.year);
  els.holidayPresetSelect.value = state.holidayPreset;
  els.hueSlider.value = String(state.hue);

  buildColorSwatches();
  buildMonthPhotoGrid();
  initBirthdayMonthSelect();
  renderBirthdayList();
  bindEvents();
  applyLanguage();

  // Compute initial layout immediately, then re-render once custom fonts load
  currentLayout = computeLayout(els.previewCanvas.width, els.previewCanvas.height);
  scheduleRender();
  try {
    await ensureFontsLoaded();
  } catch (err) {
    console.warn('Font loading warning:', err);
  }
  scheduleRender();
}

init();
