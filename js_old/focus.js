/**
 * focus.js — Pomodoro timer with coin/XP rewards
 */

const Focus = (() => {
  let timerInterval = null;
  let secondsLeft   = 0;
  let totalSeconds  = 0;
  let isRunning     = false;
  let isBreak       = false;
  let sessionCount  = 0;
  let pomoDuration  = 25;
  let breakDuration = 5;

  const RADIUS  = 80;
  const CIRCUM  = 2 * Math.PI * RADIUS;

  function render() {
    const s = Store.get();
    pomoDuration  = s.settings.pomoDuration  || 25;
    breakDuration = s.settings.breakDuration || 5;

    const el = document.getElementById('view-focus');
    el.innerHTML = `
      <div style="max-width:700px;margin:0 auto;">
        <div style="margin-bottom:var(--space-6);">
          <h2 class="anim-fade-in">Focus Mode</h2>
          <p class="anim-fade-in delay-1">Pomodoro timer — earn +20 XP and +8 coins per session</p>
        </div>

        <!-- Timer Card -->
        <div class="card card-glow anim-fade-in-up" style="text-align:center;padding:var(--space-10);background:linear-gradient(135deg,rgba(34,211,238,0.06),rgba(124,58,237,0.08));border-color:rgba(34,211,238,0.2);">

          <!-- Session type badge -->
          <div id="session-badge" style="margin-bottom:var(--space-5);">
            <span class="badge ${isBreak ? 'badge-green' : 'badge-cyan'}" style="font-size:0.85rem;padding:6px 20px;">
              ${isBreak ? '☕ Short Break' : '🧘 Focus Session'}
            </span>
          </div>

          <!-- SVG Ring Timer -->
          <div class="pomodoro-ring" style="margin:0 auto var(--space-8);display:inline-flex;">
            <svg width="220" height="220" viewBox="0 0 220 220">
              <defs>
                <linearGradient id="timerGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="${isBreak ? '#10B981' : '#22D3EE'}"/>
                  <stop offset="100%" stop-color="${isBreak ? '#22D3EE' : '#7C3AED'}"/>
                </linearGradient>
              </defs>
              <!-- Background ring -->
              <circle cx="110" cy="110" r="${RADIUS}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="12"/>
              <!-- Progress ring -->
              <circle id="timer-ring" cx="110" cy="110" r="${RADIUS}" fill="none"
                stroke="url(#timerGrad)" stroke-width="12"
                stroke-linecap="round"
                stroke-dasharray="${CIRCUM}"
                stroke-dashoffset="0"
                transform="rotate(-90 110 110)"
                style="transition:stroke-dashoffset 1s linear;"/>
            </svg>
            <!-- Time display -->
            <div style="position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;inset:0;">
              <div id="timer-display" class="pomodoro-time" style="font-size:3.2rem;">
                ${formatTime(pomoDuration * 60)}
              </div>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;" id="session-count-display">
                Session ${sessionCount + 1}
              </div>
            </div>
          </div>

          <!-- Controls -->
          <div style="display:flex;align-items:center;justify-content:center;gap:var(--space-4);margin-bottom:var(--space-6);">
            <button class="btn btn-ghost btn-icon-lg" onclick="Focus.reset()" title="Reset">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.75"/></svg>
            </button>
            <button id="play-btn" class="btn btn-primary btn-lg" onclick="Focus.toggle()" style="min-width:140px;font-size:1rem;">
              ${isRunning ? '⏸ Pause' : '▶ Start'}
            </button>
            <button class="btn btn-ghost btn-icon-lg" onclick="Focus.skip()" title="Skip">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
            </button>
          </div>

          <!-- Settings -->
          <div style="display:flex;align-items:center;justify-content:center;gap:var(--space-6);padding:var(--space-4);background:var(--glass-bg);border-radius:var(--radius-xl);">
            <div style="text-align:center;">
              <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:4px;">Focus</div>
              <div style="display:flex;align-items:center;gap:var(--space-2);">
                <button class="btn btn-ghost btn-icon" onclick="Focus.adjustDuration('pomo',-5)" style="width:28px;height:28px;">−</button>
                <span style="font-weight:700;min-width:32px;text-align:center;" id="pomo-dur-display">${pomoDuration}m</span>
                <button class="btn btn-ghost btn-icon" onclick="Focus.adjustDuration('pomo',5)" style="width:28px;height:28px;">+</button>
              </div>
            </div>
            <div style="width:1px;height:40px;background:var(--glass-border);"></div>
            <div style="text-align:center;">
              <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:4px;">Break</div>
              <div style="display:flex;align-items:center;gap:var(--space-2);">
                <button class="btn btn-ghost btn-icon" onclick="Focus.adjustDuration('break',-1)" style="width:28px;height:28px;">−</button>
                <span style="font-weight:700;min-width:32px;text-align:center;" id="break-dur-display">${breakDuration}m</span>
                <button class="btn btn-ghost btn-icon" onclick="Focus.adjustDuration('break',1)" style="width:28px;height:28px;">+</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Session stats -->
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-4);margin-top:var(--space-5);">
          <div class="stat-card anim-fade-in-up delay-1">
            <div class="stat-icon stat-icon-cyan">🧠</div>
            <div><div class="stat-label">Sessions Today</div><div class="stat-value">${Store.get().stats.focusSessions}</div></div>
          </div>
          <div class="stat-card anim-fade-in-up delay-2">
            <div class="stat-icon stat-icon-purple">⏱️</div>
            <div><div class="stat-label">Focus Time</div><div class="stat-value">${Store.get().stats.focusMinutes}m</div></div>
          </div>
          <div class="stat-card anim-fade-in-up delay-3">
            <div class="stat-icon stat-icon-gold">🪙</div>
            <div><div class="stat-label">Per Session</div><div class="stat-value">+8🪙</div></div>
          </div>
        </div>

        <!-- Tips -->
        <div class="card anim-fade-in-up delay-3" style="margin-top:var(--space-5);padding:var(--space-5);">
          <h3 style="margin-bottom:var(--space-3);">💡 Focus Tips</h3>
          <div style="display:flex;flex-direction:column;gap:var(--space-2);">
            ${[
              'Put your phone face-down during focus sessions',
              'Close unnecessary browser tabs before starting',
              'Use the break to stretch, not scroll',
              'Complete 4 Pomodoros for a longer 15-minute break',
            ].map(tip => `<div style="display:flex;gap:var(--space-2);font-size:0.85rem;color:var(--text-secondary);"><span style="color:var(--purple-400);">→</span>${tip}</div>`).join('')}
          </div>
        </div>
      </div>
    `;

    // Restore timer state
    if (isRunning) updateRing();
  }

  function toggle() {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }

  function start() {
    if (secondsLeft === 0) {
      secondsLeft  = (isBreak ? breakDuration : pomoDuration) * 60;
      totalSeconds = secondsLeft;
    }
    isRunning = true;
    updatePlayBtn();

    timerInterval = setInterval(() => {
      secondsLeft--;
      updateDisplay();
      updateRing();
      if (secondsLeft <= 0) {
        clearInterval(timerInterval);
        isRunning = false;
        onSessionComplete();
      }
    }, 1000);
  }

  function pause() {
    isRunning = false;
    clearInterval(timerInterval);
    updatePlayBtn();
  }

  function reset() {
    pause();
    secondsLeft = 0;
    isBreak = false;
    updateDisplay();
    updateRing();
    updatePlayBtn();
    const badge = document.getElementById('session-badge');
    if (badge) badge.innerHTML = `<span class="badge badge-cyan" style="font-size:0.85rem;padding:6px 20px;">🧘 Focus Session</span>`;
  }

  function skip() {
    pause();
    secondsLeft = 0;
    if (!isBreak) onSessionComplete();
    else { isBreak = false; reset(); }
  }

  function onSessionComplete() {
    if (!isBreak) {
      sessionCount++;
      const result = Gamification.completeFocusSession(pomoDuration);
      Particles.burst(window.innerWidth / 2, window.innerHeight / 2, 40);
      Particles.coinFlyIn(window.innerWidth / 2, window.innerHeight / 2);
      App.toast(`🎉 Focus session complete! +${result.xp} XP, +${result.coins} 🪙`, 'purple');
      isBreak = true;
      secondsLeft  = breakDuration * 60;
      totalSeconds = secondsLeft;
      const badge = document.getElementById('session-badge');
      if (badge) badge.innerHTML = `<span class="badge badge-green" style="font-size:0.85rem;padding:6px 20px;">☕ Short Break</span>`;
    } else {
      isBreak = false;
      secondsLeft  = pomoDuration * 60;
      totalSeconds = secondsLeft;
      const badge = document.getElementById('session-badge');
      if (badge) badge.innerHTML = `<span class="badge badge-cyan" style="font-size:0.85rem;padding:6px 20px;">🧘 Focus Session</span>`;
      App.toast('⏰ Break over! Time to focus again.', 'cyan');
    }
    updateDisplay();
    updateRing();
    updatePlayBtn();
    App.updateTopbar();
    // Auto-start next
    setTimeout(() => start(), 1500);
  }

  function updateDisplay() {
    const el = document.getElementById('timer-display');
    if (el) el.textContent = formatTime(secondsLeft || (isBreak ? breakDuration : pomoDuration) * 60);
    const cnt = document.getElementById('session-count-display');
    if (cnt) cnt.textContent = `Session ${sessionCount + 1}`;
  }

  function updateRing() {
    const ring = document.getElementById('timer-ring');
    if (!ring) return;
    const total = totalSeconds || (isBreak ? breakDuration : pomoDuration) * 60;
    const pct   = secondsLeft / Math.max(total, 1);
    ring.style.strokeDashoffset = CIRCUM * (1 - pct);
  }

  function updatePlayBtn() {
    const btn = document.getElementById('play-btn');
    if (btn) btn.textContent = isRunning ? '⏸ Pause' : secondsLeft > 0 ? '▶ Resume' : '▶ Start';
  }

  function adjustDuration(type, delta) {
    if (isRunning) return;
    if (type === 'pomo') {
      pomoDuration = Math.max(5, Math.min(60, pomoDuration + delta));
      const el = document.getElementById('pomo-dur-display');
      if (el) el.textContent = pomoDuration + 'm';
      const s = Store.get();
      s.settings.pomoDuration = pomoDuration;
      Store.save();
    } else {
      breakDuration = Math.max(1, Math.min(15, breakDuration + delta));
      const el = document.getElementById('break-dur-display');
      if (el) el.textContent = breakDuration + 'm';
      const s = Store.get();
      s.settings.breakDuration = breakDuration;
      Store.save();
    }
    secondsLeft = 0;
    updateDisplay();
    updateRing();
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  return { render, toggle, reset, skip, adjustDuration };
})();
