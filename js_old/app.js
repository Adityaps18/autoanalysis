/**
 * app.js — SPA router, global init, topbar updates, toasts
 * Note: Boot is handled by auth.js — App.init() is called after auth
 */

const App = (() => {
  const VIEWS = {
    dashboard:  { module: () => Dashboard.render(),  title: 'Dashboard' },
    todos:      { module: () => Todos.render(),       title: 'To-Do List' },
    timetable:  { module: () => Timetable.render(),   title: 'Timetable' },
    shop:       { module: () => Shop.render(),        title: 'Shop' },
    avatar:     { module: () => Avatar.render(),      title: 'Avatar' },
    servers:    { module: () => Servers.render(),     title: 'Servers' },
    stats:      { module: () => Stats.render(),       title: 'Stats' },
    focus:      { module: () => Focus.render(),       title: 'Focus Mode' },
  };

  let currentView = 'dashboard';
  let _initialized = false;

  function init() {
    if (_initialized) return;
    _initialized = true;

    Particles.init();

    // Build sidebar
    buildSidebar();
    buildTopbar();

    // Initial view
    navigate('dashboard');

    // Daily login check (after a tiny delay so auth toast clears first)
    setTimeout(() => Gamification.checkDailyLogin(), 600);

    // Update sidebar avatar
    const miniEl = document.querySelector('.sidebar-avatar-mini');
    if (miniEl) miniEl.innerHTML = Avatar.renderMini(40);
  }

  function buildSidebar() {
    const nav = document.getElementById('sidebar-nav');
    const navItems = [
      { id: 'dashboard', icon: iconHome(),        label: 'Dashboard' },
      { id: 'todos',     icon: iconCheck(),       label: 'To-Do List' },
      { id: 'timetable', icon: iconCalendar(),    label: 'Timetable' },
      { id: 'focus',     icon: iconTimer(),       label: 'Focus Mode' },
      { id: 'servers',   icon: iconServers(),     label: 'Servers' },
      { id: 'shop',      icon: iconShop(),        label: 'Shop' },
      { id: 'stats',     icon: iconStats(),       label: 'Stats' },
      { id: 'avatar',    icon: iconAvatar(),      label: 'Avatar' },
    ];

    nav.innerHTML = navItems.map(item => `
      <div class="nav-item" id="nav-${item.id}" onclick="App.navigate('${item.id}')" title="${item.label}">
        ${item.icon}
        <span class="tooltip">${item.label}</span>
      </div>
    `).join('');
  }

  function buildTopbar() {
    updateTopbar();
  }

  function updateTopbar() {
    const s = Store.get();
    const xpProg = Gamification.getXPProgress();

    const titleEl = document.getElementById('topbar-title');
    if (titleEl) titleEl.textContent = VIEWS[currentView]?.title || 'Ruto';

    const coinsEl = document.getElementById('topbar-coins');
    if (coinsEl) coinsEl.innerHTML = `<span>🪙</span> <span id="coin-value">${s.user.coins.toLocaleString()}</span>`;

    const xpEl = document.getElementById('topbar-xp');
    if (xpEl) xpEl.innerHTML = `
      <span style="font-size:0.78rem;color:var(--text-muted);">Lv.${s.user.level}</span>
      <div class="xp-bar-mini">
        <div class="xp-bar-fill" style="width:${xpProg.pct}%;"></div>
      </div>
      <span style="font-size:0.72rem;color:var(--text-muted);">${Math.round(xpProg.pct)}%</span>
    `;

    const streakEl = document.getElementById('topbar-streak');
    if (streakEl) streakEl.innerHTML = `<span class="anim-flame">🔥</span> ${s.user.streak}`;
  }

  function navigate(viewId) {
    if (!VIEWS[viewId]) return;

    // Deactivate current
    const prevEl = document.getElementById(`view-${currentView}`);
    if (prevEl) prevEl.classList.remove('active');
    const prevNav = document.getElementById(`nav-${currentView}`);
    if (prevNav) prevNav.classList.remove('active');

    currentView = viewId;

    // Activate new
    const nextEl = document.getElementById(`view-${viewId}`);
    if (nextEl) nextEl.classList.add('active');
    const nextNav = document.getElementById(`nav-${viewId}`);
    if (nextNav) nextNav.classList.add('active');

    // Render
    VIEWS[viewId].module();

    // Update title
    updateTopbar();

    // Scroll to top
    const content = document.getElementById('page-content');
    if (content) content.scrollTop = 0;
  }

  function toast(msg, type = 'purple') {
    const colors = {
      purple: { bg: 'rgba(124,58,237,0.15)', border: 'rgba(124,58,237,0.3)', icon: '✨' },
      gold:   { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.3)', icon: '🪙' },
      cyan:   { bg: 'rgba(34,211,238,0.12)', border: 'rgba(34,211,238,0.25)', icon: '💎' },
      green:  { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', icon: '✅' },
      red:    { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.25)',  icon: '⚠️' },
      orange: { bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.25)', icon: '🔥' },
      gray:   { bg: 'rgba(156,163,175,0.1)', border: 'rgba(156,163,175,0.2)', icon: 'ℹ️' },
    };
    const c = colors[type] || colors.purple;

    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.style.cssText = `background:${c.bg};border-color:${c.border};`;
    el.innerHTML = `<span class="toast-icon">${c.icon}</span><span class="toast-msg">${msg}</span>`;

    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('exit');
      setTimeout(() => el.remove(), 400);
    }, 3500);
  }

  // ── Icons ──
  function iconHome() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`; }
  function iconCheck() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`; }
  function iconCalendar() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`; }
  function iconTimer() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 14.5 15.5"/><path d="M10 2h4"/><path d="M21 3l-2 2"/></svg>`; }
  function iconServers() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`; }
  function iconShop() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`; }
  function iconStats() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`; }
  function iconAvatar() { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`; }

  return { init, navigate, toast, updateTopbar };
})();
