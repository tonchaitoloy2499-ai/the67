window.Room210WidgetStudio = (() => {
  const { getOutfits, getClassesForDay } = window.Room210Data;

  let state = {
    size: 'medium',
    theme: 'outfit'
  };

  function renderWidgetMarkup(size = state.size, theme = state.theme) {
    const now = new Date();
    const dow = now.getDay();
    const outfits = getOutfits();
    const todayOutfit = outfits[dow] || outfits[1];
    const tomorrowDow = (dow + 1) % 7;
    const tomorrowOutfit = outfits[tomorrowDow] || outfits[1];
    const todayClasses = getClassesForDay(dow);

    const daysOrder = [1, 2, 3, 4, 5];
    const weekHtml = daysOrder
      .map((d) => {
        const o = outfits[d];
        const active = d === dow ? ' is-today' : '';
        return `<div class="w-day-cell${active}"><span>${o.dayName.replace('วัน', '')}</span><strong>${o.emoji}</strong><small>${o.shortTitle}</small></div>`;
      })
      .join('');

    const classHtml = todayClasses.length
      ? todayClasses
          .slice(0, 3)
          .map((c) => `<div class="w-class-row"><span>${c.start}</span><strong>${c.subject}</strong></div>`)
          .join('')
      : `<div class="w-class-empty">ไม่มีคาบเรียนวันนี้</div>`;

    return `
      <div class="room210-widget w-size-${size} w-theme-${theme}" style="--w-accent:${todayOutfit.accent || '#C4B5FD'}">
        <div class="w-top">
          <span class="w-badge">ห้อง 2/10 • P.TECH</span>
          <span class="w-day">${todayOutfit.dayName}</span>
        </div>
        <div class="w-main">
          <div class="w-emoji">${todayOutfit.emoji}</div>
          <div>
            <div class="w-label">ชุดวันนี้</div>
            <div class="w-title">${todayOutfit.title}</div>
            <div class="w-sub">พรุ่งนี้: ${tomorrowOutfit.title}</div>
          </div>
        </div>
        ${size !== 'compact' ? `<div class="w-classes">${classHtml}</div>` : ''}
        ${size === 'full' ? `<div class="w-week-strip">${weekHtml}</div>` : ''}
      </div>
    `;
  }

  function renderAllWidgets() {
    const previewMount = document.getElementById('widgetPreviewMount');
    if (previewMount) {
      previewMount.innerHTML = renderWidgetMarkup(state.size, state.theme);
    }
    const standaloneMount = document.getElementById('standaloneWidgetMount');
    const standaloneSizeSel = document.getElementById('standaloneWidgetSize');
    if (standaloneMount) {
      const s = standaloneSizeSel?.value || state.size;
      standaloneMount.innerHTML = renderWidgetMarkup(s, state.theme);
    }
  }

  function exportPng(mode = 'square') {
    const isStory = mode === 'wallpaper';
    const canvas = document.createElement('canvas');
    canvas.width = isStory ? 1080 : 1080;
    canvas.height = isStory ? 1920 : 1080;
    const ctx = canvas.getContext('2d');

    const now = new Date();
    const dow = now.getDay();
    const outfits = getOutfits();
    const todayOutfit = outfits[dow] || outfits[1];
    const tomorrowOutfit = outfits[(dow + 1) % 7] || outfits[1];
    const classes = getClassesForDay(dow);

    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = todayOutfit.accent || '#C4B5FD';
    ctx.beginPath();
    ctx.roundRect(64, isStory ? 180 : 64, canvas.width - 128, isStory ? 620 : 440, 44);
    ctx.fill();

    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('ห้อง 2/10 • P.TECH ขอนแก่น', 112, isStory ? 255 : 135);

    ctx.font = 'bold 76px sans-serif';
    ctx.fillText(`${todayOutfit.emoji} ${todayOutfit.title}`, 112, isStory ? 365 : 245);

    ctx.font = '36px sans-serif';
    ctx.fillText(`${todayOutfit.dayName} • ${todayOutfit.tagline}`, 112, isStory ? 440 : 320);
    ctx.fillText(`วันถัดไป: ${tomorrowOutfit.title} (เตือน 18:00 น. / 05:00 น.)`, 112, isStory ? 505 : 385);

    const listTop = isStory ? 870 : 560;
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('ตารางเรียนวันนี้', 80, listTop);

    ctx.font = '32px sans-serif';
    if (!classes.length) {
      ctx.fillText('• ไม่มีวิชาเรียนในวันนี้', 96, listTop + 65);
    } else {
      classes.slice(0, 6).forEach((c, i) => {
        ctx.fillText(`• ${c.start}-${c.end}  ${c.subject}${c.room ? ` (${c.room})` : ''}`, 96, listTop + 65 + i * 56);
      });
    }

    const link = document.createElement('a');
    link.download = isStory ? 'room-2-10-wallpaper.png' : 'room-2-10-widget.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    window.Room210App?.toast('ดาวน์โหลดภาพวิดเจ็ตเรียบร้อย');
  }

  function getScriptableCode() {
    const url = `${location.origin}${location.pathname}?mode=widget`;
    return `// Scriptable iPhone Widget - ห้อง 2/10 P.TECH
const w = new ListWidget();
w.backgroundColor = new Color("#FAF8F3");
const title = w.addText("ห้อง 2/10 • แจ้งเตือนชุด");
title.font = Font.boldSystemFont(14);
title.textColor = new Color("#18181B");
w.addSpacer(6);
const info = w.addText("เปิดดูชุดวันนี้/พรุ่งนี้และตารางเรียน");
info.font = Font.systemFont(12);
w.url = "${url}";
if (config.runsInWidget) { Script.setWidget(w); } else { w.presentMedium(); }
Script.complete();`;
  }

  function bindControls() {
    document.querySelectorAll('.widget-size-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.widget-size-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.size = btn.dataset.size || 'medium';
        renderAllWidgets();
      });
    });

    document.querySelectorAll('.widget-theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.widget-theme-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.theme = btn.dataset.wtheme || 'outfit';
        renderAllWidgets();
      });
    });

    document.getElementById('standaloneWidgetSize')?.addEventListener('change', renderAllWidgets);

    document.getElementById('copyWidgetUrlBtn')?.addEventListener('click', async () => {
      const url = `${location.origin}${location.pathname}?mode=widget`;
      await navigator.clipboard?.writeText(url).catch(() => {});
      window.Room210App?.toast('คัดลอกลิงก์วิดเจ็ตแล้ว');
    });

    document.getElementById('exportSquareWidgetPngBtn')?.addEventListener('click', () => exportPng('square'));
    document.getElementById('exportWallpaperPngBtn')?.addEventListener('click', () => exportPng('wallpaper'));

    const codePre = document.getElementById('scriptableCodePreview');
    if (codePre) codePre.textContent = getScriptableCode();

    document.getElementById('toggleScriptableCodeBtn')?.addEventListener('click', () => {
      codePre?.classList.toggle('hidden');
    });

    document.getElementById('copyScriptableBtn')?.addEventListener('click', async () => {
      await navigator.clipboard?.writeText(getScriptableCode()).catch(() => {});
      window.Room210App?.toast('คัดลอกโค้ด Scriptable แล้ว');
    });

    renderAllWidgets();
  }

  return {
    bindControls,
    renderAllWidgets
  };
})();