/* =========================================================
   ARKLOK - Crisp Custom Interactive SVG Charts
   Zero external CDN dependency — works offline & GitHub Pages
   ========================================================= */

window.ArklokCharts = (() => {
  const tooltipEl = () => document.getElementById('chart-tooltip');

  function showTip(evt, html) {
    const el = tooltipEl();
    if (!el) return;
    el.innerHTML = html;
    el.classList.add('visible');
    const pad = 14;
    let left = evt.clientX + pad;
    let top = evt.clientY - 12;
    if (left + el.offsetWidth > window.innerWidth - 10) {
      left = evt.clientX - el.offsetWidth - pad;
    }
    if (top + el.offsetHeight > window.innerHeight - 10) {
      top = evt.clientY - el.offsetHeight - pad;
    }
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  function hideTip() {
    const el = tooltipEl();
    if (el) el.classList.remove('visible');
  }

  // Catmull-Rom smooth SVG path builder
  function smoothPath(points) {
    if (!points.length) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  /* -------------------------------------------------------
     1. KPI Sparkline Area Chart (3 top cards)
     ------------------------------------------------------- */
  function renderSparkline(container, data, color, gradId) {
    const w = 360;
    const h = 92;
    const max = Math.max(...data, 1);
    const min = Math.min(...data, 0);
    const range = Math.max(max - min, 1);

    const pts = data.map((v, i) => ({
      x: (i / (data.length - 1)) * w,
      y: h - 10 - ((v - min) / range) * (h - 24)
    }));

    const lineD = smoothPath(pts);
    const areaD = `${lineD} L ${w} ${h} L 0 ${h} Z`;

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="${color}" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <path d="${areaD}" fill="url(#${gradId})" />
        <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `;
  }

  /* -------------------------------------------------------
     2. Weekly Rentals Comparison Line Chart (Screenshot 4)
     ------------------------------------------------------- */
  function renderWeeklyChart(container, current, previous) {
    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];
    const w = 640;
    const h = 290;
    const padL = 38;
    const padR = 24;
    const padT = 18;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxY = 40;

    const toX = i => padL + (i / (days.length - 1)) * plotW;
    const toY = v => padT + plotH - (Math.min(v, maxY) / maxY) * plotH;

    const currPts = current.map((v, i) => ({ x: toX(i), y: toY(v), v, day: days[i] }));
    const prevPts = previous.map((v, i) => ({ x: toX(i), y: toY(v), v, day: days[i] }));

    const currPath = smoothPath(currPts);
    const prevPath = smoothPath(prevPts);
    const currArea = `${currPath} L ${currPts[currPts.length - 1].x} ${padT + plotH} L ${currPts[0].x} ${padT + plotH} Z`;

    const yTicks = [0, 5, 10, 15, 20, 25, 30, 35, 40];
    const gridHtml = yTicks.map(t => {
      const y = toY(t);
      return `
        <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#d9e0ea" stroke-width="1"/>
        <text x="${padL - 10}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11.5">${t}</text>
      `;
    }).join('');

    const xLabels = days.map((d, i) => `
      <text x="${toX(i)}" y="${h - 8}" text-anchor="middle" fill="#475569" font-size="12">${d}</text>
    `).join('');

    const hoverZones = days.map((d, i) => `
      <g class="wk-pt" data-i="${i}" style="cursor:pointer;">
        <circle cx="${currPts[i].x}" cy="${currPts[i].y}" r="4.5" fill="#ef5366" stroke="#fff" stroke-width="2" opacity="0.9"/>
        <circle cx="${prevPts[i].x}" cy="${prevPts[i].y}" r="3.5" fill="#9ca3af" stroke="#fff" stroke-width="1.5" opacity="0.8"/>
        <rect x="${toX(i) - 34}" y="${padT}" width="68" height="${plotH}" fill="transparent"/>
      </g>
    `).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="auto" style="display:block;">
        <defs>
          <linearGradient id="weeklyCoralFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ef5366" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#ef5366" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridHtml}
        ${xLabels}
        <path d="${prevPath}" fill="none" stroke="#b8bec7" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>
        <path d="${currArea}" fill="url(#weeklyCoralFill)"/>
        <path d="${currPath}" fill="none" stroke="#ef5366" stroke-width="3.2" stroke-linecap="round"/>
        ${hoverZones}
      </svg>
    `;

    container.querySelectorAll('.wk-pt').forEach(el => {
      const idx = Number(el.dataset.i);
      el.addEventListener('mousemove', evt => {
        showTip(evt, `
          <strong>${days[idx]}</strong><br/>
          <span style="color:#ff8090;">●</span> Semana Atual: <strong>${current[idx]}</strong> locações<br/>
          <span style="color:#cbd5e1;">●</span> Semana Anterior: <strong>${previous[idx]}</strong> locações
        `);
      });
      el.addEventListener('mouseleave', hideTip);
    });
  }

  /* -------------------------------------------------------
     3. Budget Conversion Donut Chart (Screenshot 4)
     ------------------------------------------------------- */
  function renderConversionDonut(container, percent) {
    const p = Math.max(0, Math.min(100, Number(percent) || 0));
    const size = 188;
    const cx = size / 2;
    const cy = size / 2;
    const r = 74;
    const circ = 2 * Math.PI * r;
    const gap = 6;
    const greenLen = Math.max(0, (p / 100) * circ - gap);
    const coralLen = Math.max(0, ((100 - p) / 100) * circ - gap);

    container.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" width="188" height="188">
        <defs>
          <filter id="donutShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#1e293b" flood-opacity="0.14"/>
          </filter>
        </defs>
        <g filter="url(#donutShadow)">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" />
          <!-- Coral segment (Remaining %) -->
          <circle
            cx="${cx}" cy="${cy}" r="${r}"
            fill="none"
            stroke="#ef5366"
            stroke-width="6.5"
            stroke-linecap="round"
            stroke-dasharray="${coralLen} ${circ}"
            transform="rotate(-90 ${cx} ${cy})"
          />
          <!-- Green segment (Converted %) -->
          <circle
            cx="${cx}" cy="${cy}" r="${r}"
            fill="none"
            stroke="#22c58b"
            stroke-width="6.5"
            stroke-linecap="round"
            stroke-dasharray="${greenLen} ${circ}"
            stroke-dashoffset="${-(coralLen + gap)}"
            transform="rotate(-90 ${cx} ${cy})"
          />
        </g>
        <text x="${cx}" y="${cy + 9}" text-anchor="middle" fill="#22c58b" font-size="28" font-weight="400">${p}%</text>
      </svg>
    `;
  }

  /* -------------------------------------------------------
     4. Receitas / Despesas Smooth Area Chart (Screenshot 2)
     ------------------------------------------------------- */
  function renderRevenueExpenses(container, months, receitas, despesas) {
    const w = 1220;
    const h = 320;
    const padL = 78;
    const padR = 28;
    const padT = 24;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxY = 25000;

    const toX = i => padL + (i / (months.length - 1)) * plotW;
    const toY = v => padT + plotH - (Math.min(v, maxY) / maxY) * plotH;

    const recPts = receitas.map((v, i) => ({ x: toX(i), y: toY(v), v }));
    const despPts = despesas.map((v, i) => ({ x: toX(i), y: toY(v), v }));

    const recLine = smoothPath(recPts);
    const recArea = `${recLine} L ${recPts[recPts.length - 1].x} ${padT + plotH} L ${recPts[0].x} ${padT + plotH} Z`;
    const despLine = smoothPath(despPts);
    const despArea = `${despLine} L ${despPts[despPts.length - 1].x} ${padT + plotH} L ${despPts[0].x} ${padT + plotH} Z`;

    const yTicks = [0, 5000, 10000, 15000, 20000, 25000];
    const gridHtml = yTicks.map(t => {
      const y = toY(t);
      const label = t === 0 ? 'R$ 0' : `R$ ${t.toLocaleString('pt-BR')}`;
      return `
        <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#edf1f7" stroke-dasharray="3 4" stroke-width="1"/>
        <text x="${padL - 12}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11.5">${label}</text>
      `;
    }).join('');

    const xLabels = months.map((m, i) => `
      <text x="${toX(i)}" y="${h - 8}" text-anchor="middle" fill="#475569" font-size="12">${m}</text>
    `).join('');

    const hoverZones = months.map((m, i) => `
      <g class="rev-pt" data-i="${i}" style="cursor:pointer;">
        <circle cx="${recPts[i].x}" cy="${recPts[i].y}" r="4.5" fill="#17b890" stroke="#fff" stroke-width="2" opacity="0.01" class="rev-dot"/>
        <circle cx="${despPts[i].x}" cy="${despPts[i].y}" r="4" fill="#ef5366" stroke="#fff" stroke-width="2" opacity="0.01" class="rev-dot"/>
        <rect x="${toX(i) - 42}" y="${padT}" width="84" height="${plotH}" fill="transparent"/>
      </g>
    `).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="auto" style="display:block;">
        <defs>
          <linearGradient id="recAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#17b890" stop-opacity="0.34"/>
            <stop offset="80%" stop-color="#17b890" stop-opacity="0.04"/>
            <stop offset="100%" stop-color="#17b890" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="despAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ef5366" stop-opacity="0.2"/>
            <stop offset="100%" stop-color="#ef5366" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${gridHtml}
        ${xLabels}
        <path d="${recArea}" fill="url(#recAreaGrad)"/>
        <path d="${recLine}" fill="none" stroke="#17b890" stroke-width="2.8" stroke-linecap="round"/>
        <path d="${despArea}" fill="url(#despAreaGrad)"/>
        <path d="${despLine}" fill="none" stroke="#ef5366" stroke-width="2.6" stroke-linecap="round"/>
        ${hoverZones}
      </svg>
    `;

    container.querySelectorAll('.rev-pt').forEach(el => {
      const idx = Number(el.dataset.i);
      el.addEventListener('mouseenter', () => {
        el.querySelectorAll('.rev-dot').forEach(d => d.setAttribute('opacity', '1'));
      });
      el.addEventListener('mousemove', evt => {
        showTip(evt, `
          <strong>${months[idx]} / 2026</strong><br/>
          <span style="color:#22c58b;">●</span> Receitas: <strong>${ArklokData.formatBRL(receitas[idx])}</strong><br/>
          <span style="color:#ff7a8a;">●</span> Despesas: <strong>${ArklokData.formatBRL(despesas[idx])}</strong>
        `);
      });
      el.addEventListener('mouseleave', () => {
        el.querySelectorAll('.rev-dot').forEach(d => d.setAttribute('opacity', '0.01'));
        hideTip();
      });
    });
  }

  /* -------------------------------------------------------
     5. Annual Rentals Colorful Gradient Bar Chart (Screenshot 1)
     ------------------------------------------------------- */
  function renderAnnualBars(container, year, values) {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const palette = [
      ['#5b7cfa', '#95acef'], // Jan - blue
      ['#3fb6f0', '#89cde9'], // Fev - sky
      ['#36cf91', '#77d3ad'], // Mar - emerald
      ['#f79a59', '#dfb18f'], // Abr - orange
      ['#9872f0', '#b29be4'], // Mai - purple
      ['#f26378', '#df939e']  // Jun - coral/pink
    ];

    const w = 1220;
    const h = 300;
    const padL = 54;
    const padR = 24;
    const padT = 26;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxY = 200;

    const toY = v => padT + plotH - (Math.min(v, maxY) / maxY) * plotH;
    const yTicks = [0, 50, 100, 150, 200];

    const defsHtml = palette.map((c, idx) => `
      <linearGradient id="barGrad${idx}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c[0]}"/>
        <stop offset="100%" stop-color="${c[1]}"/>
      </linearGradient>
    `).join('');

    const gridHtml = yTicks.map(t => {
      const y = toY(t);
      return `
        <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#eef2f7" stroke-dasharray="3 4" stroke-width="1"/>
        <text x="${padL - 12}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="11.5">${t}</text>
      `;
    }).join('');

    const colW = plotW / months.length;
    const barW = Math.min(44, colW * 0.44);

    const barsHtml = values.map((val, i) => {
      const cx = padL + colW * i + colW / 2;
      const x = cx - barW / 2;
      const y = toY(val);
      const bh = Math.max(4, padT + plotH - y);
      const gradIdx = i % palette.length;
      return `
        <g class="ann-bar" data-i="${i}" style="cursor:pointer;">
          <rect
            x="${x.toFixed(1)}"
            y="${y.toFixed(1)}"
            width="${barW.toFixed(1)}"
            height="${bh.toFixed(1)}"
            rx="7"
            fill="url(#barGrad${gradIdx})"
            style="transition: opacity 0.18s ease, transform 0.18s ease;"
          />
          <text x="${cx.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" fill="#334155" font-size="12" font-weight="700">${val}</text>
          <text x="${cx.toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="#64748b" font-size="12">${months[i]}</text>
        </g>
      `;
    }).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="auto" style="display:block;">
        <defs>${defsHtml}</defs>
        ${gridHtml}
        ${barsHtml}
      </svg>
    `;

    container.querySelectorAll('.ann-bar').forEach(el => {
      const idx = Number(el.dataset.i);
      const rect = el.querySelector('rect');
      el.addEventListener('mouseenter', () => { rect.style.opacity = '0.84'; });
      el.addEventListener('mousemove', evt => {
        showTip(evt, `
          <strong>${months[idx]} / ${year}</strong><br/>
          Total de locações: <strong>${values[idx]}</strong>
        `);
      });
      el.addEventListener('mouseleave', () => {
        rect.style.opacity = '1';
        hideTip();
      });
    });
  }

  return {
    renderSparkline,
    renderWeeklyChart,
    renderConversionDonut,
    renderRevenueExpenses,
    renderAnnualBars
  };
})();
