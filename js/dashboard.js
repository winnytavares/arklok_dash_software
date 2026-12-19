/* =========================================================
   ARKLOK - Management Dashboard View (All 5 Screenshots)
   ========================================================= */

window.ArklokDashboard = (() => {
  let activeTrackerTab = 'atrasadas';
  let selectedWeekKey = '51-2026';
  let selectedYear = 2026;
  const collapsedCards = { pagar: false, receber: false, revexp: false };

  const ALL_QUICK_ITEMS = {
    clientes: {
      id: 'clientes',
      title: 'Clientes',
      sub: 'Ver clientes →',
      route: 'clientes',
      icon: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
    },
    produtos: {
      id: 'produtos',
      title: 'Produtos',
      sub: 'Ver produtos →',
      route: 'produtos',
      icon: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>'
    },
    locacoes: {
      id: 'locacoes',
      title: 'Locações',
      sub: 'Abrir locações →',
      route: 'locacoes',
      icon: '<svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>'
    },
    devolver: {
      id: 'devolver',
      title: 'Devolver',
      sub: 'Ver devoluções →',
      route: 'devolver',
      icon: '<svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>'
    },
    financeiro: {
      id: 'financeiro',
      title: 'Financeiro',
      sub: 'Abrir contas →',
      route: 'financeiro',
      icon: '<svg viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>'
    },
    configuracoes: {
      id: 'configuracoes',
      title: 'Configurações',
      sub: 'Dados da empresa →',
      route: 'configuracoes',
      icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
    }
  };

  function calcPct(curr, prev) {
    if (!prev) return { pct: '0,0%', up: true };
    const diff = ((curr - prev) / prev) * 100;
    return {
      pct: Math.abs(diff).toFixed(1).replace('.', ',') + '%',
      up: diff >= 0
    };
  }

  function renderTrackerBody() {
    const rentals = ArklokData.state.rentals;
    let list = [];
    let meta = {
      title: 'Locações Atrasadas',
      color: '#ef5366',
      bg: '#fff0f2',
      btnClass: 'btn-coral',
      filter: 'Atrasada',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>'
    };

    if (activeTrackerTab === 'atrasadas') {
      list = rentals.filter(r => r.status === 'Atrasada');
    } else if (activeTrackerTab === 'hoje') {
      list = rentals.filter(r => r.status === 'Ativa' && r.tag === 'today');
      meta = {
        title: 'Locações de Hoje',
        color: '#22a06b',
        bg: '#e8fbf3',
        btnClass: 'btn-green',
        filter: 'Ativa',
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
      };
    } else {
      list = rentals.filter(r => r.status === 'Ativa' && r.tag === 'renewed');
      meta = {
        title: 'Locações Renovadas',
        color: '#16a34a',
        bg: '#e8fbf3',
        btnClass: 'btn-green',
        filter: 'Ativa',
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>'
      };
    }

    const listHtml = list.length
      ? `<div class="tracker-list">
          ${list.slice(0, 3).map(r => `
            <div class="tracker-item">
              <div>
                <strong>${r.id}</strong> — ${r.clientName}
                <span class="row-sub">${r.items} • Retorno: ${ArklokData.formatDateBR(r.endDate)}</span>
              </div>
              <strong style="color:#1e293b;">${ArklokData.formatBRL(r.value)}</strong>
            </div>
          `).join('')}
        </div>`
      : `<div class="tracker-empty">Nenhuma locação atrasada no momento. Operação em dia!</div>`;

    return `
      <div class="tracker-body-header">
        <div>
          <div class="tracker-eyebrow">ACOMPANHAMENTO</div>
          <div class="tracker-active-heading">
            <span class="tracker-badge-icon" style="background:${meta.bg};color:${meta.color};">${meta.icon}</span>
            <span>${meta.title}</span>
          </div>
        </div>
        <div class="tracker-body-right">
          <span class="tracker-count">${list.length} registros</span>
          <button class="btn ${meta.btnClass} btn-sm" id="btn-tracker-all" data-filter="${meta.filter}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Ver todas
          </button>
        </div>
      </div>
      ${listHtml}
    `;
  }

  function render(mount) {
    const { state, formatBRL, getComputedMetrics } = ArklokData;
    const m = getComputedMetrics();
    const k = state.kpis;

    const weekTrend = calcPct(k.weekApproved, k.weekPrevious);
    const monthTrend = calcPct(k.monthRentals, k.monthPrevious);
    const quoteTrend = calcPct(k.monthQuotes, k.monthQuotesPrevious);

    const quickItems = state.quickAccessIds
      .map(id => ALL_QUICK_ITEMS[id])
      .filter(Boolean);

    const weekObj = state.weeklySeries[selectedWeekKey] || state.weeklySeries['51-2026'];
    const years = Object.keys(state.annualRentals).map(Number).sort((a, b) => a - b);
    const yearValues = state.annualRentals[selectedYear] || state.annualRentals[2026];
    const yearTotal = yearValues.reduce((s, n) => s + n, 0);

    mount.innerHTML = `
      <div class="dash-stack">

        <!-- 1. COMPANY HEADER BANNER -->
        <section class="card company-banner">
          <div class="company-banner-left">
            <div class="company-icon-box">
              <svg viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
            </div>
            <div>
              <div class="company-eyebrow">PAINEL DE GESTÃO</div>
              <h1 class="company-title">${state.company.name}</h1>
              <div class="company-meta">
                <span>Visão geral da operação</span>
                <span class="role-pill">${state.company.role}</span>
              </div>
            </div>
          </div>

          <div class="company-banner-actions">
            <button class="btn-referral" id="btn-open-referral">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>
              Indique e ganhe até R$200 no Pix
            </button>
            <button class="btn-help-center" id="btn-open-help">
              <img src="assets/mascot-avatar.jpg" alt="Mascote Arklok" class="btn-help-avatar" />
              Central de ajuda
            </button>
          </div>
        </section>

        <!-- 2. ACESSOS RÁPIDOS -->
        <section class="card quick-access-card">
          <div class="quick-access-header">
            <div class="quick-access-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f26522" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              Acessos rápidos
            </div>
            <button class="btn-personalizar" id="btn-customize-quick">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
              Personalizar
            </button>
          </div>

          <div class="quick-access-grid">
            ${quickItems.map(item => `
              <button class="quick-card" data-route="${item.route}">
                <div class="quick-card-icon">${item.icon}</div>
                <div class="quick-card-info">
                  <div class="quick-card-name">${item.title}</div>
                  <div class="quick-card-link">${item.sub}</div>
                </div>
                <span class="quick-card-chevron">›</span>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- 3. THREE BIG KPI SPARKLINE CARDS -->
        <section class="kpi-spark-grid">
          <!-- Orange Card -->
          <article class="card kpi-spark-card">
            <div class="kpi-top-accent" style="background:var(--kpi-orange);"></div>
            <div class="kpi-spark-top">
              <div>
                <div class="kpi-spark-value">${formatBRL(k.weekApproved)}</div>
                <div class="kpi-spark-label">Valor total de Locações Aprovadas dessa Semana</div>
                <div class="kpi-spark-compare">
                  <span>Semana anterior: <strong>${formatBRL(k.weekPrevious)}</strong></span>
                  <span class="trend-badge ${weekTrend.up ? 'up' : 'down'}">${weekTrend.up ? '↑' : '↓'} ${weekTrend.pct}</span>
                </div>
              </div>
              <div class="kpi-spark-icon orange">
                <svg viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
              </div>
            </div>
            <div class="kpi-spark-chart" id="spark-week"></div>
          </article>

          <!-- Green Card -->
          <article class="card kpi-spark-card">
            <div class="kpi-top-accent" style="background:var(--kpi-green);"></div>
            <div class="kpi-spark-top">
              <div>
                <div class="kpi-spark-value">${formatBRL(k.monthRentals)}</div>
                <div class="kpi-spark-label">Valor total de Locações mês Atual</div>
                <div class="kpi-spark-compare">
                  <span>Mês anterior: <strong>${formatBRL(k.monthPrevious)}</strong></span>
                  <span class="trend-badge ${monthTrend.up ? 'up' : 'down'}">${monthTrend.up ? '↑' : '↓'} ${monthTrend.pct}</span>
                </div>
              </div>
              <div class="kpi-spark-icon green">
                <svg viewBox="0 0 24 24"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
              </div>
            </div>
            <div class="kpi-spark-chart" id="spark-month"></div>
          </article>

          <!-- Coral Card -->
          <article class="card kpi-spark-card">
            <div class="kpi-top-accent" style="background:var(--kpi-coral);"></div>
            <div class="kpi-spark-top">
              <div>
                <div class="kpi-spark-value">${formatBRL(k.monthQuotes)}</div>
                <div class="kpi-spark-label">Valor total orçamento mês atual</div>
                <div class="kpi-spark-compare">
                  <span>Mês anterior: <strong>${formatBRL(k.monthQuotesPrevious)}</strong></span>
                  <span class="trend-badge ${quoteTrend.up ? 'up' : 'down'}">${quoteTrend.up ? '↑' : '↓'} ${quoteTrend.pct}</span>
                </div>
              </div>
              <div class="kpi-spark-icon coral">
                <svg viewBox="0 0 24 24"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><circle cx="16.5" cy="14" r="1"/></svg>
              </div>
            </div>
            <div class="kpi-spark-chart" id="spark-quotes"></div>
          </article>
        </section>

        <!-- 4. OPERATIONAL SPLIT ROW (Active + Products | Tabbed Tracker) -->
        <section class="ops-split-grid">
          <div class="mini-stat-pair">
            <article class="card mini-stat-card blue" data-route="locacoes">
              <div class="mini-stat-top">
                <div>
                  <div class="mini-stat-num">${m.activeRentals}</div>
                  <div class="mini-stat-label">Locações Ativas</div>
                </div>
                <div class="mini-stat-icon">
                  <svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                </div>
              </div>
              <div class="mini-stat-bar">
                <div class="mini-stat-bar-fill" style="width:${Math.min(100, Math.round((m.activeRentals / 35) * 100))}%;"></div>
              </div>
            </article>

            <article class="card mini-stat-card orange" data-route="produtos">
              <div class="mini-stat-top">
                <div>
                  <div class="mini-stat-num">${m.totalProducts}</div>
                  <div class="mini-stat-label">Produtos</div>
                </div>
                <div class="mini-stat-icon">
                  <svg viewBox="0 0 24 24"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
                </div>
              </div>
              <div class="mini-stat-bar">
                <div class="mini-stat-bar-fill" style="width:76%;"></div>
              </div>
            </article>
          </div>

          <article class="card tracker-card">
            <div class="tracker-tabs">
              <button class="tracker-tab ${activeTrackerTab === 'atrasadas' ? 'active' : ''}" data-tracker="atrasadas">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ef5366" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
                <div>
                  <div class="tracker-tab-title">Locações Atrasadas</div>
                  <div class="tracker-tab-sub">Exigem atenção</div>
                </div>
              </button>
              <button class="tracker-tab tab-today ${activeTrackerTab === 'hoje' ? 'active' : ''}" data-tracker="hoje">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                <div>
                  <div class="tracker-tab-title">Locações de Hoje</div>
                  <div class="tracker-tab-sub">Agenda do dia</div>
                </div>
              </button>
              <button class="tracker-tab tab-renewed ${activeTrackerTab === 'renovadas' ? 'active' : ''}" data-tracker="renovadas">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
                <div>
                  <div class="tracker-tab-title">Locações Renovadas</div>
                  <div class="tracker-tab-sub">Atualizadas hoje</div>
                </div>
              </button>
            </div>
            <div class="tracker-body" id="tracker-body-mount">
              ${renderTrackerBody()}
            </div>
          </article>
        </section>

        <!-- 5. WEEKLY RENTALS + COMMERCIAL EFFICIENCY -->
        <section class="analytics-split-grid">
          <article class="card weekly-card">
            <div class="weekly-card-header">
              <div>
                <h2 class="weekly-title">Locações na Semana</h2>
                <div class="weekly-period" id="weekly-period-text">Período: ${weekObj.period}</div>
              </div>
              <div class="weekly-controls">
                <div class="week-picker-group">
                  <span class="week-picker-label">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    Semana
                  </span>
                  <select class="week-picker-select" id="select-week">
                    ${Object.entries(state.weeklySeries).map(([key, obj]) => `
                      <option value="${key}" ${key === selectedWeekKey ? 'selected' : ''}>${obj.label}</option>
                    `).join('')}
                  </select>
                </div>
                <button class="icon-refresh-btn" id="btn-refresh-weekly" title="Atualizar gráfico">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                </button>
              </div>
            </div>

            <div class="weekly-legend">
              <div class="weekly-legend-item">
                <span>Semana Atual</span>
                <span class="legend-line-solid"></span>
              </div>
              <div class="weekly-legend-item">
                <span>Semana Anterior</span>
                <span class="legend-line-dashed"></span>
              </div>
            </div>

            <div class="weekly-chart-box" id="weekly-chart-mount"></div>
          </article>

          <article class="card conversion-card">
            <div class="conversion-header">
              <div>
                <div class="conversion-eyebrow">EFICIÊNCIA COMERCIAL</div>
                <h2 class="conversion-title">Conversão de orçamentos</h2>
              </div>
              <div class="conversion-header-right">
                <span class="conversion-pill">${k.conversionRate}%</span>
                <button class="icon-refresh-btn" id="btn-refresh-conversion" title="Atualizar taxa">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                </button>
              </div>
            </div>
            <div class="conversion-body">
              <div class="donut-wrap" id="conversion-donut-mount"></div>
              <div class="conversion-metrics">
                <div class="conversion-metric-box">
                  <div class="conversion-metric-label"><span class="dot-coral"></span> Orçamentos</div>
                  <div class="conversion-metric-val">${k.conversionQuotes}</div>
                </div>
                <div class="conversion-metric-box">
                  <div class="conversion-metric-label"><span class="dot-green"></span> Convertidos</div>
                  <div class="conversion-metric-val">${k.conversionConverted}</div>
                </div>
              </div>
            </div>
          </article>
        </section>

        <!-- 6. CONTAS À PAGAR -->
        <section class="card collapsible-card ${collapsedCards.pagar ? 'collapsed' : ''}" data-collapse-key="pagar">
          <div class="collapsible-header">
            <h2 class="collapsible-title-center">CONTAS À PAGAR</h2>
            <button class="collapse-toggle-btn" data-toggle-collapse="pagar" title="Recolher/Expandir">${collapsedCards.pagar ? '+' : '−'}</button>
          </div>
          <div class="collapsible-body">
            <div class="accounts-grid-6">
              ${renderAccountCard('orange', m.payable.openToday.count, 'Contas abertas para hoje', m.payable.openToday.value, 'pagar', 'mail')}
              ${renderAccountCard('purple', m.payable.toApprove.count, 'Contas para aprovar', m.payable.toApprove.value, 'pagar', 'check')}
              ${renderAccountCard('green', m.payable.approvedUnpaid.count, 'Aprovadas e não pagas', m.payable.approvedUnpaid.value, 'pagar', 'check')}
              ${renderAccountCard('blue', m.payable.paidToday.count, 'Contas pagas hoje', m.payable.paidToday.value, 'pagar', 'down')}
              ${renderAccountCard('green', m.payable.dueMonth.count, 'Contas para pagar no mês', m.payable.dueMonth.value, 'pagar', 'cal')}
              ${renderAccountCard('coral', m.payable.overdue.count, 'Contas atrasadas', m.payable.overdue.value, 'pagar', 'thumb')}
            </div>
          </div>
        </section>

        <!-- 7. CONTAS À RECEBER -->
        <section class="card collapsible-card ${collapsedCards.receber ? 'collapsed' : ''}" data-collapse-key="receber">
          <div class="collapsible-header">
            <h2 class="collapsible-title-center">CONTAS À RECEBER</h2>
            <button class="collapse-toggle-btn" data-toggle-collapse="receber" title="Recolher/Expandir">${collapsedCards.receber ? '+' : '−'}</button>
          </div>
          <div class="collapsible-body">
            <div class="accounts-grid-4">
              ${renderAccountCard('orange', m.receivable.openToday.count, 'Contas abertas para hoje', m.receivable.openToday.value, 'receber', 'mail')}
              ${renderAccountCard('blue', m.receivable.receivedToday.count, 'Contas recebidas hoje', m.receivable.receivedToday.value, 'receber', 'down')}
              ${renderAccountCard('green', m.receivable.dueMonth.count, 'Contas para receber no mês', m.receivable.dueMonth.value, 'receber', 'cal')}
              ${renderAccountCard('coral', m.receivable.overdue.count, 'Contas atrasadas', m.receivable.overdue.value, 'receber', 'thumb')}
            </div>
          </div>
        </section>

        <!-- 8. RECEITAS / DESPESAS (EM REAIS) -->
        <section class="card collapsible-card ${collapsedCards.revexp ? 'collapsed' : ''}" data-collapse-key="revexp">
          <div class="collapsible-header align-left">
            <h2 class="collapsible-title-left">Receitas / Despesas (Em Reais)</h2>
            <button class="collapse-toggle-btn" data-toggle-collapse="revexp" title="Recolher/Expandir">${collapsedCards.revexp ? '+' : '−'}</button>
          </div>
          <div class="collapsible-body">
            <div class="revexp-chart-wrap" id="revexp-chart-mount"></div>
            <div class="revexp-legend">
              <span class="revexp-legend-item"><span class="dot-green"></span> Receitas</span>
              <span class="revexp-legend-item"><span class="dot-coral"></span> Despesas</span>
            </div>
          </div>
        </section>

        <!-- 9. ANNUAL RENTALS COLORFUL BAR CHART -->
        <section class="card annual-card">
          <div class="year-pills" id="year-pills">
            ${years.map(y => `
              <button class="year-pill ${y === selectedYear ? 'active' : ''}" data-year="${y}">${y}</button>
            `).join('')}
          </div>
          <div class="annual-total-value" id="annual-total-val">${yearTotal}</div>
          <div class="annual-total-sub" id="annual-total-sub">Total de locações em ${selectedYear}</div>
          <div class="annual-chart-wrap" id="annual-bars-mount"></div>
        </section>

      </div>
    `;

    // Render all SVG charts
    ArklokCharts.renderSparkline(document.getElementById('spark-week'), [12, 46, 8, 10, 26, 52, 22], '#f59e56', 'spOrange');
    ArklokCharts.renderSparkline(document.getElementById('spark-month'), [48, 42, 36, 32, 16, 4, 2], '#22c58b', 'spGreen');
    ArklokCharts.renderSparkline(document.getElementById('spark-quotes'), [46, 49, 46, 22, 10, 4, 2], '#ef5366', 'spCoral');

    ArklokCharts.renderWeeklyChart(document.getElementById('weekly-chart-mount'), weekObj.current, weekObj.previous);
    ArklokCharts.renderConversionDonut(document.getElementById('conversion-donut-mount'), k.conversionRate);
    ArklokCharts.renderRevenueExpenses(
      document.getElementById('revexp-chart-mount'),
      state.revenueExpenses.months,
      state.revenueExpenses.receitas,
      state.revenueExpenses.despesas
    );
    ArklokCharts.renderAnnualBars(document.getElementById('annual-bars-mount'), selectedYear, yearValues);

    bindEvents(mount);
  }

  function renderAccountCard(color, count, label, value, finTab, iconType) {
    const icons = {
      mail: '<svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
      check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="9 12 11 14 15 10"/></svg>',
      down: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="8 12 12 16 16 12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>',
      cal: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      thumb: '<svg viewBox="0 0 24 24"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3z"/><path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>'
    };
    return `
      <div class="account-kpi-card ${color}" data-fin-tab="${finTab}">
        <div class="account-icon-box">${icons[iconType] || icons.mail}</div>
        <div>
          <div class="account-kpi-count">${count}</div>
          <div class="account-kpi-label">${label}</div>
          <div class="account-kpi-val">${ArklokData.formatBRL(value)}</div>
        </div>
      </div>
    `;
  }

  function bindEvents(mount) {
    // Route navigation clicks
    mount.querySelectorAll('[data-route]').forEach(el => {
      el.addEventListener('click', () => ArklokApp.navigate(el.dataset.route));
    });

    // Account cards navigate to Financeiro
    mount.querySelectorAll('[data-fin-tab]').forEach(el => {
      el.addEventListener('click', () => {
        ArklokModules.setFinanceTab(el.dataset.finTab);
        ArklokApp.navigate('financeiro');
      });
    });

    // Tracker tabs
    mount.querySelectorAll('[data-tracker]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTrackerTab = btn.dataset.tracker;
        mount.querySelectorAll('[data-tracker]').forEach(b => b.classList.toggle('active', b === btn));
        document.getElementById('tracker-body-mount').innerHTML = renderTrackerBody();
        const allBtn = document.getElementById('btn-tracker-all');
        if (allBtn) {
          allBtn.addEventListener('click', () => {
            ArklokModules.setRentalFilter(allBtn.dataset.filter);
            ArklokApp.navigate('locacoes');
          });
        }
      });
    });

    const initialAllBtn = document.getElementById('btn-tracker-all');
    if (initialAllBtn) {
      initialAllBtn.addEventListener('click', () => {
        ArklokModules.setRentalFilter(initialAllBtn.dataset.filter);
        ArklokApp.navigate('locacoes');
      });
    }

    // Week picker
    const selectWeek = document.getElementById('select-week');
    if (selectWeek) {
      selectWeek.addEventListener('change', () => {
        selectedWeekKey = selectWeek.value;
        const wk = ArklokData.state.weeklySeries[selectedWeekKey];
        document.getElementById('weekly-period-text').textContent = `Período: ${wk.period}`;
        ArklokCharts.renderWeeklyChart(document.getElementById('weekly-chart-mount'), wk.current, wk.previous);
      });
    }

    // Refresh icons
    ['btn-refresh-weekly', 'btn-refresh-conversion'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          btn.classList.add('spinning');
          setTimeout(() => btn.classList.remove('spinning'), 420);
          ArklokApp.toast('Indicadores atualizados em tempo real!', 'info');
        });
      }
    });

    // Collapsible sections
    mount.querySelectorAll('[data-toggle-collapse]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggleCollapse;
        collapsedCards[key] = !collapsedCards[key];
        const card = mount.querySelector(`[data-collapse-key="${key}"]`);
        card.classList.toggle('collapsed', collapsedCards[key]);
        btn.textContent = collapsedCards[key] ? '+' : '−';
      });
    });

    // Year pills
    mount.querySelectorAll('[data-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedYear = Number(btn.dataset.year);
        mount.querySelectorAll('[data-year]').forEach(b => b.classList.toggle('active', b === btn));
        const vals = ArklokData.state.annualRentals[selectedYear];
        const tot = vals.reduce((s, n) => s + n, 0);
        document.getElementById('annual-total-val').textContent = tot;
        document.getElementById('annual-total-sub').textContent = `Total de locações em ${selectedYear}`;
        ArklokCharts.renderAnnualBars(document.getElementById('annual-bars-mount'), selectedYear, vals);
      });
    });

    // Modals: Referral, Help Center, Customize Quick Access
    document.getElementById('btn-open-referral')?.addEventListener('click', () => ArklokModules.openReferralModal());
    document.getElementById('btn-open-help')?.addEventListener('click', () => ArklokModules.openHelpModal());
    document.getElementById('btn-customize-quick')?.addEventListener('click', () => openCustomizeQuickModal(mount));
  }

  function openCustomizeQuickModal(mount) {
    const selected = new Set(ArklokData.state.quickAccessIds);
    const html = `
      <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">
        Escolha os atalhos exibidos na barra de <strong>Acessos rápidos</strong> do painel:
      </p>
      ${Object.values(ALL_QUICK_ITEMS).map(item => `
        <label class="customize-option" style="cursor:pointer;">
          <div>
            <strong>${item.title}</strong>
            <span class="row-sub">${item.sub}</span>
          </div>
          <input type="checkbox" class="quick-chk" value="${item.id}" ${selected.has(item.id) ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--arklok-orange);"/>
        </label>
      `).join('')}
    `;
    ArklokApp.openModal('Personalizar Acessos Rápidos', html, `
      <button class="btn btn-outline" onclick="ArklokApp.closeModal()">Cancelar</button>
      <button class="btn btn-orange" id="btn-save-quick">Salvar atalhos</button>
    `);
    document.getElementById('btn-save-quick').addEventListener('click', () => {
      const checked = Array.from(document.querySelectorAll('.quick-chk:checked')).map(i => i.value);
      if (!checked.length) {
        ArklokApp.toast('Selecione pelo menos 1 atalho.', 'warning');
        return;
      }
      ArklokData.state.quickAccessIds = checked;
      ArklokData.save();
      ArklokApp.closeModal();
      render(mount);
      ArklokApp.toast('Acessos rápidos atualizados!', 'success');
    });
  }

  return { render };
})();
