/* =========================================================
   ARKLOK - Main Application Controller (Auth, Router, UI)
   ========================================================= */

window.ArklokApp = (() => {
  const SESSION_KEY = 'arklok_session_active';
  let currentRoute = 'dashboard';
  let historyStack = ['dashboard'];

  const loginScreen = () => document.getElementById('login-screen');
  const appShell = () => document.getElementById('app-shell');
  const mainContent = () => document.getElementById('main-content');

  /* -------------------------------------------------------
     Toast & Modal Utilities
     ------------------------------------------------------- */
  function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function openModal(title, bodyHtml, footerHtml = '', large = false) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-overlay" id="active-modal-overlay">
        <div class="modal-box ${large ? 'modal-lg' : ''}" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3 class="modal-title">${title}</h3>
            <button class="modal-close" id="btn-modal-close" aria-label="Fechar">✕</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    document.getElementById('btn-modal-close').addEventListener('click', closeModal);
    document.getElementById('active-modal-overlay').addEventListener('click', e => {
      if (e.target.id === 'active-modal-overlay') closeModal();
    });
  }

  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  }

  /* -------------------------------------------------------
     Drawer & Dropdowns
     ------------------------------------------------------- */
  function toggleDrawer(force) {
    const drawer = document.getElementById('sidebar-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    const open = typeof force === 'boolean' ? force : !drawer.classList.contains('open');
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  }

  function closeDropdowns() {
    document.getElementById('notifications-dropdown').classList.add('hidden');
    document.getElementById('user-dropdown').classList.add('hidden');
  }

  function toggleNotifications() {
    const el = document.getElementById('notifications-dropdown');
    const wasHidden = el.classList.contains('hidden');
    closeDropdowns();
    if (!wasHidden) return;

    const notifs = ArklokData.state.notifications;
    el.innerHTML = `
      <div class="dropdown-header">
        <span>Notificações (${notifs.filter(n => !n.read).length})</span>
        <button style="font-size:12px;color:var(--sky-blue);font-weight:600;" id="btn-mark-read">Marcar lidas</button>
      </div>
      <div class="dropdown-list">
        ${notifs.map(n => `
          <div class="dropdown-item" data-nroute="${n.route}" data-nid="${n.id}" style="${n.read ? 'opacity:0.65;' : ''}">
            <span class="dropdown-item-dot" style="background:${n.color};"></span>
            <div>
              <strong style="font-size:13px;display:block;color:var(--text-heading);">${n.title}</strong>
              <span style="font-size:12px;color:var(--text-secondary);">${n.desc}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    el.classList.remove('hidden');

    document.getElementById('btn-mark-read').addEventListener('click', () => {
      ArklokData.state.notifications.forEach(n => { n.read = true; });
      ArklokData.save();
      syncBadges();
      closeDropdowns();
      toast('Notificações marcadas como lidas.', 'info');
    });

    el.querySelectorAll('[data-nroute]').forEach(row => {
      row.addEventListener('click', () => {
        const n = ArklokData.state.notifications.find(x => x.id === Number(row.dataset.nid));
        if (n) n.read = true;
        ArklokData.save();
        syncBadges();
        closeDropdowns();
        navigate(row.dataset.nroute);
      });
    });
  }

  function toggleUserDropdown() {
    const el = document.getElementById('user-dropdown');
    const wasHidden = el.classList.contains('hidden');
    closeDropdowns();
    if (!wasHidden) return;

    const c = ArklokData.state.company;
    el.innerHTML = `
      <div class="dropdown-header" style="flex-direction:column;align-items:flex-start;gap:2px;">
        <span>${c.userName} [${c.userCode}]</span>
        <small style="font-weight:400;color:var(--text-secondary);">${c.role} • ${c.city}</small>
      </div>
      <div class="dropdown-list">
        <div class="dropdown-item" id="dd-config"><strong>Configurações da Locadora</strong></div>
        <div class="dropdown-item" id="dd-help"><strong>Central de Ajuda</strong></div>
        <div class="dropdown-item" id="dd-logout" style="color:var(--kpi-coral);"><strong>Sair para Tela de Login</strong></div>
      </div>
    `;
    el.classList.remove('hidden');

    document.getElementById('dd-config').addEventListener('click', () => { closeDropdowns(); navigate('configuracoes'); });
    document.getElementById('dd-help').addEventListener('click', () => { closeDropdowns(); ArklokModules.openHelpModal(); });
    document.getElementById('dd-logout').addEventListener('click', () => { closeDropdowns(); logout(); });
  }

  /* -------------------------------------------------------
     Sync Header & Drawer Badges
     ------------------------------------------------------- */
  function syncUserHeader() {
    const c = ArklokData.state.company;
    const lbl = document.getElementById('nav-user-label');
    if (lbl) lbl.textContent = `${c.userName} [${c.userCode}]`;
  }

  function syncBadges() {
    const m = ArklokData.getComputedMetrics();
    const bc = document.getElementById('badge-clients');
    const bp = document.getElementById('badge-products');
    const br = document.getElementById('badge-rentals');
    const bn = document.getElementById('notif-badge');
    if (bc) bc.textContent = ArklokData.state.clients.length;
    if (bp) bp.textContent = m.totalProducts;
    if (br) br.textContent = m.activeRentals;
    if (bn) {
      const unread = ArklokData.state.notifications.filter(n => !n.read).length;
      bn.textContent = unread;
      bn.classList.toggle('hidden', unread === 0);
    }
  }

  /* -------------------------------------------------------
     Router
     ------------------------------------------------------- */
  function navigate(route, pushHistory = true) {
    currentRoute = route || 'dashboard';
    if (pushHistory && historyStack[historyStack.length - 1] !== currentRoute) {
      historyStack.push(currentRoute);
    }

    toggleDrawer(false);
    closeDropdowns();

    // Active highlight on navbar & drawer
    document.querySelectorAll('.drawer-item[data-route], .nav-icon-btn[data-route]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.route === currentRoute);
    });

    const mount = mainContent();
    window.scrollTo({ top: 0, behavior: 'instant' });

    switch (currentRoute) {
      case 'clientes':
        ArklokModules.renderClientes(mount);
        break;
      case 'produtos':
        ArklokModules.renderProdutos(mount);
        break;
      case 'locacoes':
        ArklokModules.renderLocacoes(mount);
        break;
      case 'devolver':
        ArklokModules.renderDevolver(mount);
        break;
      case 'financeiro':
        ArklokModules.renderFinanceiro(mount);
        break;
      case 'configuracoes':
        ArklokModules.renderConfiguracoes(mount);
        break;
      case 'dashboard':
      default:
        ArklokDashboard.render(mount);
        break;
    }

    if (location.hash !== `#${currentRoute}`) {
      history.replaceState(null, '', `#${currentRoute}`);
    }
  }

  /* -------------------------------------------------------
     Authentication Flow
     ------------------------------------------------------- */
  function enterApp(userInput) {
    if (userInput && userInput.trim() && !userInput.includes('@')) {
      ArklokData.state.company.userName = userInput.trim().toUpperCase().slice(0, 14);
      ArklokData.save();
    }
    sessionStorage.setItem(SESSION_KEY, '1');
    loginScreen().classList.add('hidden');
    appShell().classList.remove('hidden');
    syncUserHeader();
    syncBadges();
    navigate('dashboard');
    toast('Bem-vindo ao painel ARKLOK Locação Inteligente!', 'success');
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    appShell().classList.add('hidden');
    loginScreen().classList.remove('hidden');
    history.replaceState(null, '', '#login');
    toast('Sessão encerrada com segurança.', 'info');
  }

  /* -------------------------------------------------------
     Initialization
     ------------------------------------------------------- */
  function init() {
    // Login submit
    document.getElementById('login-form').addEventListener('submit', e => {
      e.preventDefault();
      const user = document.getElementById('login-user').value;
      enterApp(user);
    });

    document.getElementById('btn-demo-enter').addEventListener('click', () => enterApp());

    // Forgot password modal
    document.getElementById('link-forgot-pass').addEventListener('click', e => {
      e.preventDefault();
      openModal('Recuperar Senha — ARKLOK', `
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">
          Informe o e-mail ou login cadastrado para receber o link de redefinição de senha.
        </p>
        <input type="email" id="rec-email" class="form-control" placeholder="seuemail@empresa.com.br" style="width:100%;height:44px;"/>
      `, `
        <button class="btn btn-outline" onclick="ArklokApp.closeModal()">Cancelar</button>
        <button class="btn btn-primary" id="btn-send-rec">Enviar instruções</button>
      `);
      document.getElementById('btn-send-rec').addEventListener('click', () => {
        closeModal();
        toast('Instruções de recuperação enviadas para o e-mail informado!', 'success');
      });
    });

    // Register modal
    document.getElementById('link-register').addEventListener('click', e => {
      e.preventDefault();
      openModal('Criar Acesso — ARKLOK', `
        <form id="form-reg" class="form-grid">
          <div class="form-group full">
            <label class="form-label">Nome da Locadora *</label>
            <input class="form-control" name="company" required placeholder="Ex.: Arklok Locação Inteligente Ltda"/>
          </div>
          <div class="form-group">
            <label class="form-label">Seu Nome *</label>
            <input class="form-control" name="user" required placeholder="Ex.: Nayla"/>
          </div>
          <div class="form-group">
            <label class="form-label">WhatsApp *</label>
            <input class="form-control" name="phone" required placeholder="(11) 99999-0000"/>
          </div>
        </form>
      `, `
        <button class="btn btn-outline" onclick="ArklokApp.closeModal()">Cancelar</button>
        <button class="btn btn-primary" id="btn-finish-reg">Criar conta e entrar</button>
      `);
      document.getElementById('btn-finish-reg').addEventListener('click', () => {
        const form = document.getElementById('form-reg');
        if (!form.reportValidity()) return;
        const fd = new FormData(form);
        ArklokData.state.company.name = fd.get('company').trim().toUpperCase();
        ArklokData.state.company.userName = fd.get('user').trim().toUpperCase();
        ArklokData.state.company.whatsapp = fd.get('phone').trim();
        ArklokData.save();
        closeModal();
        enterApp();
      });
    });

    // Navbar & Drawer listeners
    document.getElementById('btn-toggle-drawer').addEventListener('click', () => toggleDrawer());
    document.getElementById('btn-close-drawer').addEventListener('click', () => toggleDrawer(false));
    document.getElementById('drawer-backdrop').addEventListener('click', () => toggleDrawer(false));
    document.getElementById('btn-drawer-logout').addEventListener('click', () => { toggleDrawer(false); logout(); });

    document.getElementById('btn-nav-back').addEventListener('click', () => {
      if (historyStack.length > 1) {
        historyStack.pop();
        navigate(historyStack[historyStack.length - 1], false);
      } else {
        navigate('dashboard', false);
      }
    });

    document.querySelectorAll('[data-route]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });

    document.getElementById('btn-global-search').addEventListener('click', () => ArklokModules.openGlobalSearchModal());
    document.getElementById('btn-notifications').addEventListener('click', e => {
      e.stopPropagation();
      toggleNotifications();
    });
    document.getElementById('btn-user-menu').addEventListener('click', e => {
      e.stopPropagation();
      toggleUserDropdown();
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.dropdown-panel') && !e.target.closest('#btn-notifications') && !e.target.closest('#btn-user-menu')) {
        closeDropdowns();
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeModal();
        closeDropdowns();
        toggleDrawer(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && sessionStorage.getItem(SESSION_KEY)) {
        e.preventDefault();
        ArklokModules.openGlobalSearchModal();
      }
    });

    // Restore session if already signed in
    if (sessionStorage.getItem(SESSION_KEY) === '1' && location.hash !== '#login') {
      loginScreen().classList.add('hidden');
      appShell().classList.remove('hidden');
      syncUserHeader();
      syncBadges();
      const target = (location.hash || '#dashboard').replace('#', '');
      navigate(target === 'login' ? 'dashboard' : target, false);
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate,
    toast,
    openModal,
    closeModal,
    syncUserHeader,
    syncBadges,
    logout
  };
})();
