// Classic 2025 Photo Calendar Renderer (exact port of calendar.go with 1:1 square photo frames)

export const PAGE_WIDTH_MM = 500;
export const PAGE_HEIGHT_MM = 600;

export const MONTH_NAMES_BY_LANG = {
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  de: [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
  ],
};

export const MONTH_SHORT_BY_LANG = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
};

export const WEEKDAY_NAMES_BY_LANG = {
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  de: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
};

export const MONTH_NAMES = MONTH_NAMES_BY_LANG.en;
export const WEEKDAY_NAMES = WEEKDAY_NAMES_BY_LANG.en;

const DAY_GAP = 1.25 / PAGE_WIDTH_MM;
const PIC_MON_GAP = 1.25 / PAGE_WIDTH_MM;
const PIC_SIZE = 4;
const MID_GAP = 4.0 / PAGE_WIDTH_MM;
const EDGE_GAP = 10.0 / PAGE_WIDTH_MM;
const UPPER_GAP = 45.5 / PAGE_HEIGHT_MM; // Gives exact 1:1 square photo frames (85.75 x 85.75 mm)
const MON_MON_GAP = 4.0 / PAGE_WIDTH_MM;

// --- HSL / RGB Color Utilities (matching hsv.go) ---

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

function rgbToHsl({ r, g, b }) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return { h: 0, s: 0, l };

  const s = l < 0.5 ? delta / (max + min) : delta / (2 - max - min);
  const r2 = ((max - r) / 6 + delta / 2) / delta;
  const g2 = ((max - g) / 6 + delta / 2) / delta;
  const b2 = ((max - b) / 6 + delta / 2) / delta;

  let h;
  if (r === max) h = b2 - g2;
  else if (g === max) h = 1 / 3 + r2 - b2;
  else h = 2 / 3 + g2 - r2;

  if (h < 0) h += 1;
  if (h > 1) h -= 1;
  return { h, s, l };
}

function hueToRgb(v1, v2, h) {
  let hh = h;
  if (hh < 0) hh += 1;
  if (hh > 1) hh -= 1;
  if (6 * hh < 1) return v1 + (v2 - v1) * 6 * hh;
  if (2 * hh < 1) return v2;
  if (3 * hh < 2) return v1 + (v2 - v1) * (2 / 3 - hh) * 6;
  return v1;
}

