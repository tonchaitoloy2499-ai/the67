window.Room210Notifications = (() => {
  const { getOutfits, getClassesForDay, getAlertSettings, saveAlertSettings } = window.Room210Data;
  let lastTriggeredKey = '';

  function playChime() {
    const settings = getAlertSettings();
    if (!settings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.08, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.36);
      });
    } catch {}
  }

  function buildAlertMessage(kind, refDate = new Date()) {
    const outfits = getOutfits();
    const targetDate = new Date(refDate);
    if (kind === 'evening') {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    const dow = targetDate.getDay();
    const outfit = outfits[dow] || outfits[1];
    const classes = getClassesForDay(dow);
    const firstClass = classes[0]
      ? ` • คาบแรก ${classes[0].start} ${classes[0].subject}${classes[0].room ? ` (${classes[0].room})` : ''}`
      : '';

    if (kind === 'evening') {
      return {
        emoji: '🌙',
        title: `เตรียมชุดพรุ่งนี้ (${outfit.dayName}) • ห้อง 2/10`,
        body: `ต้องใส่ "${outfit.title}"${firstClass}`
      };
    }
    return {
      emoji: '🌅',
      title: `แจ้งเตือนเช้านี้ (${outfit.dayName}) • ห้อง 2/10`,
      body: `วันนี้ใส่ "${outfit.title}" — ${outfit.tagline}${firstClass}`
    };
  }

  function showInAppBanner(msg) {
    const banner = document.getElementById('inAppAlertBanner');
    const emojiEl = document.getElementById('inAppAlertEmoji');
    const titleEl = document.getElementById('inAppAlertTitle');
    const bodyEl = document.getElementById('inAppAlertBody');
    if (!banner || !titleEl || !bodyEl) return;
    if (emojiEl) emojiEl.textContent = msg.emoji || '🔔';
    titleEl.textContent = msg.title;
    bodyEl.textContent = msg.body;
    banner.classList.remove('hidden');
  }

  function triggerAlert(kind, { isTest = false } = {}) {
    const msg = buildAlertMessage(kind, new Date());
    if (isTest) msg.title = `[ทดสอบ] ${msg.title}`;
    showInAppBanner(msg);
    playChime();

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(msg.title, {
          body: msg.body,
          icon: './icons/icon-192.png'
        });
      } catch {}
    }
    if (window.Room210App?.toast) {
      window.Room210App.toast(msg.title);
    }
  }

  function updatePermissionUI() {
    const bar = document.getElementById('permissionStatusBar');
    const badge = document.getElementById('notifStatusBadge');
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';

    if (badge) {
      badge.textContent = perm === 'granted' ? 'เปิดแล้ว' : 'แจ้งเตือน';
    }
    if (!bar) return;

    if (perm === 'granted') {
      bar.className = 'permission-status-bar status-ok';
      bar.innerHTML = '✅ <strong>อนุญาตการแจ้งเตือนเบราว์เซอร์แล้ว</strong> ระบบจะเด้งแจ้งเตือนเมื่อถึงเวลาที่ตั้งไว้ขณะเปิดหน้าเว็บ';
    } else if (perm === 'denied') {
      bar.className = 'permission-status-bar status-warn';
      bar.innerHTML = '⚠️ <strong>การแจ้งเตือนถูกบล็อกในเบราว์เซอร์</strong> กดไอคอนแม่กุญแจ/การตั้งค่าแถบที่อยู่เพื่อเปิดสิทธิ์ หรือใช้ไฟล์ <code>.ics</code> ลงปฏิทินมือถือ';
    } else {
      bar.className = 'permission-status-bar';
      bar.innerHTML = '🔔 <strong>ยังไม่ได้เปิดสิทธิ์แจ้งเตือนเบราว์เซอร์</strong> กดปุ่ม "เปิดสิทธิ์แจ้งเตือนเบราว์เซอร์" ด้านบนขวา';
    }
  }

  async function requestPermission() {
    if (!('Notification' in window)) {
      window.Room210App?.toast('เบราว์เซอร์นี้ไม่รองรับ Web Notification');
      return;
    }
    const res = await Notification.requestPermission();
    updatePermissionUI();
    if (res === 'granted') {
      triggerAlert('evening', { isTest: true });
    }
  }

  function checkScheduleTick(now = new Date()) {
    const settings = getAlertSettings();
    const dow = now.getDay();
    if (!settings.includeWeekend && (dow === 0 || dow === 6)) return;

    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const ymd = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

    if (settings.morningEnabled && hhmm === settings.morningTime) {
      const key = `m-${ymd}-${hhmm}`;
      if (lastTriggeredKey !== key) {
        lastTriggeredKey = key;
        triggerAlert('morning');
      }
    }
    if (settings.eveningEnabled && hhmm === settings.eveningTime) {
      const key = `e-${ymd}-${hhmm}`;
      if (lastTriggeredKey !== key) {
        lastTriggeredKey = key;
        triggerAlert('evening');
      }
    }
  }

  function downloadIcs() {
    const settings = getAlertSettings();
    const outfits = getOutfits();
    const pad = (n) => String(n).padStart(2, '0');
    const now = new Date();
    const dtstamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//P.TECH Room 2/10//Outfit & Class Alert//TH',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];

    const addEvent = (uid, timeStr, summary, desc) => {
      const [h, m] = (timeStr || '08:00').split(':').map(Number);
      const start = new Date();
      start.setHours(h || 0, m || 0, 0, 0);
      if (start <= new Date()) start.setDate(start.getDate() + 1);
      const end = new Date(start.getTime() + 15 * 60000);
      const fmtLocal = (d) =>
        `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}@ptech210.local`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART:${fmtLocal(start)}`,
        `DTEND:${fmtLocal(end)}`,
        'RRULE:FREQ=DAILY',
        `SUMMARY:${summary}`,
        `DESCRIPTION:${desc}`,
        'END:VEVENT'
      );
    };

    const sampleTomorrow = outfits[(new Date().getDay() + 1) % 7];
    const sampleToday = outfits[new Date().getDay()];

    if (settings.eveningEnabled) {
      addEvent(
        'evening-210',
        settings.eveningTime,
        `เตรียมชุดพรุ่งนี้ (${sampleTomorrow.title}) • ห้อง 2/10`,
        `แจ้งเตือนเตรียมชุดล่วงหน้าสำหรับ ${sampleTomorrow.dayName}: ${sampleTomorrow.title}`
      );
    }
    if (settings.morningEnabled) {
      addEvent(
        'morning-210',
        settings.morningTime,
        `ชุดวันนี้ (${sampleToday.title}) • ห้อง 2/10`,
        `แจ้งเตือนก่อนไปวิทยาลัย P.TECH: ${sampleToday.title} (${sampleToday.tagline})`
      );
    }

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ptech-room-2-10-alerts.ics';
    a.click();
    URL.revokeObjectURL(url);
    window.Room210App?.toast('ดาวน์โหลดไฟล์ปฏิทิน (.ics) แล้ว');
  }

  function bindControls() {
    const eveningToggle = document.getElementById('eveningEnabledToggle');
    const eveningTime = document.getElementById('eveningTimeInput');
    const morningToggle = document.getElementById('morningEnabledToggle');
    const morningTime = document.getElementById('morningTimeInput');
    const weekendToggle = document.getElementById('includeWeekendToggle');
    const soundToggle = document.getElementById('soundEnabledToggle');

    const s = getAlertSettings();
    if (eveningToggle) eveningToggle.checked = s.eveningEnabled;
    if (eveningTime) eveningTime.value = s.eveningTime;
    if (morningToggle) morningToggle.checked = s.morningEnabled;
    if (morningTime) morningTime.value = s.morningTime;
    if (weekendToggle) weekendToggle.checked = s.includeWeekend;
    if (soundToggle) soundToggle.checked = s.soundEnabled;

    const persist = () => {
      saveAlertSettings({
        eveningEnabled: eveningToggle ? eveningToggle.checked : true,
        eveningTime: eveningTime?.value || '18:00',
        morningEnabled: morningToggle ? morningToggle.checked : true,
        morningTime: morningTime?.value || '05:00',
        includeWeekend: weekendToggle ? weekendToggle.checked : true,
        soundEnabled: soundToggle ? soundToggle.checked : true
      });
      window.Room210App?.renderAll();
    };

    [eveningToggle, eveningTime, morningToggle, morningTime, weekendToggle, soundToggle].forEach((el) => {
      el?.addEventListener('change', persist);
    });

    document.getElementById('requestPermissionBtn')?.addEventListener('click', requestPermission);
    document.getElementById('testEveningBtn')?.addEventListener('click', () => triggerAlert('evening', { isTest: true }));
    document.getElementById('testMorningBtn')?.addEventListener('click', () => triggerAlert('morning', { isTest: true }));
    document.getElementById('testEveningAlertQuickBtn')?.addEventListener('click', () => triggerAlert('evening', { isTest: true }));
    document.getElementById('downloadIcsBtn')?.addEventListener('click', downloadIcs);
    document.getElementById('dismissAlertBannerBtn')?.addEventListener('click', () => {
      document.getElementById('inAppAlertBanner')?.classList.add('hidden');
    });

    updatePermissionUI();
  }

  return {
    bindControls,
    checkScheduleTick,
    triggerAlert,
    updatePermissionUI
  };
})();