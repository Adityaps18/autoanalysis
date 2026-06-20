/**
 * auth.js — Auth screen (Login / Signup / Guest) + Onboarding wizard
 */

const Auth = (() => {
  let activeTab = 'login';

  const QUOTES = [
    { text: "Small steps every day lead to massive results.", author: "— Ruto Philosophy" },
    { text: "Your future self is built today, one task at a time.", author: "— Ruto Philosophy" },
    { text: "Level up your life. One checkpoint at a time.", author: "— Ruto Philosophy" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "— Unknown" },
    { text: "Progress, not perfection. Every task counts.", author: "— Ruto Philosophy" },
  ];

  function init() {
    const s = Store.get();
    // Show auth if user hasn't "logged in" (no display name set or fresh state)
    const isFirstTime = !s.user.authenticated;
    if (isFirstTime) {
      showAuth();
    } else {
      _bootApp();
    }
  }

  function showAuth() {
    const overlay = document.getElementById('auth-overlay');
    if (!overlay) return;
    overlay.classList.remove('hidden');
    overlay.innerHTML = buildAuthHTML();
    attachTabHandlers();
  }

  function buildAuthHTML() {
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    return `
      <!-- Ambient orbs -->
      <div class="auth-orb anim-orb1" style="width:600px;height:600px;background:rgba(124,58,237,0.12);top:-200px;left:-200px;"></div>
      <div class="auth-orb anim-orb2" style="width:500px;height:500px;background:rgba(236,72,153,0.09);bottom:-150px;right:-150px;"></div>
      <div class="auth-orb anim-orb3" style="width:350px;height:350px;background:rgba(34,211,238,0.07);top:30%;right:20%;"></div>

      <!-- Stars -->
      ${Array.from({length: 30}, () => `
        <div style="position:absolute;width:${1+Math.random()*2}px;height:${1+Math.random()*2}px;background:rgba(255,255,255,${0.1+Math.random()*0.4});border-radius:50%;left:${Math.random()*100}%;top:${Math.random()*100}%;animation:pulse ${2+Math.random()*3}s ease-in-out infinite;animation-delay:${Math.random()*3}s;"></div>
      `).join('')}

      <div class="auth-card">
        <!-- Logo -->
        <div class="auth-logo">R</div>

        <!-- Title -->
        <div class="auth-title">Ruto</div>
        <div class="auth-subtitle">Level up your productivity. Every day is a new quest.</div>

        <!-- Tabs -->
        <div class="auth-tabs">
          <button class="auth-tab ${activeTab === 'login' ? 'active' : ''}" id="auth-tab-login" onclick="Auth.setTab('login')">Sign In</button>
          <button class="auth-tab ${activeTab === 'signup' ? 'active' : ''}" id="auth-tab-signup" onclick="Auth.setTab('signup')">Create Account</button>
        </div>

        <!-- Form -->
        <div id="auth-form-container">
          ${buildForm()}
        </div>

        <!-- Divider -->
        <div class="auth-divider">or</div>

        <!-- Google -->
        <button class="auth-google-btn" onclick="Auth.continueWithGoogle()">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <!-- Guest -->
        <button class="auth-guest-btn" onclick="Auth.continueAsGuest()">
          Continue as Guest →
        </button>

        <!-- Quote -->
        <div style="margin-top:var(--space-6);padding:var(--space-4);background:rgba(124,58,237,0.06);border-radius:var(--radius-lg);border:1px solid rgba(124,58,237,0.12);">
          <div style="font-size:0.8rem;color:var(--text-secondary);font-style:italic;line-height:1.6;">"${quote.text}"</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin-top:6px;">${quote.author}</div>
        </div>
      </div>
    `;
  }

  function buildForm() {
    if (activeTab === 'login') {
      return `
        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" id="auth-email" placeholder="you@example.com" autocomplete="email">
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" id="auth-password" placeholder="••••••••" autocomplete="current-password">
        </div>
        <button class="btn btn-primary w-full" onclick="Auth.login()" style="margin-top:var(--space-2);">
          Sign In ⚡
        </button>
      `;
    } else {
      return `
        <div class="form-group">
          <label class="form-label">Your Name</label>
          <input type="text" id="auth-name" placeholder="e.g. Aditya" autocomplete="name">
        </div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" id="auth-email" placeholder="you@example.com" autocomplete="email">
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" id="auth-password" placeholder="Create a password" autocomplete="new-password">
        </div>
        <button class="btn btn-primary w-full" onclick="Auth.signup()" style="margin-top:var(--space-2);">
          Create Account 🚀
        </button>
      `;
    }
  }

  function attachTabHandlers() {}

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
    const activeBtn = document.getElementById(`auth-tab-${tab}`);
    if (activeBtn) activeBtn.classList.add('active');
    const container = document.getElementById('auth-form-container');
    if (container) container.innerHTML = buildForm();
  }

  function login() {
    const email = document.getElementById('auth-email')?.value?.trim();
    const pass  = document.getElementById('auth-password')?.value;
    if (!email || !pass) {
      App.toast('⚠️ Please fill in all fields', 'red');
      return;
    }
    // Demo auth — in production this would call the backend
    _completeAuth(email.split('@')[0] || 'Hero');
  }

  function signup() {
    const name  = document.getElementById('auth-name')?.value?.trim();
    const email = document.getElementById('auth-email')?.value?.trim();
    const pass  = document.getElementById('auth-password')?.value;
    if (!name || !email || !pass) {
      App.toast('⚠️ Please fill in all fields', 'red');
      return;
    }
    _completeAuth(name);
  }

  function continueWithGoogle() {
    App.toast('🌐 Google OAuth demo — signing you in!', 'cyan');
    setTimeout(() => _completeAuth('Aditya'), 800);
  }

  function continueAsGuest() {
    _completeAuth(Store.get().user.name || 'Hero');
  }

  function _completeAuth(name) {
    const s = Store.get();
    s.user.name = name;
    s.user.authenticated = true;
    Store.save();

    // Hide auth overlay
    const overlay = document.getElementById('auth-overlay');
    if (overlay) {
      overlay.style.animation = 'fadeOut 0.4s ease-out forwards';
      overlay.style.setProperty('--fade-out', 'opacity 0.4s ease-out');
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.4s ease-out';
      setTimeout(() => overlay.classList.add('hidden'), 400);
    }

    // Boot app
    setTimeout(() => {
      _bootApp();
      App.toast(`🎮 Welcome to Ruto, ${name}! Let's level up! 🚀`, 'purple');
    }, 450);
  }

  function _bootApp() {
    App.init();
  }

  return { init, setTab, login, signup, continueWithGoogle, continueAsGuest };
})();

// Boot — check auth first
window.addEventListener('DOMContentLoaded', () => {
  Store.load();
  Auth.init();
});