function hslToRgb({ h, s, l }) {
  if (s === 0) return { r: l, g: l, b: l };
  const v2 = l < 0.5 ? l * (1 + s) : l + s - s * l;
  const v1 = 2 * l - v2;
  return {
    r: hueToRgb(v1, v2, h + 1 / 3),
    g: hueToRgb(v1, v2, h),
    b: hueToRgb(v1, v2, h - 1 / 3),
  };
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function hslAdjust(rgb, dh, ds, dl) {
  const hsl = rgbToHsl(rgb);
  hsl.h = ((hsl.h + dh) % 1 + 1) % 1;
  hsl.s = clamp01(hsl.s + ds);
  hsl.l = clamp01(hsl.l + dl);
  return hslToRgb(hsl);
}

function rgbToCss({ r, g, b }) {
  return `rgb(${Math.floor(r * 255.99)}, ${Math.floor(g * 255.99)}, ${Math.floor(b * 255.99)})`;
}

export function getPalette(hueShift = 0) {
  // Exact 2025 base colors before swap
  const initDay = hslAdjust(hexToRgb('ffd0f1'), 0, -0.2, 0);
  const initDayHead = hslAdjust(hexToRgb('ff91de'), 0, 0, -0.25);
  const initWe = hexToRgb('a7e6ff');
  const initWeHead = hslAdjust(initWe, 0, 0.2, -0.5);
  const initHol = hslAdjust(initDay, -0.1, 0, -0.1);
  const initHolText = hslAdjust(initHol, 0, 0, -0.2);

  // Classic 2025 swap: weekdays = light blue, weekends = soft pink
  const day = hslAdjust(initWe, hueShift, 0, 0);
  const dayHead = hslAdjust(initWeHead, hueShift, 0, 0);
  const we = hslAdjust(initDay, hueShift, 0, 0);
  const weHead = hslAdjust(initDayHead, hueShift, 0, 0);
  const hol = hslAdjust(initHol, hueShift, 0, 0);
  const holText = hslAdjust(initHolText, hueShift, 0, 0);

  return {
    day: rgbToCss(day),
    dayHead: rgbToCss(dayHead),
    we: rgbToCss(we),
    weHead: rgbToCss(weHead),
    hol: rgbToCss(hol),
    holText: rgbToCss(holText),
    noday: 'rgb(237, 237, 237)',
  };
}

// --- Date & Swiss Holiday Helpers ---

export function isLeapYear(y) {
  return y % 100 !== 0 ? y % 4 === 0 : y % 400 === 0;
}

export function daysInMonth(year, month1) {
  const lens = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return month1 === 2 && isLeapYear(year) ? 29 : lens[month1];
}

// Anonymous Gregorian algorithm for Easter Sunday
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=Mar, 4=Apr
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function addDaysUTC(date, days) {
  const d = new Date(date.getTime() + days * 86400000);
  return { mon: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function nthWeekdayOfMonth(year, month1, weekday0Sun, nth) {
  const first = new Date(Date.UTC(year, month1 - 1, 1)).getUTCDay();
  const offset = (weekday0Sun - first + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

export function getHolidaysForPreset(year, preset) {
  if (preset === 'none') return [];

  const easter = easterSunday(year);
  const goodFriday = addDaysUTC(easter, -2);
  const easterMon = addDaysUTC(easter, 1);
  const ascension = addDaysUTC(easter, 39);
  const whitMon = addDaysUTC(easter, 50);

  const list = [
    { mon: 1, day: 1, name: "New Year's Day" },
    { mon: 1, day: 2, name: "Berchtold's Day" },
    { ...goodFriday, name: 'Good Friday' },
    { ...easterMon, name: 'Easter Monday' },
    { mon: 5, day: 1, name: 'Labour Day' },
    { ...ascension, name: 'Ascension' },
    { ...whitMon, name: 'Whit Monday' },
    { mon: 8, day: 1, name: 'National Day' },
    { mon: 12, day: 25, name: 'Christmas Day' },
    { mon: 12, day: 26, name: "Saint Stephen's Day" },
  ];

  if (preset === 'zurich') {
    // Sechseläuten: typically 3rd Monday of April (pushed to 4th if colliding with Easter Monday)
    let sechDay = nthWeekdayOfMonth(year, 4, 1, 3);
    if (easterMon.mon === 4 && easterMon.day === sechDay) {
      sechDay += 7;
    }
    const knabenDay = nthWeekdayOfMonth(year, 9, 1, 2); // 2nd Monday of September
    list.push(
      { mon: 4, day: sechDay, name: 'Sechseläuten' },
      { mon: 9, day: knabenDay, name: 'Knabenschiessen' },
      { mon: 12, day: 24, name: 'Christmas Eve' },
      { mon: 12, day: 31, name: "New Year's Eve" },
    );
  }

  return list;
}

// --- Geometry Computation ---

export function computeLayout(pageWidth, pageHeight) {
  const ddGap = pageWidth * DAY_GAP;
  const pmGap = pageWidth * PIC_MON_GAP;
  const colGap = pageWidth * MID_GAP;
  const lrGap = pageWidth * EDGE_GAP;

  const bannerHeight = pageHeight * UPPER_GAP;
  const topGap = pageWidth * EDGE_GAP + bannerHeight;
  const botGap = pageWidth * EDGE_GAP;
  const monmonGap = pageWidth * MON_MON_GAP;

  const DW =
    (pageWidth - 12 * ddGap - 2 * (PIC_SIZE - 1) * ddGap - colGap - 2 * pmGap - 2 * lrGap) /
    (14 + 2 * PIC_SIZE);
  const PW = DW * PIC_SIZE + (PIC_SIZE - 1) * ddGap;
  const MH = (pageHeight - topGap - botGap - 5 * monmonGap) / 6;
  const monWidth = 7 * DW + 6 * ddGap;

  const months = [];
  for (let m = 1; m <= 12; m++) {
    const monX = (m - 1) % 2;
    const monY = Math.floor((m - 1) / 2);
    const picX = lrGap + monX * (monWidth + PW + pmGap + colGap);
    const picY = topGap + monY * (MH + monmonGap);
    const gridX = picX + PW + pmGap;
    const gridY = picY;
    months.push({
      month: m,
      picRect: { x: picX, y: picY, w: PW, h: MH },
      gridRect: { x: gridX, y: gridY, w: monWidth, h: MH },
    });
  }

  return {
    pageWidth,
    pageHeight,
    pixPerMM: pageWidth / PAGE_WIDTH_MM,
    ddGap,
    pmGap,
    colGap,
    lrGap,
    bannerHeight,
    topGap,
    botGap,
    monmonGap,
    DW,
    PW,
    MH,
    monWidth,
    months,
  };
}

// Clamp panX/panY (expressed as fractions of square size S) so the image always covers the square.
export function clampPhotoPan(photo) {
  if (!photo || !photo.img) return { panX: 0, panY: 0 };
  const rot = ((photo.rotation || 0) % 360 + 360) % 360;
  const effW = rot % 180 === 0 ? photo.width : photo.height;
  const effH = rot % 180 === 0 ? photo.height : photo.width;
  const zoom = Math.max(1, photo.zoom || 1);
  // In normalized square units (S = 1)
  const baseScale = Math.max(1 / effW, 1 / effH);
  const drawW = effW * baseScale * zoom;
  const drawH = effH * baseScale * zoom;
  const maxPanX = Math.max(0, (drawW - 1) / 2);
  const maxPanY = Math.max(0, (drawH - 1) / 2);
  return {
    panX: Math.max(-maxPanX, Math.min(maxPanX, photo.panX || 0)),
    panY: Math.max(-maxPanY, Math.min(maxPanY, photo.panY || 0)),
  };
}

// --- Font Loading ---

let fontsLoadedPromise = null;

export function ensureFontsLoaded() {
  if (fontsLoadedPromise) return fontsLoadedPromise;
  fontsLoadedPromise = (async () => {
    const specs = [
      ['DancingScriptCal', './fonts/DancingScript-VariableFont_wght.ttf'],
      ['RobotoBoldCal', './fonts/Roboto-Bold.ttf'],
      ['RobotoBoldCondCal', './fonts/Roboto-BoldCondensed.ttf'],
    ];
    await Promise.all(
      specs.map(async ([family, url]) => {
        const face = new FontFace(family, `url(${url})`);
        await face.load();
        document.fonts.add(face);
      }),
    );
    await document.fonts.ready;
  })();
  return fontsLoadedPromise;
}

// --- Main Canvas Renderer ---

/**
 * Renders the full calendar onto `canvas`.
 * @param {HTMLCanvasElement} canvas
 * @param {object} state
 * @param {object} options { isPreview?: boolean, selectedMonth?: number|null, showEmptyHints?: boolean }
 */
export function renderCalendar(canvas, state, options = {}) {
  const { isPreview = false, selectedMonth = null, showEmptyHints = false } = options;
  const ctx = canvas.getContext('2d', { alpha: true });
  const w = canvas.width;
  const h = canvas.height;
  const layout = computeLayout(w, h);
  const palette = getPalette(state.hue || 0);
  const year = state.year || 2027;

  // Build lookup sets for holidays & birthdays
  const presetHolidays = getHolidaysForPreset(year, state.holidayPreset || 'swiss');
  const holidaySet = new Set();
  for (const hl of presetHolidays) {
    holidaySet.add(`${hl.mon}-${hl.day}`);
  }
  for (const hl of state.customHolidays || []) {
    holidaySet.add(`${hl.mon}-${hl.day}`);
  }

  const birthdayMap = new Map();
  for (const b of state.birthdays || []) {
    if (!b.name || !b.name.trim()) continue;
    const key = `${b.mon}-${b.day}`;
    if (!birthdayMap.has(key)) birthdayMap.set(key, []);
    birthdayMap.get(key).push(b.name.trim());
  }

  // 1. White page background
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // 2. Top banner title
  const titleText = (state.title || '').trim();
  if (titleText) {
    ctx.save();
    let titleFontSize = layout.bannerHeight * 0.62;
    ctx.font = `${titleFontSize}px DancingScriptCal, cursive`;
    const maxTitleW = w - 2 * layout.lrGap;
    const measured = ctx.measureText(titleText).width;
    if (measured > maxTitleW && measured > 0) {
      titleFontSize *= maxTitleW / measured;
      ctx.font = `${titleFontSize}px DancingScriptCal, cursive`;
    }
    ctx.fillStyle = palette.dayHead;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titleText, w / 2, layout.topGap - layout.bannerHeight * 0.5);
    ctx.restore();
  }

  // 3. Render all 12 months
  const lang = state.lang === 'de' ? 'de' : 'en';
  for (const slot of layout.months) {
    drawMonthGrid(ctx, layout, slot, year, palette, holidaySet, birthdayMap, lang);
    drawMonthPhoto(ctx, layout, slot, state, { isPreview, selectedMonth, showEmptyHints, lang });
  }

  ctx.restore();
  return layout;
}

function drawMonthGrid(ctx, layout, slot, year, palette, holidaySet, birthdayMap, lang = 'en') {
  const { month, gridRect } = slot;
  const weekdays = WEEKDAY_NAMES_BY_LANG[lang] || WEEKDAY_NAMES_BY_LANG.en;
  const maxDay = daysInMonth(year, month);
  // JS getUTCDay(): 0=Sun..6=Sat -> convert to Monday=0..Sunday=6
  const firstDowMon = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const rows = Math.ceil((firstDowMon + maxDay) / 7);

  const ddGap = layout.ddGap;
  const DW = layout.DW;
  const MH = gridRect.h;

  // Match calendar.go: rows * dh + dh/2 + rows * ddGap = MH
  const dh = (MH - rows * ddGap) / (rows + 0.5);
  const pureDH = (MH - 5 * ddGap) / 5.5;
  const headerH = dh * 0.5;

  const gx = gridRect.x;
  const gy = gridRect.y;

  // Header bar (Monday..Sunday / Montag..Sonntag)
  let dayFontPx = pureDH * 0.225;
  ctx.font = `700 ${dayFontPx}px RobotoBoldCondCal, sans-serif`;
  let maxWeekdayW = 0;
  for (const name of weekdays) {
    maxWeekdayW = Math.max(maxWeekdayW, ctx.measureText(name).width);
  }
  if (maxWeekdayW > DW * 0.9) {
    dayFontPx *= (DW * 0.9) / maxWeekdayW;
  }

  for (let i = 0; i < 7; i++) {
    const x0 = gx + i * (DW + ddGap);
    const y0 = gy;
    ctx.fillStyle = i >= 5 ? palette.weHead : palette.dayHead;
    ctx.fillRect(x0, y0, DW, headerH);

    ctx.font = `700 ${dayFontPx}px RobotoBoldCondCal, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(weekdays[i], x0 + DW * 0.5, y0 + headerH * 0.53);
  }

  // Day cells
  const baseDateFontPx = pureDH * 0.23;

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < 7; i++) {
      const cellIdx = j * 7 + i;
      const d = cellIdx - firstDowMon + 1;
      const inMonth = d >= 1 && d <= maxDay;
      const isWeekend = i >= 5;
      const isHoliday = inMonth && holidaySet.has(`${month}-${d}`);
      const bdays = inMonth ? birthdayMap.get(`${month}-${d}`) || [] : [];

      const x0 = gx + i * (DW + ddGap);
      const y0 = gy + headerH + ddGap + j * (dh + ddGap);

      let bg = palette.noday;
      let fg = palette.dayHead;
      if (inMonth) {
        if (isWeekend) {
          bg = palette.we;
          fg = palette.weHead;
        } else if (isHoliday) {
          bg = palette.hol;
          fg = palette.holText;
        } else {
          bg = palette.day;
          fg = palette.dayHead;
        }
      }

      ctx.fillStyle = bg;
      ctx.fillRect(x0, y0, DW, dh);

      if (inMonth) {
        // Date number (bottom-left)
        ctx.font = `700 ${baseDateFontPx}px RobotoBoldCal, sans-serif`;
        ctx.fillStyle = fg;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(String(d), x0 + DW * 0.06, y0 + dh * 0.91);

        // Birthdays (top-right, auto-fit width, stack if multiple on same day)
        if (bdays.length > 0) {
          const maxTextW = DW * 0.88;
          let bFontPx = bdays.length > 1 ? baseDateFontPx * 0.86 : baseDateFontPx;
          ctx.font = `700 ${bFontPx}px RobotoBoldCal, sans-serif`;
          let widest = 0;
          for (const name of bdays) {
            widest = Math.max(widest, ctx.measureText(name).width);
          }
          if (widest > maxTextW && widest > 0) {
            bFontPx = Math.max(baseDateFontPx * 0.56, bFontPx * (maxTextW / widest));
            ctx.font = `700 ${bFontPx}px RobotoBoldCal, sans-serif`;
          }
          ctx.fillStyle = fg;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'top';
          const lineH = bFontPx * 1.12;
          bdays.slice(0, 2).forEach((name, idx) => {
            ctx.fillText(name, x0 + DW * 0.95, y0 + dh * 0.06 + idx * lineH, maxTextW);
          });
        }
      }
    }
  }
}

function drawMonthPhoto(ctx, layout, slot, state, options) {
  const { month, picRect } = slot;
  const { x, y, w, h } = picRect;
  const photo = state.photos ? state.photos[month] : null;
  const pmm = layout.pixPerMM;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (photo && photo.img) {
    const rot = ((photo.rotation || 0) % 360 + 360) % 360;
    const effW = rot % 180 === 0 ? photo.width : photo.height;
    const effH = rot % 180 === 0 ? photo.height : photo.width;
    const zoom = Math.max(1, photo.zoom || 1);
    const { panX, panY } = clampPhotoPan(photo);

    const baseScale = Math.max(w / effW, h / effH);
    const scale = baseScale * zoom;

    ctx.save();
    ctx.translate(x + w / 2 + panX * w, y + h / 2 + panY * h);
    if (rot !== 0) {
      ctx.rotate((rot * Math.PI) / 180);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      photo.img,
      (-photo.width * scale) / 2,
      (-photo.height * scale) / 2,
      photo.width * scale,
      photo.height * scale,
    );
    ctx.restore();
  } else {
    // Empty photo slot: clean light fill in preview + dotted grey outline strictly inside the square
    if (options.isPreview) {
      ctx.fillStyle = '#f6f7f9';
      ctx.fillRect(x, y, w, h);
    }
    drawDottedSquareOutline(ctx, x, y, w, h, pmm);

    if (options.isPreview && options.showEmptyHints) {
      ctx.save();
      ctx.fillStyle = '#9aa3b2';
      ctx.font = `600 ${Math.max(11, h * 0.075)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const emptyLabel = options.lang === 'de' ? 'Foto wählen' : 'Drop photo';
      ctx.fillText(emptyLabel, x + w / 2, y + h * 0.56);
      ctx.restore();
    }
  }

  // Month name with velvety dual-layer shadow (clipped strictly inside the photo square)
  if (state.showMonthNames !== false) {
    const monthNames = MONTH_NAMES_BY_LANG[options.lang] || MONTH_NAMES_BY_LANG.en;
    const monText = monthNames[month - 1];
    const monFontPx = h * 0.19;
    const tx = x + w * 0.06;
    const ty = y + h * 0.03;

    ctx.save();
    ctx.font = `${monFontPx}px DancingScriptCal, cursive`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';

    // Layer 1: tight halo directly around the script strokes for crisp readability on bright snow/sky
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 0.85 * pmm;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillText(monText, tx, ty);
    ctx.fillText(monText, tx, ty);

    // Layer 2: wider soft ambient shadow slightly offset down-right
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 2.4 * pmm;
    ctx.shadowOffsetX = 0.2 * pmm;
    ctx.shadowOffsetY = 0.32 * pmm;
    ctx.fillText(monText, tx, ty);

    // Layer 3: clean crisp opaque white foreground text
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillText(monText, tx, ty);
    ctx.restore();
  }

  ctx.restore();

  // Selection highlight ring in live preview only
  if (options.isPreview && options.selectedMonth === month) {
    ctx.save();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = Math.max(2, 0.9 * pmm);
    ctx.strokeRect(x + ctx.lineWidth / 2, y + ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
    ctx.restore();
  }
}

function drawDottedSquareOutline(ctx, x, y, w, h, pmm) {
  const inset = 0.375 * pmm; // 6 px at 16 px/mm
  const radius = Math.max(0.8, 0.22 * pmm); // 3.5 px at 16 px/mm
  const count = 68;
  const x0 = x + inset;
  const y0 = y + inset;
  const x1 = x + w - inset;
  const y1 = y + h - inset;
  const stepX = (x1 - x0) / count;
  const stepY = (y1 - y0) / count;

  ctx.save();
  ctx.fillStyle = 'rgb(155, 155, 155)';
  ctx.beginPath();
  for (let i = 0; i <= count; i++) {
    const fx = x0 + i * stepX;
    ctx.moveTo(fx + radius, y0);
    ctx.arc(fx, y0, radius, 0, Math.PI * 2);
    ctx.moveTo(fx + radius, y1);
    ctx.arc(fx, y1, radius, 0, Math.PI * 2);
  }
  for (let i = 1; i < count; i++) {
    const fy = y0 + i * stepY;
    ctx.moveTo(x0 + radius, fy);
    ctx.arc(x0, fy, radius, 0, Math.PI * 2);
    ctx.moveTo(x1 + radius, fy);
    ctx.arc(x1, fy, radius, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

// --- Print DPI Metadata Patchers (so print shops auto-detect 500 x 600 mm) ---

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export async function patchPngDpi(blob, pixPerMM) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  // PNG signature (8 bytes) + IHDR chunk (4 len + 4 type + 13 data + 4 crc = 25 bytes) = 33 bytes
  if (buf.length < 33 || buf[0] !== 0x89 || buf[1] !== 0x50) return blob;

  const ppm = Math.round(pixPerMM * 1000); // pixels per meter
  const chunk = new Uint8Array(4 + 4 + 9 + 4);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9); // data length
  chunk[4] = 0x70; // 'p'
  chunk[5] = 0x48; // 'H'
  chunk[6] = 0x59; // 'Y'
  chunk[7] = 0x73; // 's'
  view.setUint32(8, ppm);
  view.setUint32(12, ppm);
  chunk[16] = 1; // unit = meter
  view.setUint32(17, crc32(chunk.subarray(4, 17)));

  const out = new Uint8Array(buf.length + chunk.length);
  out.set(buf.subarray(0, 33), 0);
  out.set(chunk, 33);
  out.set(buf.subarray(33), 33 + chunk.length);
  return new Blob([out], { type: 'image/png' });
}

export async function patchJpegDpi(blob, pixPerMM) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  const dpi = Math.round(pixPerMM * 25.4);
  // Check for standard JFIF APP0 marker right after SOI (FF D8 FF E0 .. .. 'J' 'F' 'I' 'F' 00)
  if (
    buf.length > 20 &&
    buf[0] === 0xff && buf[1] === 0xd8 &&
    buf[2] === 0xff && buf[3] === 0xe0 &&
    buf[6] === 0x4a && buf[7] === 0x46 && buf[8] === 0x49 && buf[9] === 0x46 && buf[10] === 0x00
  ) {
    buf[13] = 1; // units = dots per inch
    buf[14] = (dpi >> 8) & 0xff;
    buf[15] = dpi & 0xff;
    buf[16] = (dpi >> 8) & 0xff;
    buf[17] = dpi & 0xff;
    return new Blob([buf], { type: 'image/jpeg' });
  }
  return blob;
}
