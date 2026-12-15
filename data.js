window.Room210Data = (() => {
  const STORAGE_KEYS = {
    schedule: 'ptech_210_schedule_v1',
    outfits: 'ptech_210_outfits_v1',
    peColors: 'ptech_210_pe_colors_v1',
    alerts: 'ptech_210_alerts_v1',
    theme: 'ptech_210_theme_v1'
  };

  const DEFAULT_OUTFITS = {
    1: {
      dayName: 'วันจันทร์',
      english: 'Monday Uniform',
      title: 'ชุดนักศึกษา',
      shortTitle: 'นักศึกษา',
      tagline: 'สุภาพ เรียบร้อย พร้อมเข้าเรียน',
      emoji: '👔',
      accent: '#C4B5FD',
      checklist: ['เสื้อนักศึกษาถูกระเบียบ', 'กางเกง/กระโปรงตามระเบียบ', 'เข็มขัดและรองเท้าเรียบร้อย']
    },
    2: {
      dayName: 'วันอังคาร',
      english: 'Tuesday PE Suit',
      title: 'ชุดพละ',
      shortTitle: 'ชุดพละ',
      tagline: 'คล่องตัว พร้อมลุยคาบพละและเรียน',
      emoji: '🏃',
      accent: '#F9A8D4',
      checklist: ['เสื้อพละห้อง/วิทยาลัย', 'กางเกงวอร์มหรือกางเกงพละ', 'รองเท้าผ้าใบ/พละพร้อม']
    },
    3: {
      dayName: 'วันพุธ',
      english: 'Wednesday PE Suit',
      title: 'ชุดพละ',
      shortTitle: 'ชุดพละ',
      tagline: 'แต่งกายชุดพละตามตารางห้อง 2/10',
      emoji: '🏃',
      accent: '#86EFAC',
      checklist: ['เสื้อพละตามที่ตั้งค่าไว้', 'กางเกงพละเรียบร้อย', 'เตรียมสมุด/อุปกรณ์การเรียน']
    },
    4: {
      dayName: 'วันพฤหัสบดี',
      english: 'Thursday Uniform',
      title: 'ชุดนักศึกษา',
      shortTitle: 'นักศึกษา',
      tagline: 'ชุดนักศึกษาเต็มยศ พร้อมเรียน',
      emoji: '👔',
      accent: '#FDE047',
      checklist: ['เสื้อนักศึกษาเรียบร้อย', 'ป้ายชื่อ / เข็มกลัดพร้อม', 'เช็กตารางวิชาก่อนออกจากบ้าน']
    },
    5: {
      dayName: 'วันศุกร์',
      english: 'Friday Casual',
      title: 'ชุดไปรเวท',
      shortTitle: 'ไปรเวท',
      tagline: 'สุภาพเรียบร้อยตามระเบียบวิทยาลัย',
      emoji: '👕',
      accent: '#FDBA74',
      checklist: ['เสื้อสุภาพไม่โป๊/ไม่รัดเกินไป', 'กางเกง/กระโปรงสุภาพ', 'รองเท้าเรียบร้อย']
    },
    6: {
      dayName: 'วันเสาร์',
      english: 'Saturday',
      title: 'วันหยุด / ชุดลำลอง',
      shortTitle: 'วันหยุด',
      tagline: 'พักผ่อนหรือเตรียมตัวสำหรับสัปดาห์ใหม่',
      emoji: '🌤️',
      accent: '#93C5FD',
      checklist: ['พักผ่อนให้เต็มที่', 'เช็กตารางวันจันทร์ล่วงหน้า']
    },
    0: {
      dayName: 'วันอาทิตย์',
      english: 'Sunday Prep',
      title: 'เตรียมชุดวันจันทร์',
      shortTitle: 'เตรียมชุด',
      tagline: 'เย็นนี้ 18:00 น. เตรียมชุดนักศึกษา',
      emoji: '🌙',
      accent: '#A5B4FC',
      checklist: ['เตรียมชุดนักศึกษาสำหรับวันจันทร์', 'จัดกระเป๋าและอุปกรณ์การเรียน']
    }
  };

  const SAMPLE_CLASSES = [
    { id: 'c1', day: 1, code: '20204-2001', subject: 'การเขียนโปรแกรมเบื้องต้น', start: '08:30', end: '10:30', room: 'อาคาร 4 ห้อง 423', teacher: 'อ.สมชาย' },
    { id: 'c2', day: 1, code: '20000-1402', subject: 'คณิตศาสตร์คอมพิวเตอร์', start: '10:30', end: '12:30', room: 'อาคาร 2 ห้อง 214', teacher: 'อ.วิภา' },
    { id: 'c3', day: 2, code: '20000-1602', subject: 'พลศึกษาเพื่อพัฒนาสุขภาพ', start: '08:30', end: '10:30', room: 'สนามกีฬา P.TECH', teacher: 'อ.กิตติ' },
    { id: 'c4', day: 2, code: '20204-2003', subject: 'ระบบฐานข้อมูลเบื้องต้น', start: '13:00', end: '15:30', room: 'อาคาร 4 ห้อง 421', teacher: 'อ.นภา' },
    { id: 'c5', day: 3, code: '20000-1603', subject: 'กิจกรรมพละ / สันทนาการ', start: '09:00', end: '11:00', room: 'ลานอเนกประสงค์', teacher: 'อ.กิตติ' },
    { id: 'c6', day: 4, code: '20204-2004', subject: 'การพัฒนาเว็บไซต์', start: '08:30', end: '11:30', room: 'อาคาร 4 ห้อง 423', teacher: 'อ.ณัฐพล' },
    { id: 'c7', day: 5, code: '20000-1205', subject: 'ภาษาอังกฤษเพื่อการสื่อสาร', start: '09:00', end: '11:00', room: 'อาคาร 3 ห้อง 305', teacher: 'อ.มณี' }
  ];

  const DEFAULT_PE_COLORS = [
    { id: 'navy', name: 'กรมท่า / น้ำเงินเข้ม', hex: '#1e3a8a' },
    { id: 'blue', name: 'น้ำเงิน / ฟ้า', hex: '#2563eb' },
    { id: 'red', name: 'แดง / แดงเลือดหมู', hex: '#dc2626' },
    { id: 'white', name: 'ขาว / เทาอ่อน', hex: '#f8fafc' },
    { id: 'green', name: 'เขียว', hex: '#16a34a' },
    { id: 'black', name: 'ดำ / เทาเข้ม', hex: '#1e293b' }
  ];

  const DEFAULT_ALERTS = {
    eveningEnabled: true,
    eveningTime: '18:00',
    morningEnabled: true,
    morningTime: '05:00',
    includeWeekend: true,
    soundEnabled: true
  };

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : structuredClone(fallback);
    } catch {
      return structuredClone(fallback);
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function getClasses() {
    const list = readJson(STORAGE_KEYS.schedule, SAMPLE_CLASSES);
    return Array.isArray(list) ? list : [];
  }

  function saveClasses(list) {
    writeJson(STORAGE_KEYS.schedule, list);
  }

  function getOutfits() {
    const saved = readJson(STORAGE_KEYS.outfits, {});
    const merged = {};
    for (const k of Object.keys(DEFAULT_OUTFITS)) {
      merged[k] = { ...DEFAULT_OUTFITS[k], ...(saved[k] || {}) };
    }
    return merged;
  }

  function saveOutfits(outfits) {
    writeJson(STORAGE_KEYS.outfits, outfits);
  }

  function resetOutfits() {
    localStorage.removeItem(STORAGE_KEYS.outfits);
    return getOutfits();
  }

  function getPeColors() {
    const saved = readJson(STORAGE_KEYS.peColors, null);
    return Array.isArray(saved) && saved.length ? saved : structuredClone(DEFAULT_PE_COLORS);
  }

  function savePeColors(colors) {
    writeJson(STORAGE_KEYS.peColors, colors);
  }

  function resetPeColors() {
    localStorage.removeItem(STORAGE_KEYS.peColors);
    return getPeColors();
  }

  function getAlertSettings() {
    return { ...DEFAULT_ALERTS, ...readJson(STORAGE_KEYS.alerts, DEFAULT_ALERTS) };
  }

  function saveAlertSettings(settings) {
    writeJson(STORAGE_KEYS.alerts, settings);
  }

  function getTheme() {
    return localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  }

  function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }

  function getClassesForDay(dayIndex, classes = getClasses()) {
    return classes
      .filter((c) => Number(c.day) === Number(dayIndex))
      .sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  }

  function getNextAlertInfo(now = new Date(), settings = getAlertSettings()) {
    const candidates = [];
    const parseTime = (str) => {
      const [h, m] = (str || '00:00').split(':').map(Number);
      return { h: Number.isFinite(h) ? h : 0, m: Number.isFinite(m) ? m : 0 };
    };

    const ev = parseTime(settings.eveningTime);
    const mo = parseTime(settings.morningTime);

    for (let offset = 0; offset <= 2; offset++) {
      const base = new Date(now);
      base.setDate(now.getDate() + offset);
      const dow = base.getDay();
      const allow = settings.includeWeekend || (dow >= 1 && dow <= 5);
      if (!allow) continue;

      if (settings.morningEnabled) {
        const dMo = new Date(base);
        dMo.setHours(mo.h, mo.m, 0, 0);
        if (dMo > now) candidates.push({ type: 'morning', date: dMo });
      }
      if (settings.eveningEnabled) {
        const dEv = new Date(base);
        dEv.setHours(ev.h, ev.m, 0, 0);
        if (dEv > now) candidates.push({ type: 'evening', date: dEv });
      }
    }

    if (!candidates.length) return null;
    candidates.sort((a, b) => a.date - b.date);
    const next = candidates[0];
    const diffMs = next.date - now;
    const totalMin = Math.max(0, Math.floor(diffMs / 60000));
    const hrs = Math.floor(totalMin / 60);
    const mins = totalMin % 60;
    const label = next.type === 'evening' ? 'เตือนเย็น' : 'เตือนเช้า';
    const timeStr = `${String(next.date.getHours()).padStart(2, '0')}:${String(next.date.getMinutes()).padStart(2, '0')}`;
    const countdown = hrs > 0 ? `${label} ${timeStr} (อีก ${hrs} ชม. ${mins} น.)` : `${label} ${timeStr} (อีก ${mins} นาที)`;
    return { ...next, countdown };
  }

  return {
    DEFAULT_OUTFITS,
    SAMPLE_CLASSES,
    DEFAULT_PE_COLORS,
    getClasses,
    saveClasses,
    getOutfits,
    saveOutfits,
    resetOutfits,
    getPeColors,
    savePeColors,
    resetPeColors,
    getAlertSettings,
    saveAlertSettings,
    getTheme,
    saveTheme,
    getClassesForDay,
    getNextAlertInfo
  };
})();