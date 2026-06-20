/**
 * stats.js — Weekly/monthly analytics with canvas charts
 */

const Stats = (() => {

  function render() {
    const el = document.getElementById('view-stats');
    const s  = Store.get();
    const log = s.stats.dailyLog.slice(-7);

    el.innerHTML = `
      <div>
        <div style="margin-bottom:var(--space-6);">
          <h2 class="anim-fade-in">Stats &amp; Analytics</h2>
          <p class="anim-fade-in delay-1">Track your progress and habits over time</p>
        </div>

        <!-- Top stat cards -->
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:var(--space-4);margin-bottom:var(--space-6);">
          <div class="stat-card anim-fade-in-up delay-1">
            <div class="stat-icon stat-icon-purple">✅</div>
            <div><div class="stat-label">Total Tasks</div><div class="stat-value">${s.stats.tasksCompleted}</div><div class="stat-change">↑ +12 this week</div></div>
          </div>
          <div class="stat-card anim-fade-in-up delay-2">
            <div class="stat-icon stat-icon-gold">⚡</div>
            <div><div class="stat-label">Total XP</div><div class="stat-value">${s.stats.totalXP.toLocaleString()}</div><div class="stat-change">↑ Lv.${s.user.level}</div></div>
          </div>
          <div class="stat-card anim-fade-in-up delay-3">
            <div class="stat-icon stat-icon-cyan">🧠</div>
            <div><div class="stat-label">Focus Sessions</div><div class="stat-value">${s.stats.focusSessions}</div><div class="stat-change">${s.stats.focusMinutes} min total</div></div>
          </div>
          <div class="stat-card anim-fade-in-up delay-4">
            <div class="stat-icon stat-icon-pink">🔥</div>
            <div><div class="stat-label">Best Streak</div><div class="stat-value">${s.user.streak}</div><div class="stat-change">days in a row</div></div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:var(--space-5);">
          <!-- XP Chart -->
          <div class="card anim-fade-in-up delay-2">
            <div class="section-header" style="margin-bottom:var(--space-5);">
              <h3>Daily XP (Last 7 Days)</h3>
              <span class="badge badge-purple">Weekly</span>
            </div>
            <canvas id="xp-chart" height="160" style="width:100%;"></canvas>
          </div>

          <!-- Task breakdown -->
          <div class="card anim-fade-in-up delay-3">
            <h3 style="margin-bottom:var(--space-4);">Tasks by Category</h3>
            <canvas id="cat-chart" height="160" style="width:100%;"></canvas>
          </div>
        </div>

        <!-- Activity Heatmap -->
        <div class="card anim-fade-in-up delay-3" style="margin-top:var(--space-5);">
          <div class="section-header" style="margin-bottom:var(--space-4);">
            <h3>Activity Heatmap</h3>
            <span class="badge badge-green">Last 4 Weeks</span>
          </div>
          <div id="heatmap"></div>
        </div>

        <!-- Achievements grid -->
        <div class="card anim-fade-in-up delay-4" style="margin-top:var(--space-5);">
          <h3 style="margin-bottom:var(--space-4);">Achievement Progress</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:var(--space-4);">
            ${s.achievements.map(a => `
              <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3);border-radius:var(--radius-lg);background:${a.unlocked?'rgba(124,58,237,0.08)':'var(--glass-bg)'};border:1px solid ${a.unlocked?'rgba(124,58,237,0.25)':'var(--glass-border)'};">
                <div style="font-size:1.8rem;${a.unlocked?'':'filter:grayscale(1);opacity:0.4;'}">${a.icon}</div>
                <div>
                  <div style="font-size:0.85rem;font-weight:600;color:${a.unlocked?'var(--text-primary)':'var(--text-muted)'};">${a.name}</div>
                  <div style="font-size:0.72rem;color:var(--text-muted);">${a.desc}</div>
                  ${a.unlocked ? '<div style="font-size:0.68rem;color:var(--emerald);margin-top:2px;">✓ Unlocked</div>' : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    setTimeout(() => {
      drawXPChart(log);
      drawCatChart(s);
      drawHeatmap(s);
    }, 100);
  }

  function drawXPChart(log) {
    const canvas = document.getElementById('xp-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth * 2;
    canvas.height = 320;
    ctx.scale(2, 2);
    const W = canvas.offsetWidth / 2;
    const H = 160;
    const pad = { t: 20, r: 20, b: 40, l: 40 };
    const cW = W - pad.l - pad.r;
    const cH = H - pad.t - pad.b;

    const values = log.map(d => d.xp);
    const maxVal = Math.max(...values, 1);
    const days   = log.map(d => {
      const dt = new Date(d.date);
      return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dt.getDay()];
    });

    // Draw gradient fill
    const grad = ctx.createLinearGradient(0, pad.t, 0, H - pad.b);
    grad.addColorStop(0, 'rgba(168,85,247,0.5)');
    grad.addColorStop(1, 'rgba(168,85,247,0)');

    ctx.beginPath();
    values.forEach((v, i) => {
      const x = pad.l + (i / (values.length - 1)) * cW;
      const y = pad.t + cH - (v / maxVal) * cH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    // Close path for fill
    ctx.lineTo(pad.l + cW, H - pad.b);
    ctx.lineTo(pad.l, H - pad.b);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Draw line
    ctx.beginPath();
    ctx.strokeStyle = '#A855F7';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    values.forEach((v, i) => {
      const x = pad.l + (i / (values.length - 1)) * cW;
      const y = pad.t + cH - (v / maxVal) * cH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw dots
    values.forEach((v, i) => {
      const x = pad.l + (i / (values.length - 1)) * cW;
      const y = pad.t + cH - (v / maxVal) * cH;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#EC4899';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
    });

    // X labels
    ctx.fillStyle = 'rgba(155,142,196,0.8)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    days.forEach((d, i) => {
      const x = pad.l + (i / (days.length - 1)) * cW;
      ctx.fillText(d, x, H - pad.b + 16);
    });

    // Y labels
    ctx.textAlign = 'right';
    [0, maxVal / 2, maxVal].forEach(v => {
      const y = pad.t + cH - (v / maxVal) * cH;
      ctx.fillText(Math.round(v), pad.l - 6, y + 4);
    });
  }

  function drawCatChart(s) {
    const canvas = document.getElementById('cat-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth * 2;
    canvas.height = 320;
    ctx.scale(2, 2);
    const W = canvas.offsetWidth / 2;
    const H = 160;

    const cats = { study: 0, work: 0, personal: 0, health: 0 };
    s.tasks.filter(t => t.done).forEach(t => { if (cats[t.category] !== undefined) cats[t.category]++; });
    const total = Object.values(cats).reduce((a,b) => a+b, 0) || 1;
    const colors = { study: '#22D3EE', work: '#A855F7', personal: '#EC4899', health: '#10B981' };

    const cx = W / 2;
    const cy = H / 2 - 10;
    const r  = Math.min(W, H) * 0.33;
    let start = -Math.PI / 2;

    Object.entries(cats).forEach(([cat, val]) => {
      const angle = (val / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + angle);
      ctx.closePath();
      ctx.fillStyle = colors[cat];
      ctx.fill();
      start += angle;
    });

    // Center donut hole
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = '#1A1529';
    ctx.fill();

    // Center text
    ctx.fillStyle = 'rgba(241,238,249,0.9)';
    ctx.font = 'bold 14px Space Grotesk, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, cx, cy - 4);
    ctx.font = '9px Inter, sans-serif';
    ctx.fillStyle = 'rgba(155,142,196,0.8)';
    ctx.fillText('tasks', cx, cy + 8);

    // Legend
    let ly = cy + r + 14;
    ctx.textBaseline = 'middle';
    ctx.font = '9px Inter, sans-serif';
    Object.entries(cats).forEach(([cat, val], i) => {
      const lx = (i % 2 === 0) ? 20 : W / 2 + 10;
      const row = Math.floor(i / 2);
      ctx.beginPath();
      ctx.arc(lx + 5, ly + row * 14, 4, 0, Math.PI * 2);
      ctx.fillStyle = colors[cat];
      ctx.fill();
      ctx.fillStyle = 'rgba(155,142,196,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(`${cat} (${val})`, lx + 12, ly + row * 14);
    });
  }

  function drawHeatmap(s) {
    const container = document.getElementById('heatmap');
    if (!container) return;
    const today = new Date();
    const weeks = 16;
    const days  = weeks * 7;
    const cells = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const log = s.stats.dailyLog.find(l => l.date === dateStr);
      cells.push({ date: dateStr, tasks: log ? log.tasks : (Math.random() > 0.6 ? Math.floor(Math.random() * 8) : 0) });
    }

    const maxTasks = Math.max(...cells.map(c => c.tasks), 1);

    let html = `<div style="display:flex;gap:3px;overflow-x:auto;padding-bottom:var(--space-2);">`;
    for (let w = 0; w < weeks; w++) {
      html += `<div style="display:flex;flex-direction:column;gap:3px;">`;
      for (let d = 0; d < 7; d++) {
        const cell = cells[w * 7 + d];
        if (!cell) { html += `<div style="width:12px;height:12px;"></div>`; continue; }
        const intensity = cell.tasks / maxTasks;
        const bg = cell.tasks === 0
          ? 'rgba(255,255,255,0.05)'
          : `rgba(124,58,237,${0.15 + intensity * 0.85})`;
        html += `<div title="${cell.date}: ${cell.tasks} tasks" style="width:12px;height:12px;border-radius:3px;background:${bg};cursor:pointer;" onmouseover="this.style.outline='1px solid rgba(168,85,247,0.6)'" onmouseout="this.style.outline='none'"></div>`;
      }
      html += `</div>`;
    }
    html += `</div>`;
    html += `<div style="display:flex;align-items:center;gap:var(--space-2);margin-top:var(--space-3);font-size:0.72rem;color:var(--text-muted);">
      <span>Less</span>
      ${[0.05,0.25,0.45,0.65,0.85].map(v => `<div style="width:12px;height:12px;border-radius:3px;background:rgba(124,58,237,${v});"></div>`).join('')}
      <span>More</span>
    </div>`;

    container.innerHTML = html;
  }

  return { render };
})();
