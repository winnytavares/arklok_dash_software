/* =========================================================
   ARKLOK - Interactive Operational & Financial Modules
   Clientes • Produtos • Locações • Devolver • Financeiro • Config
   ========================================================= */

window.ArklokModules = (() => {
  let rentalFilter = 'Todas';
  let financeTab = 'receber';

  function setRentalFilter(f) { rentalFilter = f; }
  function setFinanceTab(t) { financeTab = t; }

  /* -------------------------------------------------------
     1. CLIENTES
     ------------------------------------------------------- */
  function renderClientes(mount) {
    let query = '';
    const draw = () => {
      const list = ArklokData.state.clients.filter(c =>
        `${c.id} ${c.name} ${c.doc} ${c.phone} ${c.address}`.toLowerCase().includes(query.toLowerCase())
      );

      mount.innerHTML = `
        <section class="card module-header">
          <div class="module-header-left">
            <div class="company-icon-box" style="background:#fff4eb;color:#f26522;">
              <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div>
              <h1 class="module-title">Clientes</h1>
              <p class="module-subtitle">Construtoras, engenheiros e clientes de locação em São Paulo</p>
            </div>
          </div>
          <button class="btn btn-orange" id="btn-new-client">+ Novo Cliente</button>
        </section>

        <section class="card">
          <div class="module-toolbar">
            <div class="search-input-wrap">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="search-clients" placeholder="Buscar por nome, CPF/CNPJ, telefone ou obra..." value="${query}" />
            </div>
            <span style="font-size:12.5px;color:var(--text-secondary);">${list.length} cliente(s)</span>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Cliente / Obra</th>
                  <th>CPF / CNPJ</th>
                  <th>WhatsApp</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(c => `
                  <tr>
                    <td><strong>${c.id}</strong></td>
                    <td>
                      <strong>${c.name}</strong>
                      <span class="row-sub">${c.address}</span>
                    </td>
                    <td>${c.doc}</td>
                    <td>${c.phone}</td>
                    <td><span class="status-badge ${c.status === 'Ativo' ? 'active' : 'muted'}">${c.status}</span></td>
                    <td>
                      <div class="table-actions">
                        <button class="btn btn-outline btn-sm" data-del-client="${c.id}">Remover</button>
                      </div>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:28px;">Nenhum cliente encontrado.</td></tr>'}
              </tbody>
            </table>
          </div>
        </section>
      `;

      document.getElementById('search-clients').addEventListener('input', e => {
        query = e.target.value;
        draw();
        const inp = document.getElementById('search-clients');
        inp.focus();
        inp.setSelectionRange(query.length, query.length);
      });

      document.getElementById('btn-new-client').addEventListener('click', () => {
        ArklokApp.openModal('Cadastrar Novo Cliente', `
          <form id="form-client" class="form-grid">
            <div class="form-group full">
              <label class="form-label">Nome / Razão Social *</label>
              <input class="form-control" name="name" required placeholder="Ex.: Construtora Alfa Engenharia Ltda"/>
            </div>
            <div class="form-group">
              <label class="form-label">CPF / CNPJ *</label>
              <input class="form-control" name="doc" required placeholder="00.000.000/0001-00"/>
            </div>
            <div class="form-group">
              <label class="form-label">WhatsApp / Telefone *</label>
              <input class="form-control" name="phone" required placeholder="(11) 99999-0000"/>
            </div>
            <div class="form-group full">
              <label class="form-label">Endereço da Obra / Sede</label>
              <input class="form-control" name="address" placeholder="Rua, nº - Bairro, São Paulo - SP"/>
            </div>
          </form>
        `, `
          <button class="btn btn-outline" onclick="ArklokApp.closeModal()">Cancelar</button>
          <button class="btn btn-orange" id="btn-save-client">Salvar Cliente</button>
        `);

        document.getElementById('btn-save-client').addEventListener('click', () => {
          const form = document.getElementById('form-client');
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const nextNum = 101 + ArklokData.state.clients.length;
          ArklokData.state.clients.unshift({
            id: `CLI-${nextNum}`,
            name: fd.get('name').trim(),
            doc: fd.get('doc').trim(),
            phone: fd.get('phone').trim(),
            address: fd.get('address').trim() || 'São Paulo - SP',
            status: 'Ativo'
          });
          ArklokData.save();
          ArklokApp.syncBadges();
          ArklokApp.closeModal();
          ArklokApp.toast('Cliente cadastrado com sucesso!', 'success');
          draw();
        });
      });

      mount.querySelectorAll('[data-del-client]').forEach(btn => {
        btn.addEventListener('click', () => {
          ArklokData.state.clients = ArklokData.state.clients.filter(c => c.id !== btn.dataset.delClient);
          ArklokData.save();
          ArklokApp.syncBadges();
          ArklokApp.toast('Cliente removido.', 'info');
          draw();
        });
      });
    };
    draw();
  }

  /* -------------------------------------------------------
     2. PRODUTOS / EQUIPAMENTOS ARKLOK
     ------------------------------------------------------- */
  function renderProdutos(mount) {
    let query = '';
    let catFilter = 'Todos';

    const draw = () => {
      const prods = ArklokData.state.products;
      const cats = ['Todos', ...new Set(prods.map(p => p.category))];
      const list = prods.filter(p => {
        const matchCat = catFilter === 'Todos' || p.category === catFilter;
        const matchQ = `${p.id} ${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase());
        return matchCat && matchQ;
      });

      const totalUnits = prods.reduce((s, p) => s + p.stock, 0);
      const rentedUnits = prods.reduce((s, p) => s + p.rented, 0);
      const availUnits = totalUnits - rentedUnits;

      mount.innerHTML = `
        <section class="card module-header">
          <div class="module-header-left">
            <div class="company-icon-box" style="background:#fff4eb;color:#f26522;">
              <svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            </div>
            <div>
              <h1 class="module-title">Produtos &amp; Equipamentos</h1>
              <p class="module-subtitle">Controle de estoque de Andaimes, Escoras, Betoneiras, Marteletes e máquinas</p>
            </div>
          </div>
          <button class="btn btn-orange" id="btn-new-product">+ Novo Equipamento</button>
        </section>

        <section class="module-kpi-strip">
          <div class="card module-kpi-box"><small>SKUs no Catálogo</small><strong>${ArklokData.getComputedMetrics().totalProducts}</strong></div>
          <div class="card module-kpi-box"><small>Unidades Totais</small><strong>${totalUnits}</strong></div>
          <div class="card module-kpi-box"><small>Em Obra (Locadas)</small><strong style="color:var(--kpi-blue);">${rentedUnits}</strong></div>
          <div class="card module-kpi-box"><small>Disponíveis no Pátio</small><strong style="color:var(--kpi-green);">${availUnits}</strong></div>
        </section>

        <section class="card">
          <div class="module-toolbar">
            <div class="search-input-wrap">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="search-products" placeholder="Buscar equipamento..." value="${query}" />
            </div>
            <div class="filter-pills">
              ${cats.map(c => `<button class="filter-pill ${c === catFilter ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
            </div>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Equipamento</th>
                  <th>Categoria</th>
                  <th>Estoque</th>
                  <th>Locados</th>
                  <th>Disponíveis</th>
                  <th>Diária / Semana</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(p => {
                  const avail = Math.max(0, p.stock - p.rented);
                  return `
                    <tr>
                      <td><strong>${p.id}</strong></td>
                      <td><strong>${p.name}</strong></td>
                      <td><span class="status-badge info">${p.category}</span></td>
                      <td>${p.stock} un</td>
                      <td>${p.rented} un</td>
                      <td><span class="status-badge ${avail > 0 ? 'active' : 'overdue'}">${avail} un</span></td>
                      <td>
                        <strong>${ArklokData.formatBRL(p.dailyRate)}</strong>/dia
                        <span class="row-sub">${ArklokData.formatBRL(p.weeklyRate)}/semana</span>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>
      `;

      document.getElementById('search-products').addEventListener('input', e => {
        query = e.target.value;
        draw();
        const inp = document.getElementById('search-products');
        inp.focus();
        inp.setSelectionRange(query.length, query.length);
      });

      mount.querySelectorAll('[data-cat]').forEach(b => {
        b.addEventListener('click', () => { catFilter = b.dataset.cat; draw(); });
      });

      document.getElementById('btn-new-product').addEventListener('click', () => {
        ArklokApp.openModal('Cadastrar Novo Equipamento', `
          <form id="form-prod" class="form-grid">
            <div class="form-group full">
              <label class="form-label">Nome do Equipamento *</label>
              <input class="form-control" name="name" required placeholder="Ex.: Betoneira 400L Menegotti"/>
            </div>
            <div class="form-group">
              <label class="form-label">Categoria *</label>
              <select class="form-control" name="category">
                <option>Andaimes</option>
                <option>Escoras</option>
                <option>Betoneiras</option>
                <option>Marteletes</option>
                <option>Compactação</option>
                <option>Energia</option>
                <option>Corte</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Quantidade em Estoque *</label>
              <input type="number" min="1" class="form-control" name="stock" value="10" required/>
            </div>
            <div class="form-group">
              <label class="form-label">Valor Diária (R$) *</label>
              <input type="number" step="0.01" min="1" class="form-control" name="dailyRate" value="65.00" required/>
            </div>
            <div class="form-group">
              <label class="form-label">Valor Semanal (R$) *</label>
              <input type="number" step="0.01" min="1" class="form-control" name="weeklyRate" value="250.00" required/>
            </div>
          </form>
        `, `
          <button class="btn btn-outline" onclick="ArklokApp.closeModal()">Cancelar</button>
          <button class="btn btn-orange" id="btn-save-prod">Adicionar ao Catálogo</button>
        `);

        document.getElementById('btn-save-prod').addEventListener('click', () => {
          const form = document.getElementById('form-prod');
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const id = `EQP-0${ArklokData.state.products.length + 1}`;
          ArklokData.state.products.unshift({
            id,
            name: fd.get('name').trim(),
            category: fd.get('category'),
            stock: Number(fd.get('stock')),
            rented: 0,
            dailyRate: Number(fd.get('dailyRate')),
            weeklyRate: Number(fd.get('weeklyRate')),
            status: 'Disponível'
          });
          ArklokData.save();
          ArklokApp.syncBadges();
          ArklokApp.closeModal();
          ArklokApp.toast('Equipamento adicionado ao estoque!', 'success');
          draw();
        });
      });
    };
    draw();
  }

  /* -------------------------------------------------------
     3. LOCAÇÕES & ORÇAMENTOS
     ------------------------------------------------------- */
  function renderLocacoes(mount) {
    let query = '';
    const draw = () => {
      const filters = ['Todas', 'Ativa', 'Orçamento', 'Atrasada', 'Devolvida'];
      const list = ArklokData.state.rentals.filter(r => {
        const matchF = rentalFilter === 'Todas' || r.status === rentalFilter;
        const matchQ = `${r.id} ${r.clientName} ${r.items}`.toLowerCase().includes(query.toLowerCase());
        return matchF && matchQ;
      });

      mount.innerHTML = `
        <section class="card module-header">
          <div class="module-header-left">
            <div class="company-icon-box" style="background:#ebf6ff;color:#2196f3;">
              <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div>
              <h1 class="module-title">Locações &amp; Orçamentos</h1>
              <p class="module-subtitle">Contratos ativos, aprovação de orçamentos e renovações</p>
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-outline" id="btn-new-quote">+ Novo Orçamento</button>
            <button class="btn btn-orange" id="btn-new-rental">+ Nova Locação</button>
          </div>
        </section>

        <section class="card">
          <div class="module-toolbar">
            <div class="search-input-wrap">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="search-rentals" placeholder="Buscar contrato, cliente ou equipamento..." value="${query}" />
            </div>
            <div class="filter-pills">
              ${filters.map(f => `<button class="filter-pill ${f === rentalFilter ? 'active' : ''}" data-rf="${f}">${f}</button>`).join('')}
            </div>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Contrato</th>
                  <th>Cliente / Equipamentos</th>
                  <th>Período</th>
                  <th>Valor Total</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(r => {
                  const badge = r.status === 'Ativa' ? 'active'
                    : r.status === 'Orçamento' ? 'quote'
                    : r.status === 'Atrasada' ? 'overdue' : 'returned';
                  return `
                    <tr>
                      <td><strong>${r.id}</strong></td>
                      <td>
                        <strong>${r.clientName}</strong>
                        <span class="row-sub">${r.items}</span>
                      </td>
                      <td>${ArklokData.formatDateBR(r.startDate)} → ${ArklokData.formatDateBR(r.endDate)}</td>
                      <td><strong>${ArklokData.formatBRL(r.value)}</strong></td>
                      <td><span class="status-badge ${badge}">${r.status}</span></td>
                      <td>
                        <div class="table-actions">
                          ${r.status === 'Orçamento' ? `<button class="btn btn-green btn-sm" data-approve="${r.id}">Aprovar</button>` : ''}
                          ${r.status === 'Ativa' ? `<button class="btn btn-outline btn-sm" data-renew="${r.id}">Renovar +7d</button>` : ''}
                          ${r.status === 'Ativa' || r.status === 'Atrasada' ? `<button class="btn btn-primary btn-sm" data-return="${r.id}">Devolver</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:28px;">Nenhum registro encontrado neste filtro.</td></tr>'}
              </tbody>
            </table>
          </div>
        </section>
      `;

      document.getElementById('search-rentals').addEventListener('input', e => {
        query = e.target.value;
        draw();
        const inp = document.getElementById('search-rentals');
        inp.focus();
        inp.setSelectionRange(query.length, query.length);
      });

      mount.querySelectorAll('[data-rf]').forEach(b => {
        b.addEventListener('click', () => { rentalFilter = b.dataset.rf; draw(); });
      });

      document.getElementById('btn-new-rental').addEventListener('click', () => openRentalModal('Ativa', draw));
      document.getElementById('btn-new-quote').addEventListener('click', () => openRentalModal('Orçamento', draw));

      // Approve Quote -> Convert to Active Rental (updates dashboard live!)
      mount.querySelectorAll('[data-approve]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = ArklokData.state.rentals.find(r => r.id === btn.dataset.approve);
          if (!item) return;
          item.status = 'Ativa';
          item.tag = 'today';
          item.id = item.id.replace('ORC-', 'LOC-');
          ArklokData.state.kpis.weekApproved += item.value;
          ArklokData.state.kpis.monthRentals += item.value;
          ArklokData.state.kpis.conversionConverted += 1;
          ArklokData.state.kpis.conversionRate = Math.min(100, Math.round((ArklokData.state.kpis.conversionConverted / Math.max(ArklokData.state.kpis.conversionQuotes, 1)) * 100));
          ArklokData.state.annualRentals[2026][11] += 1;
          ArklokData.save();
          ArklokApp.syncBadges();
          ArklokApp.toast(`Orçamento aprovado e convertido em ${item.id}! Painel atualizado.`, 'success');
          draw();
        });
      });

      // Renew +7 days
      mount.querySelectorAll('[data-renew]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = ArklokData.state.rentals.find(r => r.id === btn.dataset.renew);
          if (!item) return;
          const dt = new Date(item.endDate + 'T12:00:00');
          dt.setDate(dt.getDate() + 7);
          item.endDate = dt.toISOString().slice(0, 10);
          item.tag = 'renewed';
          ArklokData.save();
          ArklokApp.toast(`Locação ${item.id} renovada por mais 7 dias!`, 'info');
          draw();
        });
      });

      // Return
      mount.querySelectorAll('[data-return]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = ArklokData.state.rentals.find(r => r.id === btn.dataset.return);
          if (!item) return;
          item.status = 'Devolvida';
          ArklokData.save();
          ArklokApp.syncBadges();
          ArklokApp.toast(`Devolução registrada para ${item.id}!`, 'success');
          draw();
        });
      });
    };
    draw();
  }

  function openRentalModal(defaultStatus, onDone) {
    const clients = ArklokData.state.clients;
    const isQuote = defaultStatus === 'Orçamento';
    ArklokApp.openModal(isQuote ? 'Novo Orçamento' : 'Nova Locação de Equipamento', `
      <form id="form-rental" class="form-grid">
        <div class="form-group full">
          <label class="form-label">Cliente *</label>
          <select class="form-control" name="clientName">
            ${clients.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group full">
          <label class="form-label">Equipamentos *</label>
          <input class="form-control" name="items" required placeholder="Ex.: 20x Andaime Tubular 1,50m + 1x Betoneira 400L"/>
        </div>
        <div class="form-group">
          <label class="form-label">Data Início *</label>
          <input type="date" class="form-control" name="startDate" value="2026-12-18" required/>
        </div>
        <div class="form-group">
          <label class="form-label">Previsão Devolução *</label>
          <input type="date" class="form-control" name="endDate" value="2026-12-28" required/>
        </div>
        <div class="form-group full">
          <label class="form-label">Valor Total (R$) *</label>
          <input type="number" step="0.01" min="1" class="form-control" name="value" value="890.00" required/>
        </div>
      </form>
    `, `
      <button class="btn btn-outline" onclick="ArklokApp.closeModal()">Cancelar</button>
      <button class="btn btn-orange" id="btn-save-rental">${isQuote ? 'Criar Orçamento' : 'Confirmar Locação'}</button>
    `);

    document.getElementById('btn-save-rental').addEventListener('click', () => {
      const form = document.getElementById('form-rental');
      if (!form.reportValidity()) return;
      const fd = new FormData(form);
      const val = Number(fd.get('value'));
      const prefix = isQuote ? 'ORC' : 'LOC';
      const num = 2620 + ArklokData.state.rentals.length;

      ArklokData.state.rentals.unshift({
        id: `${prefix}-${num}`,
        clientId: 'CLI-101',
        clientName: fd.get('clientName'),
        items: fd.get('items').trim(),
        startDate: fd.get('startDate'),
        endDate: fd.get('endDate'),
        value: val,
        status: defaultStatus,
        tag: isQuote ? 'quote' : 'today'
      });

      if (isQuote) {
        ArklokData.state.kpis.monthQuotes += val;
        ArklokData.state.kpis.conversionQuotes += 1;
      } else {
        ArklokData.state.kpis.weekApproved += val;
        ArklokData.state.kpis.monthRentals += val;
        ArklokData.state.annualRentals[2026][11] += 1;
      }

      ArklokData.save();
      ArklokApp.syncBadges();
      ArklokApp.closeModal();
      ArklokApp.toast(`${isQuote ? 'Orçamento' : 'Locação'} ${prefix}-${num} registrado(a)!`, 'success');
      onDone();
    });
  }

  /* -------------------------------------------------------
     4. DEVOLVER (CHECK-IN DE EQUIPAMENTOS)
     ------------------------------------------------------- */
  function renderDevolver(mount) {
    const draw = () => {
      const openRentals = ArklokData.state.rentals.filter(r => r.status === 'Ativa' || r.status === 'Atrasada');
      mount.innerHTML = `
        <section class="card module-header">
          <div class="module-header-left">
            <div class="company-icon-box" style="background:#e8fbf3;color:#16a34a;">
              <svg viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
            </div>
            <div>
              <h1 class="module-title">Devoluções (Check-in de Pátio)</h1>
              <p class="module-subtitle">Registre o retorno de equipamentos, vistoria e baixa instantânea do contrato</p>
            </div>
          </div>
          <button class="btn btn-outline" onclick="ArklokApp.navigate('locacoes')">Ver todas as locações</button>
        </section>

        <section class="card">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Contrato</th>
                  <th>Cliente</th>
                  <th>Equipamentos em Obra</th>
                  <th>Previsão Retorno</th>
                  <th>Valor</th>
                  <th>Check-in</th>
                </tr>
              </thead>
              <tbody>
                ${openRentals.map(r => `
                  <tr>
                    <td><strong>${r.id}</strong></td>
                    <td><strong>${r.clientName}</strong></td>
                    <td>${r.items}</td>
                    <td>${ArklokData.formatDateBR(r.endDate)}</td>
                    <td><strong>${ArklokData.formatBRL(r.value)}</strong></td>
                    <td>
                      <button class="btn btn-green btn-sm" data-checkin="${r.id}">Confirmar Devolução ✓</button>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--text-muted);">Todos os contratos desta fila já foram devolvidos!</td></tr>'}
              </tbody>
            </table>
          </div>
        </section>
      `;

      mount.querySelectorAll('[data-checkin]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = ArklokData.state.rentals.find(r => r.id === btn.dataset.checkin);
          if (!item) return;
          item.status = 'Devolvida';
          ArklokData.save();
          ArklokApp.syncBadges();
          ArklokApp.toast(`Check-in concluído para ${item.id}. Equipamentos devolvidos ao pátio!`, 'success');
          draw();
        });
      });
    };
    draw();
  }

  /* -------------------------------------------------------
     5. FINANCEIRO (CONTAS A PAGAR & RECEBER)
     ------------------------------------------------------- */
  function renderFinanceiro(mount) {
    const draw = () => {
      const m = ArklokData.getComputedMetrics();
      const list = ArklokData.state.accounts.filter(a => a.type === financeTab);

      mount.innerHTML = `
        <section class="card module-header">
          <div class="module-header-left">
            <div class="company-icon-box" style="background:#e8fbf3;color:#22c58b;">
              <svg viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div>
              <h1 class="module-title">Financeiro — Contas a Pagar e Receber</h1>
              <p class="module-subtitle">Baixe títulos e acompanhe o reflexo em tempo real nos cards do painel</p>
            </div>
          </div>
          <button class="btn btn-orange" id="btn-new-account">+ Novo Lançamento</button>
        </section>

        <section class="module-kpi-strip">
          <div class="card module-kpi-box">
            <small>A Receber no Mês</small>
            <strong style="color:var(--kpi-green);">${ArklokData.formatBRL(m.receivable.dueMonth.value)}</strong>
          </div>
          <div class="card module-kpi-box">
            <small>A Receber Atrasadas (${m.receivable.overdue.count})</small>
            <strong style="color:var(--kpi-coral);">${ArklokData.formatBRL(m.receivable.overdue.value)}</strong>
          </div>
          <div class="card module-kpi-box">
            <small>A Pagar Atrasadas (${m.payable.overdue.count})</small>
            <strong style="color:var(--kpi-coral);">${ArklokData.formatBRL(m.payable.overdue.value)}</strong>
          </div>
          <div class="card module-kpi-box">
            <small>Recebidas Hoje</small>
            <strong style="color:var(--kpi-blue);">${ArklokData.formatBRL(m.receivable.receivedToday.value)}</strong>
          </div>
        </section>

        <section class="card">
          <div class="module-toolbar">
            <div class="filter-pills">
              <button class="filter-pill ${financeTab === 'receber' ? 'active' : ''}" data-ftab="receber">Contas a Receber</button>
              <button class="filter-pill ${financeTab === 'pagar' ? 'active' : ''}" data-ftab="pagar">Contas a Pagar</button>
            </div>
            <span style="font-size:12.5px;color:var(--text-secondary);">${list.length} lançamentos recentes</span>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descrição / Favorecido</th>
                  <th>Vencimento</th>
                  <th>Valor</th>
                  <th>Status</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(a => {
                  const isDone = a.status === 'Pago' || a.status === 'Recebido';
                  const bClass = isDone ? 'paid' : a.status === 'Atrasada' ? 'overdue' : 'pending';
                  return `
                    <tr>
                      <td><strong>${a.id}</strong></td>
                      <td>
                        <strong>${a.description}</strong>
                        <span class="row-sub">${a.party}</span>
                      </td>
                      <td>${ArklokData.formatDateBR(a.dueDate)}</td>
                      <td><strong>${ArklokData.formatBRL(a.value)}</strong></td>
                      <td><span class="status-badge ${bClass}">${a.status}</span></td>
                      <td>
                        ${isDone
                          ? '<span style="font-size:12px;color:var(--text-muted);">Baixado ✓</span>'
                          : `<button class="btn btn-green btn-sm" data-settle="${a.id}">${a.type === 'pagar' ? 'Pagar' : 'Receber'}</button>`
                        }
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>
      `;

      mount.querySelectorAll('[data-ftab]').forEach(b => {
        b.addEventListener('click', () => { financeTab = b.dataset.ftab; draw(); });
      });

      mount.querySelectorAll('[data-settle]').forEach(btn => {
        btn.addEventListener('click', () => {
          const acc = ArklokData.state.accounts.find(x => x.id === btn.dataset.settle);
          if (!acc) return;
          acc.status = acc.type === 'pagar' ? 'Pago' : 'Recebido';
          ArklokData.save();
          ArklokApp.toast(`Título ${acc.id} baixado com sucesso!`, 'success');
          draw();
        });
      });

      document.getElementById('btn-new-account').addEventListener('click', () => {
        ArklokApp.openModal('Novo Lançamento Financeiro', `
          <form id="form-acc" class="form-grid">
            <div class="form-group">
              <label class="form-label">Tipo *</label>
              <select class="form-control" name="type">
                <option value="receber" ${financeTab === 'receber' ? 'selected' : ''}>Conta a Receber</option>
                <option value="pagar" ${financeTab === 'pagar' ? 'selected' : ''}>Conta a Pagar</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Vencimento *</label>
              <input type="date" class="form-control" name="dueDate" value="2026-12-26" required/>
            </div>
            <div class="form-group full">
              <label class="form-label">Descrição *</label>
              <input class="form-control" name="description" required placeholder="Ex.: Locação Andaimes Obra Moema"/>
            </div>
            <div class="form-group">
              <label class="form-label">Cliente / Fornecedor *</label>
              <input class="form-control" name="party" required placeholder="Nome da empresa"/>
            </div>
            <div class="form-group">
              <label class="form-label">Valor (R$) *</label>
              <input type="number" step="0.01" min="1" class="form-control" name="value" value="450.00" required/>
            </div>
          </form>
        `, `
          <button class="btn btn-outline" onclick="ArklokApp.closeModal()">Cancelar</button>
          <button class="btn btn-orange" id="btn-save-acc">Salvar Lançamento</button>
        `);

        document.getElementById('btn-save-acc').addEventListener('click', () => {
          const form = document.getElementById('form-acc');
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const t = fd.get('type');
          ArklokData.state.accounts.unshift({
            id: `${t === 'pagar' ? 'PAG' : 'REC'}-${10 + ArklokData.state.accounts.length}`,
            type: t,
            description: fd.get('description').trim(),
            party: fd.get('party').trim(),
            dueDate: fd.get('dueDate'),
            value: Number(fd.get('value')),
            status: 'No Mês'
          });
          financeTab = t;
          ArklokData.save();
          ArklokApp.closeModal();
          ArklokApp.toast('Lançamento financeiro criado!', 'success');
          draw();
        });
      });
    };
    draw();
  }

  /* -------------------------------------------------------
     6. CONFIGURAÇÕES DA LOCADORA
     ------------------------------------------------------- */
  function renderConfiguracoes(mount) {
    const c = ArklokData.state.company;
    mount.innerHTML = `
      <section class="card module-header">
        <div class="module-header-left">
          <img src="assets/mascot-avatar.jpg" alt="Arklok" style="width:48px;height:48px;border-radius:12px;object-fit:cover;border:2px solid var(--arklok-orange);" />
          <div>
            <h1 class="module-title">Configurações da Locadora</h1>
            <p class="module-subtitle">Personalize os dados exibidos no cabeçalho do painel e na barra superior</p>
          </div>
        </div>
      </section>

      <section class="card" style="padding:24px;max-width:760px;">
        <form id="form-company" class="form-grid">
          <div class="form-group full">
            <label class="form-label">Razão Social / Nome da Empresa no Painel</label>
            <input class="form-control" name="name" value="${c.name}" required/>
          </div>
          <div class="form-group">
            <label class="form-label">CNPJ</label>
            <input class="form-control" name="cnpj" value="${c.cnpj}"/>
          </div>
          <div class="form-group">
            <label class="form-label">WhatsApp Comercial</label>
            <input class="form-control" name="whatsapp" value="${c.whatsapp}"/>
          </div>
          <div class="form-group">
            <label class="form-label">Nome do Usuário (Topo)</label>
            <input class="form-control" name="userName" value="${c.userName}" required/>
          </div>
          <div class="form-group">
            <label class="form-label">Código do Usuário</label>
            <input class="form-control" name="userCode" value="${c.userCode}" required/>
          </div>
          <div class="form-group full" style="flex-direction:row;justify-content:space-between;align-items:center;margin-top:8px;">
            <button type="button" class="btn btn-outline" id="btn-reset-demo" style="color:var(--kpi-coral);border-color:#fecdd3;">Restaurar Dados Padrão</button>
            <button type="submit" class="btn btn-orange">Salvar Configurações</button>
          </div>
        </form>
      </section>
    `;

    document.getElementById('form-company').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      c.name = fd.get('name').trim();
      c.cnpj = fd.get('cnpj').trim();
      c.whatsapp = fd.get('whatsapp').trim();
      c.userName = fd.get('userName').trim().toUpperCase();
      c.userCode = fd.get('userCode').trim();
      ArklokData.save();
      ArklokApp.syncUserHeader();
      ArklokApp.toast('Configurações salvas com sucesso!', 'success');
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      ArklokData.reset();
      ArklokApp.syncUserHeader();
      ArklokApp.syncBadges();
      ArklokApp.toast('Dados iniciais restaurados!', 'info');
      renderConfiguracoes(mount);
    });
  }

  /* -------------------------------------------------------
     MODALS: Central de Ajuda (Mascote Arklok) & Indique Pix
     ------------------------------------------------------- */
  function openHelpModal() {
    ArklokApp.openModal('Central de Ajuda — Arklok', `
      <div class="help-mascot-hero">
        <img src="assets/mascot-avatar.jpg" alt="Mascote Arklok"/>
        <div>
          <strong style="font-size:15px;color:var(--text-heading);">Olá! Eu sou o mascote da Arklok Locação Inteligente!</strong>
          <p style="font-size:12.5px;color:var(--text-secondary);margin-top:4px;">
            Precisa de ajuda com contratos de andaimes, escoras, betoneiras ou financeiro? Confira os atalhos abaixo.
          </p>
        </div>
      </div>
      <div class="help-faq-list">
        <div class="help-faq-item">
          <strong>Como aprovar um orçamento e atualizar o painel?</strong>
          <p>Acesse <em>Locações</em>, filtre por <em>Orçamento</em> e clique em <strong>Aprovar</strong>. Os valores semanais, mensais e a taxa de conversão atualizam automaticamente.</p>
        </div>
        <div class="help-faq-item">
          <strong>Como dar baixa em Contas a Pagar ou Receber?</strong>
          <p>Clique em qualquer card de Contas à Pagar ou Contas à Receber no painel e clique em <strong>Pagar</strong> ou <strong>Receber</strong> na linha do título.</p>
        </div>
        <div class="help-faq-item">
          <strong>Atalho de Busca Global</strong>
          <p>Pressione <code>Ctrl + K</code> (ou clique na lupa no topo) para pesquisar clientes, equipamentos e locações instantaneamente.</p>
        </div>
      </div>
    `, `
      <button class="btn btn-orange" onclick="ArklokApp.closeModal()">Entendi, obrigado!</button>
    `);
  }

  function openReferralModal() {
    const code = ArklokData.state.company.referralCode;
    ArklokApp.openModal('Indique e ganhe até R$200 no Pix', `
      <div style="text-align:center;padding:8px 0 14px;">
        <img src="assets/mascot-avatar.jpg" alt="Mascote Arklok" style="width:74px;height:74px;border-radius:50%;border:3px solid var(--arklok-orange);margin-bottom:10px;"/>
        <h3 style="font-size:17px;color:var(--text-heading);">Indique outra locadora para usar o sistema Arklok!</h3>
        <p style="font-size:13px;color:var(--text-secondary);margin-top:6px;">
          Para cada locadora indicada que ativar o plano mensal, você recebe <strong>R$ 200,00 direto no Pix</strong>.
        </p>
        <div style="margin-top:16px;display:flex;gap:8px;justify-content:center;">
          <input class="form-control" id="ref-code-input" value="${code}" readonly style="max-width:220px;text-align:center;font-weight:700;letter-spacing:1px;"/>
          <button class="btn btn-primary" id="btn-copy-ref">Copiar código</button>
        </div>
      </div>
    `, `<button class="btn btn-outline" onclick="ArklokApp.closeModal()">Fechar</button>`);

    document.getElementById('btn-copy-ref').addEventListener('click', () => {
      navigator.clipboard?.writeText(code).catch(() => {});
      ArklokApp.toast('Código de indicação copiado!', 'success');
    });
  }

  function openGlobalSearchModal() {
    ArklokApp.openModal('Busca Rápida Arklok', `
      <input type="text" id="global-search-input" class="form-control" placeholder="Digite nome de cliente, equipamento (ex.: Betoneira) ou contrato..." style="height:44px;margin-bottom:14px;"/>
      <div id="global-search-results" style="display:flex;flex-direction:column;gap:8px;max-height:300px;overflow-y:auto;"></div>
    `, `<button class="btn btn-outline" onclick="ArklokApp.closeModal()">Fechar</button>`);

    const inp = document.getElementById('global-search-input');
    const res = document.getElementById('global-search-results');

    const update = () => {
      const q = inp.value.trim().toLowerCase();
      const hits = [];
      ArklokData.state.clients.forEach(c => {
        if (!q || `${c.name} ${c.doc}`.toLowerCase().includes(q)) {
          hits.push({ tag: 'Cliente', title: c.name, sub: c.phone, route: 'clientes' });
        }
      });
      ArklokData.state.products.forEach(p => {
        if (!q || `${p.name} ${p.category}`.toLowerCase().includes(q)) {
          hits.push({ tag: 'Equipamento', title: p.name, sub: `${p.stock - p.rented} disponíveis`, route: 'produtos' });
        }
      });
      ArklokData.state.rentals.forEach(r => {
        if (!q || `${r.id} ${r.clientName} ${r.items}`.toLowerCase().includes(q)) {
          hits.push({ tag: r.status, title: `${r.id} — ${r.clientName}`, sub: r.items, route: 'locacoes' });
        }
      });

      res.innerHTML = hits.slice(0, 8).map(h => `
        <button class="tracker-item" style="width:100%;text-align:left;cursor:pointer;" data-go="${h.route}">
          <div>
            <strong>${h.title}</strong>
            <span class="row-sub">${h.sub}</span>
          </div>
          <span class="status-badge info">${h.tag}</span>
        </button>
      `).join('') || '<p style="text-align:center;color:var(--text-muted);padding:16px;">Nenhum resultado encontrado.</p>';

      res.querySelectorAll('[data-go]').forEach(b => {
        b.addEventListener('click', () => {
          ArklokApp.closeModal();
          ArklokApp.navigate(b.dataset.go);
        });
      });
    };

    inp.addEventListener('input', update);
    update();
    setTimeout(() => inp.focus(), 40);
  }

  return {
    renderClientes,
    renderProdutos,
    renderLocacoes,
    renderDevolver,
    renderFinanceiro,
    renderConfiguracoes,
    setRentalFilter,
    setFinanceTab,
    openHelpModal,
    openReferralModal,
    openGlobalSearchModal
  };
})();
