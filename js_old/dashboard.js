/**
 * dashboard.js — Today view (Dashboard) with progress ring, quick actions, feed
 */

const Dashboard = (() => {

  const MOTIVATIONAL_QUOTES = [
    "Every task you complete is a step toward the best version of yourself. 🌟",
    "Momentum is built one checked box at a time. Keep going! ⚡",
    "Your streak is your superpower. Don't let it die today! 🔥",
    "Champions do the work when it's hard. Today is that day. 💪",
    "Success is the sum of small efforts, repeated daily. 🎯",
    "The only bad workout (or task) is the one that didn't happen. 🚀",
    "Level up isn't just a game mechanic — it's a mindset. 🎮",
  ];

  function render() {
    const s = Store.get();
    const el = document.getElementById('view-dashboard');
    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 5 ? 'Late Night Grind' : hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

    const todayTasks = s.tasks.filter(t => !t.done).slice(0, 4);
    const completedToday = s.tasks.filter(t => t.done).length;
    const totalToday = s.tasks.length;
    const xpProg = Gamification.getXPProgress();
    const completionPct = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

    // Build today's feed
    const feed = buildTodayFeed(s, now);

    const quote = MOTIVATIONAL_QUOTES[new Date().getDay() % MOTIVATIONAL_QUOTES.length];

    el.innerHTML = `
      <div class="dashboard-layout">
        <!-- LEFT COLUMN -->
        <div class="dash-main">

          <!-- Greeting Hero Card -->
          <div class="card card-glow dash-greeting anim-fade-in-up" style="margin-bottom:var(--space-5);background:linear-gradient(135deg,rgba(124,58,237,0.12),rgba(168,85,247,0.06));padding:var(--space-6);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);">
              <div style="flex:1;">
                <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:4px;text-transform:uppercase;letter-spacing:0.1em;">${greeting} 👋</div>
                <h1 style="font-size:1.9rem;margin-bottom:var(--space-2);">${s.user.name} <span style="font-size:1rem;color:var(--purple-400)">Lv.${s.user.level}</span></h1>
                <p style="color:var(--text-muted);font-size:0.85rem;margin-bottom:var(--space-4);">You're on a <span style="color:var(--orange-500);font-weight:700;">🔥 ${s.user.streak}-day streak</span>. Keep it going!</p>
                <!-- XP Bar -->
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted);margin-bottom:var(--space-1);">
                    <span>Level ${s.user.level} XP</span>
                    <span>${xpProg.current} / ${xpProg.needed}</span>
                  </div>
                  <div class="progress-bar" style="height:10px;">
                    <div class="progress-fill" style="width:${xpProg.pct}%;"></div>
                  </div>
                </div>
                <!-- Quick Actions -->
                <div style="display:flex;gap:var(--space-2);margin-top:var(--space-4);flex-wrap:wrap;">
                  <button class="btn btn-primary btn-sm" onclick="Todos.openAddModal()">+ Add Task</button>
                  <button class="btn btn-ghost btn-sm" onclick="App.navigate('focus')">🧘 Focus</button>
                  <button class="btn btn-ghost btn-sm" onclick="App.navigate('timetable')">📅 Schedule</button>
                  <button class="btn btn-ghost btn-sm" onclick="App.navigate('shop')">🪙 ${s.user.coins} Coins</button>
                </div>
              </div>
              <div style="flex-shrink:0;" id="dash-avatar-mini">
                ${renderProgressRing(completedToday, totalToday)}
              </div>
            </div>
          </div>

          <!-- Quote Card -->
          <div class="card anim-fade-in-up delay-1" style="margin-bottom:var(--space-5);padding:var(--space-4) var(--space-5);background:linear-gradient(135deg,rgba(34,211,238,0.05),rgba(124,58,237,0.04));border-color:rgba(34,211,238,0.15);">
            <div style="display:flex;align-items:flex-start;gap:var(--space-3);">
              <div style="font-size:1.5rem;flex-shrink:0;">💬</div>
              <div style="font-size:0.85rem;color:var(--text-secondary);font-style:italic;line-height:1.6;">${quote}</div>
            </div>
          </div>

          <!-- Stats Row -->
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-4);margin-bottom:var(--space-5);">
            <div class="stat-card anim-fade-in-up delay-1">
              <div class="stat-icon stat-icon-purple">✅</div>
              <div>
                <div class="stat-label">Tasks Done</div>
                <div class="stat-value">${completedToday}/${totalToday}</div>
                <div class="stat-change">${completionPct}% today</div>
              </div>
            </div>
            <div class="stat-card anim-fade-in-up delay-2">
              <div class="stat-icon stat-icon-gold">🪙</div>
              <div>
                <div class="stat-label">Coins</div>
                <div class="stat-value">${s.user.coins.toLocaleString()}</div>
                <div class="stat-change">↑ earn more tasks</div>
              </div>
            </div>
            <div class="stat-card anim-fade-in-up delay-3">
              <div class="stat-icon stat-icon-cyan">🧠</div>
              <div>
                <div class="stat-label">Focus</div>
                <div class="stat-value">${s.stats.focusSessions}x</div>
                <div class="stat-change">${s.stats.focusMinutes}m total</div>
              </div>
            </div>
          </div>

          <!-- Mood Check-in -->
          ${renderMoodCheckin(s)}

          <!-- Today Feed -->
          <div class="card anim-fade-in-up delay-3" style="margin-top:var(--space-5);">
            <div class="section-header">
              <h3>Today's Schedule</h3>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('timetable')">View All</button>
            </div>
            <div id="today-feed">
              ${feed.length ? feed.map(renderFeedItem).join('') : `<div class="empty-state" style="padding:var(--space-8)"><div class="empty-icon">📅</div><div class="empty-title">Nothing scheduled yet</div><div class="empty-desc">Click on the timetable to add blocks</div></div>`}
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN -->
        <div class="dash-sidebar">

          <!-- Daily Quest -->
          ${renderDailyQuest(s)}

          <!-- Quick Tasks -->
          <div class="card" style="margin-top:var(--space-4);">
            <div class="section-header">
              <h3>Upcoming Tasks</h3>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('todos')">All Tasks</button>
            </div>
            ${todayTasks.length ? todayTasks.map(t => renderQuickTask(t)).join('') : '<div class="empty-state" style="padding:var(--space-6)"><div class="empty-icon">🎉</div><div class="empty-title">All done!</div><div class="empty-desc">You crushed it today!</div></div>'}
          </div>

          <!-- Focus Mode CTA -->
          <div class="card card-glow" style="margin-top:var(--space-4);background:linear-gradient(135deg,rgba(34,211,238,0.08),rgba(124,58,237,0.06));border-color:rgba(34,211,238,0.25);text-align:center;padding:var(--space-6);">
            <div style="font-size:2.5rem;margin-bottom:var(--space-3);">🧘</div>
            <h3 style="margin-bottom:var(--space-2);">Focus Mode</h3>
            <p style="font-size:0.82rem;margin-bottom:var(--space-4);">Earn +20 XP &amp; +8 coins per session</p>
            <button class="btn btn-primary w-full" onclick="App.navigate('focus')">Start Pomodoro</button>
          </div>

          <!-- Streak Info -->
          <div class="card" style="margin-top:var(--space-4);">
            <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-4);">
              <div style="font-size:2.2rem;" class="anim-flame">🔥</div>
              <div>
                <div style="font-size:1.6rem;font-weight:700;font-family:var(--font-display);color:var(--orange-500);">${s.user.streak}</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">Day Streak</div>
              </div>
              <div style="margin-left:auto;text-align:right;">
                <div style="font-size:0.85rem;font-weight:600;color:var(--cyan-400);">❄️ ${s.user.streakFreezes}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Freezes left</div>
              </div>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${Math.min(100, (s.user.streak % 7) / 7 * 100)}%;"></div>
            </div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:var(--space-2);">${7 - (s.user.streak % 7)} days to next milestone 🎯</div>
          </div>

          <!-- Recent Achievements -->
          ${renderRecentAchievements(s)}

        </div>
      </div>
    `;

    // Attach mood buttons
    attachMoodHandlers(s);
  }

  function renderProgressRing(done, total) {
    const pct = total > 0 ? done / total : 0;
    const RADIUS = 54;
    const CIRCUM = 2 * Math.PI * RADIUS;
    const offset = CIRCUM * (1 - pct);
    const color = pct >= 1 ? '#10B981' : pct >= 0.5 ? '#A855F7' : '#7C3AED';

    return `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:140px;height:140px;">
        <svg width="140" height="140" viewBox="0 0 140 140" style="transform:rotate(-90deg);">
          <circle cx="70" cy="70" r="${RADIUS}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="10"/>
          <circle cx="70" cy="70" r="${RADIUS}" fill="none"
            stroke="${color}" stroke-width="10"
            stroke-linecap="round"
            stroke-dasharray="${CIRCUM}"
            stroke-dashoffset="${offset}"
            style="transition:stroke-dashoffset 1s var(--ease-out);filter:drop-shadow(0 0 8px ${color}88);"/>
        </svg>
        <div style="position:absolute;text-align:center;">
          <div style="font-size:1.6rem;font-weight:700;font-family:var(--font-display);color:${color};">${done}/${total}</div>
          <div style="font-size:0.7rem;color:var(--text-muted);">tasks</div>
        </div>
      </div>
    `;
  }

  function buildTodayFeed(s, now) {
    const items = [];
    const todayDay = (now.getDay() + 6) % 7; // 0=Mon

    // Add today's timetable blocks
    s.timetable.filter(b => b.day === todayDay).forEach(b => {
      const hh = Math.floor(b.startHour);
      const mm = Math.round((b.startHour - hh) * 60);
      items.push({
        type: 'block',
        time: `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`,
        timeVal: b.startHour,
        title: b.title,
        sub: `${b.duration}h • ${b.category}`,
        color: b.color,
        icon: { study: '📚', work: '💼', personal: '🌟', health: '💪' }[b.category] || '📌',
      });
    });

    // Add pending tasks with due times
    s.tasks.filter(t => !t.done && t.dueTime).forEach(t => {
      const [h, m] = t.dueTime.split(':').map(Number);
      items.push({
        type: 'task',
        time: t.dueTime,
        timeVal: h + m / 60,
        title: t.title,
        sub: `${t.priority} priority • +${Gamification.xpForTask(t.priority)}xp`,
        color: { study: '#22D3EE', work: '#A855F7', personal: '#EC4899', health: '#10B981' }[t.category] || '#7C3AED',
        icon: t.priority === 'high' ? '🔴' : t.priority === 'medium' ? '🟡' : '🟢',
        id: t.id,
      });
    });

    return items.sort((a, b) => a.timeVal - b.timeVal).slice(0, 8);
  }

  function renderFeedItem(item) {
    const now = new Date();
    const curH = now.getHours() + now.getMinutes() / 60;
    const isPast = item.timeVal < curH;

    return `
      <div class="feed-item" style="opacity:${isPast ? 0.5 : 1};">
        <div class="feed-time-col">${item.time}</div>
        <div style="display:flex;flex-direction:column;align-items:center;margin:0 var(--space-3);">
          <div style="width:10px;height:10px;border-radius:50%;background:${item.color};flex-shrink:0;margin-top:5px;box-shadow:0 0 8px ${item.color}66;"></div>
          <div style="width:1px;flex:1;background:var(--glass-border);margin-top:4px;"></div>
        </div>
        <div class="feed-content" style="flex:1;">
          <div style="font-size:0.88rem;font-weight:500;color:${isPast ? 'var(--text-muted)' : 'var(--text-primary)'};">${item.title}</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">${item.icon} ${item.sub}</div>
        </div>
        ${item.type === 'block' ? `<div style="width:4px;height:100%;background:${item.color}33;border-radius:2px;"></div>` : ''}
      </div>
    `;
  }

  function renderDailyQuest(s) {
    const q = s.dailyQuest;
    if (!q) return '';
    const pct = Math.min(100, (q.progress / q.target) * 100);
    return `
      <div class="card" style="background:linear-gradient(135deg,rgba(245,158,11,0.08),rgba(236,72,153,0.05));border-color:rgba(245,158,11,0.2);">
        <div style="display:flex;align-items:center;gap:var(--space-2);margin-bottom:var(--space-3);">
          <span style="font-size:1.1rem;">🎯</span>
          <span style="font-size:0.75rem;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:0.08em;">Daily Quest</span>
          ${q.done ? '<span class="badge badge-green" style="margin-left:auto;">Complete! 🎉</span>' : ''}
        </div>
        <div style="font-size:0.9rem;font-weight:500;color:var(--text-primary);margin-bottom:var(--space-3);">${q.text}</div>
        <div class="progress-bar" style="margin-bottom:var(--space-2);">
          <div class="progress-fill gold" style="width:${pct}%;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted);">
          <span>${q.progress} / ${q.target} tasks</span>
          <span style="color:var(--gold-light);font-weight:600;">+${q.reward} 🪙</span>
        </div>
      </div>
    `;
  }

  function renderQuickTask(t) {
    const catColors = { study: '#22D3EE', work: '#A855F7', personal: '#EC4899', health: '#10B981' };
    const col = catColors[t.category] || '#7C3AED';
    return `
      <div class="task-item" style="margin-bottom:var(--space-2);border-left:3px solid ${col};" onclick="Todos.quickToggle('${t.id}')">
        <div class="task-check ${t.done ? 'checked' : ''}" id="qcheck-${t.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="task-body">
          <div class="task-title">${t.title}</div>
          <div class="task-meta">
            <div class="cat-dot" style="background:${col};"></div>
            <span class="text-xs text-muted">${t.category}</span>
            ${t.dueTime ? `<span class="task-time">⏰ ${t.dueTime}</span>` : ''}
            <span class="badge badge-${t.priority === 'high' ? 'red' : t.priority === 'medium' ? 'gold' : 'green'} text-xs">${t.priority}</span>
          </div>
        </div>
        <div style="font-size:0.72rem;color:var(--gold-light);font-weight:600;flex-shrink:0;">+${Gamification.xpForTask(t.priority)}xp</div>
      </div>
    `;
  }

  function renderRecentAchievements(s) {
    const unlocked = s.achievements.filter(a => a.unlocked).slice(0, 4);
    if (!unlocked.length) return '';
    return `
      <div class="card" style="margin-top:var(--space-4);">
        <div class="section-header" style="margin-bottom:var(--space-3);">
          <h3>Recent Badges</h3>
          <button class="btn btn-ghost btn-sm" onclick="App.navigate('stats')">All</button>
        </div>
        <div style="display:flex;gap:var(--space-3);flex-wrap:wrap;">
          ${unlocked.map(a => `
            <div title="${a.desc}" style="display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;" onclick="App.toast('🏆 ${a.name}: ${a.desc}', 'gold')">
              <div style="width:44px;height:44px;border-radius:var(--radius-lg);background:rgba(124,58,237,0.15);display:flex;align-items:center;justify-content:center;font-size:1.4rem;border:1px solid rgba(124,58,237,0.25);transition:transform 0.2s var(--ease-spring);" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">${a.icon}</div>
              <div style="font-size:0.6rem;color:var(--text-muted);text-align:center;">${a.name}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderMoodCheckin(s) {
    const today = new Date().toISOString().split('T')[0];
    if (s.user.moodDate === today && s.user.mood) {
      const moods = { great: '😄', good: '🙂', okay: '😐', tired: '😴', stressed: '😤' };
      return `
        <div class="card" style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-4) var(--space-5);">
          <span style="font-size:1.8rem;">${moods[s.user.mood] || '😊'}</span>
          <div><div style="font-size:0.85rem;font-weight:500;">Feeling ${s.user.mood} today</div><div style="font-size:0.75rem;color:var(--text-muted);">Check in again tomorrow ✨</div></div>
        </div>
      `;
    }
    return `
      <div class="card anim-fade-in-up delay-2">
        <div class="section-header" style="margin-bottom:var(--space-4);">
          <h3>How are you feeling?</h3>
        </div>
        <div class="mood-grid">
          ${[['great','😄','Great'],['good','🙂','Good'],['okay','😐','Okay'],['tired','😴','Tired'],['stressed','😤','Stressed']].map(([val, emoji, label]) => `
            <button class="mood-btn" id="mood-${val}" onclick="Dashboard.setMood('${val}')">
              <span class="mood-emoji">${emoji}</span>
              <span class="mood-label">${label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function attachMoodHandlers() {}

  function setMood(mood) {
    const s = Store.get();
    s.user.mood = mood;
    s.user.moodDate = new Date().toISOString().split('T')[0];
    Store.save();
    App.toast(`${['great','good'].includes(mood) ? '😊' : '💙'} Got it! Let's make today count.`, 'purple');
    render();
  }

  return { render, setMood };
})();
