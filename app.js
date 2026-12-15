window.Room210App = (() => {
  const {
    SAMPLE_CLASSES,
    getClasses,
    saveClasses,
    getOutfits,
    saveOutfits,
    resetOutfits,
    getTheme,
    saveTheme,
    getClassesForDay,
    getNextAlertInfo
  } = window.Room210Data;

  let selectedDay = new Date().getDay() >= 1 && new Date().getDay() <= 5 ? new Date().getDay() : 1;
  let scheduleViewMode = 'daily';
  let customizeMode = false;
  let deferredPrompt = null;

  function toast(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = message;
    container.appendChild(item);
    setTimeout(() => item.remove(), 2800);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function switchTab(tabName) {
    if (!tabName) return;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tabName}`));
    const targetPanel = document.getElementById(`tab-${tabName}`);
    targetPanel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function updateClockAndCountdown() {
    const now = new Date();
    const clockEl = document.getElementById('liveClockLabel');
    const phoneTimeEl = document.getElementById('bentoPhoneTime');
    const nextEl = document.getElementById('nextAlertCountdownText');

    if (clockEl) {
      clockEl.textContent = now.toLocaleDateString('th-TH', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }) + ` • ${now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} น.`;
    }
    if (phoneTimeEl) {
      phoneTimeEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }

    const nextAlert = getNextAlertInfo(now);
    if (nextEl) {
      nextEl.textContent = nextAlert ? nextAlert.countdown : 'ปิดการแจ้งเตือนอัตโนมัติอยู่';
    }
    window.Room210Notifications?.checkScheduleTick(now);
  }

  function renderBentoOverview() {
    const now = new Date();
    const dow = now.getDay();
    const tomorrowDow = (dow + 1) % 7;
    const outfits = getOutfits();
    const todayOutfit = outfits[dow] || outfits[1];
    const tomorrowOutfit = outfits[tomorrowDow] || outfits[1];
    const isEvening = now.getHours() >= 17;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText('todayOutfitTitle', todayOutfit.title);
    setText('todayDayBadge', todayOutfit.dayName);
    setText('todayEnglishName', todayOutfit.english);
    setText('todayOutfitArt', todayOutfit.emoji);
    setText('todayOutfitTagline', todayOutfit.tagline);

    const evBadge = document.getElementById('eveningModeBadge');
    if (evBadge) evBadge.classList.toggle('hidden', !isEvening);

    const checklistEl = document.getElementById('todayChecklist');
    if (checklistEl) {
      checklistEl.innerHTML = (todayOutfit.checklist || []).map((item) => `<li>✓ ${item}</li>`).join('');
    }

    const todayClasses = getClassesForDay(dow);
    const summaryEl = document.getElementById('todayClassSummary');
    if (summaryEl) {
      summaryEl.innerHTML = todayClasses.length
        ? `<span>📚 วันนี้เรียน ${todayClasses.length} วิชา • คาบแรก ${todayClasses[0].start} ${todayClasses[0].subject}</span>`
        : `<span>📚 ไม่มีตารางเรียนในวันนี้ (กดปุ่มตารางเรียนเพื่อเพิ่มได้)</span>`;
    }

    setText('tomorrowDayBadge', tomorrowOutfit.dayName);
    setText('tomorrowOutfitTitle', tomorrowOutfit.title);
    setText('tomorrowOutfitArt', tomorrowOutfit.emoji);
    setText('tomorrowOutfitSub', `พรุ่งนี้ (${tomorrowOutfit.dayName}) ใส่ "${tomorrowOutfit.title}" • เตือน 18:00 น. และ 05:00 น.`);

    setText('bentoPhoneNotifTitle', `ห้อง 2/10 • เตรียม${tomorrowOutfit.title}`);
    setText('bentoPhoneNotifBody', `${tomorrowOutfit.dayName} (${tomorrowOutfit.tagline})`);

    const inboxEl = document.getElementById('tomorrowClassesPreview');
    const previewList = todayClasses.length ? todayClasses : getClassesForDay(tomorrowDow);
    if (inboxEl) {
      inboxEl.innerHTML = previewList.length
        ? previewList
            .slice(0, 3)
            .map((c) => `<div class="inbox-item"><span>${c.start}</span><strong>${c.subject}</strong><small>${c.room || ''}</small></div>`)
            .join('')
        : `<div class="inbox-empty">ยังไม่มีวิชาเรียน</div>`;
    }

    const stripEl = document.getElementById('weeklyOutfitStrip');
    if (stripEl) {
      const weekDays = [1, 2, 3, 4, 5];
      stripEl.innerHTML = weekDays
        .map((d) => {
          const o = outfits[d];
          const isCur = d === dow ? ' is-current' : '';
          const editorHtml = customizeMode
            ? `<select class="mini-select outfit-quick-select" data-day="${d}">
                <option value="ชุดนักศึกษา" ${o.title === 'ชุดนักศึกษา' ? 'selected' : ''}>ชุดนักศึกษา</option>
                <option value="ชุดพละ" ${o.title === 'ชุดพละ' ? 'selected' : ''}>ชุดพละ</option>
                <option value="ชุดไปรเวท" ${o.title === 'ชุดไปรเวท' ? 'selected' : ''}>ชุดไปรเวท</option>
              </select>`
            : `<strong>${o.shortTitle}</strong>`;
          return `
            <div class="fanned-day-card${isCur}" data-select-day="${d}">
              <span class="f-day">${o.dayName.replace('วัน', '')}</span>
              <span class="f-emoji">${o.emoji}</span>
              ${editorHtml}
            </div>`;
        })
        .join('');

      stripEl.querySelectorAll('.outfit-quick-select').forEach((sel) => {
        sel.addEventListener('click', (e) => e.stopPropagation());
        sel.addEventListener('change', (e) => {
          const d = Number(e.target.dataset.day);
          const nextOutfits = getOutfits();
          const val = e.target.value;
          nextOutfits[d].title = val;
          nextOutfits[d].shortTitle = val === 'ชุดนักศึกษา' ? 'นักศึกษา' : val === 'ชุดไปรเวท' ? 'ไปรเวท' : 'ชุดพละ';
          nextOutfits[d].emoji = val === 'ชุดนักศึกษา' ? '👔' : val === 'ชุดไปรเวท' ? '👕' : '🏃';
          saveOutfits(nextOutfits);
          renderAll();
          toast(`อัปเดตชุด${nextOutfits[d].dayName}เป็น "${val}" แล้ว`);
        });
      });

      stripEl.querySelectorAll('.fanned-day-card').forEach((card) => {
        card.addEventListener('click', () => {
          if (customizeMode) return;
          selectedDay = Number(card.dataset.selectDay);
          scheduleViewMode = 'daily';
          switchTab('schedule');
          renderSchedule();
        });
      });
    }
  }

  function renderSchedule() {
    const classes = getClasses();
    const badge = document.getElementById('totalClassCountBadge');
    if (badge) badge.textContent = String(classes.length);

    const dayTabsEl = document.getElementById('scheduleDayTabs');
    const outfits = getOutfits();
    const order = [1, 2, 3, 4, 5, 6, 0];

    if (dayTabsEl) {
      dayTabsEl.innerHTML = order
        .map((d) => {
          const count = getClassesForDay(d, classes).length;
          const active = d === selectedDay ? ' active' : '';
          return `<button type="button" class="day-tab-btn${active}" data-day="${d}">${outfits[d].dayName} (${count})</button>`;
        })
        .join('');

      dayTabsEl.querySelectorAll('.day-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedDay = Number(btn.dataset.day);
          renderSchedule();
        });
      });
    }

    const bannerEl = document.getElementById('selectedDayBanner');
    const dayOutfit = outfits[selectedDay] || outfits[1];
    if (bannerEl) {
      bannerEl.innerHTML = `<span>${dayOutfit.emoji} <strong>${dayOutfit.dayName}</strong> — ชุดประจำวัน: <strong>${dayOutfit.title}</strong></span>`;
    }

    const listEl = document.getElementById('classListContainer');
    const dayClasses = getClassesForDay(selectedDay, classes);
    if (listEl) {
      listEl.innerHTML = dayClasses.length
        ? dayClasses
            .map(
              (c) => `
          <div class="class-item-card">
            <div class="class-time-badge">${c.start} - ${c.end}</div>
            <div class="class-info">
              <strong>${c.subject}</strong>
              <small>${[c.code, c.room, c.teacher].filter(Boolean).join(' • ') || 'ห้อง 2/10'}</small>
            </div>
            <div class="class-actions">
              <button type="button" class="ghost-btn edit-class-btn" data-id="${c.id}">✏️ แก้ไข</button>
              <button type="button" class="ghost-btn danger-text del-class-btn" data-id="${c.id}">🗑️ ลบ</button>
            </div>
          </div>`
            )
            .join('')
        : `<div class="empty-schedule-box">ยังไม่มีวิชาเรียนใน${dayOutfit.dayName} กดปุ่ม "+ เพิ่มวิชาเรียน" ด้านบนได้เลย</div>`;

      listEl.querySelectorAll('.edit-class-btn').forEach((btn) => {
        btn.addEventListener('click', () => openClassModal(btn.dataset.id));
      });
      listEl.querySelectorAll('.del-class-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = getClasses().filter((item) => item.id !== btn.dataset.id);
          saveClasses(next);
          renderAll();
          toast('ลบวิชาเรียนแล้ว');
        });
      });
    }

    const weeklyGrid = document.getElementById('weeklyMatrixGrid');
    if (weeklyGrid) {
      weeklyGrid.innerHTML = [1, 2, 3, 4, 5]
        .map((d) => {
          const list = getClassesForDay(d, classes);
          const rows = list.length
            ? list.map((c) => `<div class="matrix-class"><strong>${c.start}</strong> <span>${c.subject}</span></div>`).join('')
            : `<div class="matrix-empty">- ไม่มีวิชา -</div>`;
          return `<div class="matrix-col"><div class="matrix-head">${outfits[d].dayName}<small>${outfits[d].shortTitle}</small></div>${rows}</div>`;
        })
        .join('');
    }
  }

  function openClassModal(editId = null) {
    const modal = document.getElementById('classModal');
    const titleEl = document.getElementById('classModalTitle');
    const idInput = document.getElementById('classIdInput');
    const daySel = document.getElementById('classDaySelect');
    const codeInput = document.getElementById('classCodeInput');
    const subjectInput = document.getElementById('classSubjectInput');
    const startInput = document.getElementById('classStartInput');
    const endInput = document.getElementById('classEndInput');
    const roomInput = document.getElementById('classRoomInput');
    const teacherInput = document.getElementById('classTeacherInput');

    if (!modal) return;

    if (editId) {
      const item = getClasses().find((c) => c.id === editId);
      if (!item) return;
      if (titleEl) titleEl.textContent = 'แก้ไขวิชาเรียน';
      if (idInput) idInput.value = item.id;
      if (daySel) daySel.value = String(item.day);
      if (codeInput) codeInput.value = item.code || '';
      if (subjectInput) subjectInput.value = item.subject || '';
      if (startInput) startInput.value = item.start || '08:30';
      if (endInput) endInput.value = item.end || '10:30';
      if (roomInput) roomInput.value = item.room || '';
      if (teacherInput) teacherInput.value = item.teacher || '';
    } else {
      if (titleEl) titleEl.textContent = 'เพิ่มวิชาเรียน';
      if (idInput) idInput.value = '';
      if (daySel) daySel.value = String(selectedDay);
      if (codeInput) codeInput.value = '';
      if (subjectInput) subjectInput.value = '';
      if (startInput) startInput.value = '08:30';
      if (endInput) endInput.value = '10:30';
      if (roomInput) roomInput.value = '';
      if (teacherInput) teacherInput.value = '';
    }

    modal.classList.remove('hidden');
    subjectInput?.focus();
  }

  function closeClassModal() {
    document.getElementById('classModal')?.classList.add('hidden');
  }

  function renderAll() {
    renderBentoOverview();
    renderSchedule();
    window.Room210WidgetStudio?.renderAllWidgets();
    window.Room210CameraDetector?.updateExpectedChip();
    updateClockAndCountdown();
  }

  function bindEvents() {
    document.querySelectorAll('[data-goto-tab]').forEach((el) => {
      el.addEventListener('click', () => switchTab(el.dataset.gotoTab));
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            switchTab(el.dataset.gotoTab);
          }
        });
      }
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('standaloneThemeBtn')?.addEventListener('click', () => {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('toggleCustomizeOutfitsBtn')?.addEventListener('click', () => {
      customizeMode = !customizeMode;
      document.getElementById('resetOutfitsBtn')?.classList.toggle('hidden', !customizeMode);
      renderBentoOverview();
    });

    document.getElementById('resetOutfitsBtn')?.addEventListener('click', () => {
      resetOutfits();
      customizeMode = false;
      document.getElementById('resetOutfitsBtn')?.classList.add('hidden');
      renderAll();
      toast('รีเซ็ตชุดประจำวันของห้อง 2/10 แล้ว');
    });

    document.getElementById('viewDailyBtn')?.addEventListener('click', () => {
      scheduleViewMode = 'daily';
      document.getElementById('viewDailyBtn')?.classList.add('active');
      document.getElementById('viewWeeklyBtn')?.classList.remove('active');
      document.getElementById('scheduleDailyContainer')?.classList.remove('hidden');
      document.getElementById('scheduleWeeklyContainer')?.classList.add('hidden');
    });

    document.getElementById('viewWeeklyBtn')?.addEventListener('click', () => {
      scheduleViewMode = 'weekly';
      document.getElementById('viewWeeklyBtn')?.classList.add('active');
      document.getElementById('viewDailyBtn')?.classList.remove('active');
      document.getElementById('scheduleWeeklyContainer')?.classList.remove('hidden');
      document.getElementById('scheduleDailyContainer')?.classList.add('hidden');
    });

    document.getElementById('addClassBtn')?.addEventListener('click', () => openClassModal(null));
    document.getElementById('closeClassModalBtn')?.addEventListener('click', closeClassModal);
    document.getElementById('classModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'classModal') closeClassModal();
    });

    document.getElementById('classForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const idVal = document.getElementById('classIdInput')?.value;
      const dayVal = Number(document.getElementById('classDaySelect')?.value ?? 1);
      const subjectVal = document.getElementById('classSubjectInput')?.value.trim();
      if (!subjectVal) return;

      const entry = {
        id: idVal || `cls-${Date.now()}`,
        day: dayVal,
        code: document.getElementById('classCodeInput')?.value.trim() || '',
        subject: subjectVal,
        start: document.getElementById('classStartInput')?.value || '08:30',
        end: document.getElementById('classEndInput')?.value || '10:30',
        room: document.getElementById('classRoomInput')?.value.trim() || '',
        teacher: document.getElementById('classTeacherInput')?.value.trim() || ''
      };

      const list = getClasses();
      const idx = list.findIndex((c) => c.id === entry.id);
      if (idx >= 0) list[idx] = entry;
      else list.push(entry);

      saveClasses(list);
      selectedDay = dayVal;
      closeClassModal();
      renderAll();
      toast(idx >= 0 ? 'แก้ไขวิชาเรียนแล้ว' : 'เพิ่มวิชาเรียนแล้ว');
    });

    document.getElementById('loadSampleScheduleBtn')?.addEventListener('click', () => {
      saveClasses(structuredClone(SAMPLE_CLASSES));
      renderAll();
      toast('ใส่ตารางเรียนตัวอย่างห้อง 2/10 แล้ว');
    });

    document.getElementById('clearScheduleBtn')?.addEventListener('click', () => {
      saveClasses([]);
      renderAll();
      toast('ล้างตารางเรียนทั้งหมดแล้ว');
    });

    document.getElementById('shareScheduleBtn')?.addEventListener('click', async () => {
      const classes = getClasses();
      const summary = [1, 2, 3, 4, 5]
        .map((d) => {
          const o = getOutfits()[d];
          const items = getClassesForDay(d, classes).map((c) => `${c.start} ${c.subject}`).join(', ');
          return `${o.dayName} (${o.title}): ${items || 'ไม่มีวิชา'}`;
        })
        .join('\n');
      await navigator.clipboard?.writeText(`ตารางเรียน & ชุดห้อง 2/10\n${summary}`).catch(() => {});
      toast('คัดลอกตารางเรียนห้อง 2/10 ไปยังคลิปบอร์ดแล้ว');
    });

    document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
      const payload = { classes: getClasses(), outfits: getOutfits() };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'room-2-10-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      toast('ส่งออกไฟล์ JSON เรียบร้อย');
    });

    document.getElementById('importJsonInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (Array.isArray(data.classes)) saveClasses(data.classes);
          if (data.outfits && typeof data.outfits === 'object') saveOutfits(data.outfits);
          renderAll();
          toast('นำเข้าข้อมูล JSON สำเร็จ');
        } catch {
          toast('ไฟล์ JSON ไม่ถูกต้อง');
        }
      };
      reader.readAsText(file);
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      document.getElementById('installPwaBtn')?.classList.remove('hidden');
      document.getElementById('studioInstallPwaBtn')?.classList.remove('hidden');
    });

    const triggerInstall = async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      deferredPrompt = null;
      document.getElementById('installPwaBtn')?.classList.add('hidden');
      document.getElementById('studioInstallPwaBtn')?.classList.add('hidden');
    };

    document.getElementById('installPwaBtn')?.addEventListener('click', triggerInstall);
    document.getElementById('studioInstallPwaBtn')?.addEventListener('click', triggerInstall);
  }

  function init() {
    applyTheme(getTheme());

    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'widget') {
      document.getElementById('standaloneWidgetView')?.classList.remove('hidden');
      document.getElementById('mainAppShell')?.classList.add('hidden');
    }

    bindEvents();
    window.Room210Notifications?.bindControls();
    window.Room210WidgetStudio?.bindControls();
    window.Room210CameraDetector?.bindControls();
    renderAll();

    setInterval(updateClockAndCountdown, 1000);
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    init,
    renderAll,
    switchTab,
    toast
  };
})();