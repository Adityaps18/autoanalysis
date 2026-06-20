/**
 * timetable.js — Weekly grid with live time indicator and click-to-add
 */

const Timetable = (() => {
  const START_HOUR = 6;
  const END_HOUR   = 24;
  const HOUR_PX    = 60;
  const DAYS       = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const catColors  = { study: '#22D3EE', work: '#A855F7', personal: '#EC4899', health: '#10B981' };
  let dragState = null;
  let currentTimeInterval = null;

  function render() {
    const el = document.getElementById('view-timetable');
    el.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-5);">
          <div>
            <h2 class="anim-fade-in">Weekly Timetable</h2>
            <p class="anim-fade-in delay-1">Click any slot to add a block</p>
          </div>
          <div style="display:flex;gap:var(--space-3);">
            <div style="display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;">
              ${Object.entries(catColors).map(([cat, col]) => `
                <div style="display:flex;align-items:center;gap:6px;font-size:0.78rem;color:var(--text-secondary);">
                  <div style="width:10px;height:10px;border-radius:3px;background:${col};"></div>${cat}
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Google Calendar sync banner -->
        <div class="card anim-fade-in" style="margin-bottom:var(--space-4);display:flex;align-items:center;gap:var(--space-4);background:linear-gradient(135deg,rgba(34,197,94,0.07),rgba(34,211,238,0.05));border-color:rgba(34,211,238,0.2);">
          <div style="font-size:1.5rem;">📅</div>
          <div style="flex:1;">
            <div style="font-size:0.88rem;font-weight:600;">Google Calendar</div>
            <div style="font-size:0.75rem;color:var(--text-muted);">Connect to sync your events automatically</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="Timetable.connectCalendar()">Connect</button>
        </div>

        <!-- Grid container -->
        <div class="card" style="padding:0;overflow-x:auto;">
          <div id="timetable-grid" style="min-width:700px;"></div>
        </div>
      </div>
    `;

    buildGrid();
    startCurrentTimeLine();
    // Auto-scroll to current time
    setTimeout(() => {
      const now = new Date();
      const grid = document.getElementById('timetable-grid');
      if (grid) {
        const h = now.getHours() + now.getMinutes() / 60;
        const scrollPos = Math.max(0, (h - START_HOUR - 1) * HOUR_PX);
        grid.scrollTop = scrollPos;
      }
    }, 100);
  }

  function buildGrid() {
    const s = Store.get();
    const container = document.getElementById('timetable-grid');
    if (!container) return;

    const totalH = (END_HOUR - START_HOUR) * HOUR_PX;

    let html = `
      <div style="display:flex;">
        <!-- Time axis -->
        <div style="width:52px;flex-shrink:0;padding-top:40px;">
          ${Array.from({length: END_HOUR - START_HOUR}, (_, i) => `
            <div style="height:${HOUR_PX}px;display:flex;align-items:flex-start;justify-content:flex-end;padding-right:8px;padding-top:2px;">
              <span style="font-size:0.68rem;color:var(--text-muted);font-weight:500;">${String(START_HOUR + i).padStart(2,'0')}:00</span>
            </div>
          `).join('')}
        </div>

        <!-- Day columns -->
        ${DAYS.map((day, dayIdx) => buildDayColumn(day, dayIdx, s, totalH)).join('')}
      </div>
    `;

    container.innerHTML = html;

    // Attach click handlers
    DAYS.forEach((_, dayIdx) => {
      const col = document.getElementById(`day-col-${dayIdx}`);
      if (col) {
        col.addEventListener('click', e => {
          if (e.target.closest('.time-block')) return;
          const rect = col.getBoundingClientRect();
          const y = e.clientY - rect.top;
          const hour = START_HOUR + y / HOUR_PX;
          openAddBlockModal(dayIdx, Math.floor(hour * 2) / 2);
        });
      }
    });

    // Attach block click handlers
    s.timetable.forEach(b => {
      const el = document.getElementById(`block-${b.id}`);
      if (el) {
        el.addEventListener('click', e => { e.stopPropagation(); openBlockDetail(b.id); });
      }
    });
  }

  function buildDayColumn(day, dayIdx, s, totalH) {
    const now = new Date();
    const todayIdx = (now.getDay() + 6) % 7;
    const isToday  = dayIdx === todayIdx;

    // Calculate actual date for this day
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - todayIdx + dayIdx);
    const dateNum = startOfWeek.getDate();
    const monthStr = startOfWeek.toLocaleDateString('en-US', { month: 'short' });

    const blocks = s.timetable.filter(b => b.day === dayIdx);

    return `
      <div style="flex:1;min-width:0;position:relative;">
        <!-- Day header -->
        <div style="height:40px;display:flex;align-items:center;justify-content:center;border-bottom:1px solid var(--glass-border);position:sticky;top:0;background:var(--bg-card);z-index:5;">
          <div style="text-align:center;">
            <div style="font-size:0.72rem;color:${isToday ? 'var(--purple-400)' : 'var(--text-muted)'};text-transform:uppercase;letter-spacing:0.08em;font-weight:${isToday ? 700 : 400};">${day}</div>
            <div style="font-size:0.8rem;font-weight:700;color:${isToday ? 'var(--purple-300)' : 'var(--text-secondary)'}">${dateNum}</div>
            ${isToday ? '<div style="width:6px;height:6px;border-radius:50%;background:var(--pink-500);margin:2px auto 0;animation:pulse 2s infinite;"></div>' : ''}
          </div>
        </div>

        <!-- Column body -->
        <div id="day-col-${dayIdx}" style="position:relative;height:${totalH}px;cursor:pointer;border-right:1px solid var(--glass-border);">
          <!-- Hour lines -->
          ${Array.from({length: END_HOUR - START_HOUR}, (_, i) => `
            <div style="position:absolute;top:${i * HOUR_PX}px;left:0;right:0;border-top:1px solid rgba(255,255,255,0.04);pointer-events:none;"></div>
            <div style="position:absolute;top:${i * HOUR_PX + HOUR_PX/2}px;left:0;right:0;border-top:1px dashed rgba(255,255,255,0.02);pointer-events:none;"></div>
          `).join('')}

          <!-- Current time line -->
          ${isToday ? `<div id="time-line" style="position:absolute;left:0;right:0;height:2px;background:var(--pink-500);z-index:10;pointer-events:none;animation:currentTimePulse 2s ease-in-out infinite;">
            <div style="position:absolute;left:-4px;top:-4px;width:10px;height:10px;border-radius:50%;background:var(--pink-500);"></div>
          </div>` : ''}

          <!-- Blocks -->
          ${blocks.map(b => renderBlock(b)).join('')}
        </div>
      </div>
    `;
  }

  function renderBlock(b) {
    const top  = (b.startHour - START_HOUR) * HOUR_PX;
    const height = b.duration * HOUR_PX - 4;
    const alpha = 'cc';
    const bg = b.color + '33';
    const border = b.color + '88';
    return `
      <div class="time-block" id="block-${b.id}" style="top:${top}px;height:${height}px;background:${bg};border-color:${border};border-left:3px solid ${b.color};">
        <div style="font-size:0.7rem;font-weight:700;color:${b.color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${b.title}</div>
        <div style="font-size:0.62rem;color:${b.color}99;">${formatHour(b.startHour)} – ${formatHour(b.startHour + b.duration)}</div>
      </div>
    `;
  }

  function formatHour(h) {
    const hh = Math.floor(h);
    const mm = Math.round((h - hh) * 60);
    const ampm = hh >= 12 ? 'pm' : 'am';
    const h12  = hh > 12 ? hh - 12 : hh === 0 ? 12 : hh;
    return `${h12}${mm > 0 ? ':' + String(mm).padStart(2,'0') : ''}${ampm}`;
  }

  function startCurrentTimeLine() {
    if (currentTimeInterval) clearInterval(currentTimeInterval);
    updateTimeLine();
    currentTimeInterval = setInterval(updateTimeLine, 60000);
  }

  function updateTimeLine() {
    const line = document.getElementById('time-line');
    if (!line) return;
    const now = new Date();
    const h = now.getHours() + now.getMinutes() / 60;
    const top = (h - START_HOUR) * HOUR_PX;
    line.style.top = Math.max(0, top) + 'px';
  }

  function openAddBlockModal(dayIdx, startHour) {
    const existing = document.getElementById('block-modal-overlay');
    if (existing) existing.remove();

    const hh = Math.floor(startHour);
    const mm = Math.round((startHour - hh) * 60);

    const div = document.createElement('div');
    div.className = 'modal-overlay';
    div.id = 'block-modal-overlay';
    div.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>Add Time Block</h3>
          <button class="modal-close btn btn-ghost btn-icon" onclick="document.getElementById('block-modal-overlay').remove()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="form-group">
          <label class="form-label">Title</label>
          <input type="text" id="block-title" placeholder="e.g. Data Structures Lecture" autofocus>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);">
          <div class="form-group">
            <label class="form-label">Day</label>
            <select id="block-day">
              ${DAYS.map((d,i) => `<option value="${i}" ${i === dayIdx ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select id="block-cat">
              <option value="study">📚 Study</option>
              <option value="work">💼 Work</option>
              <option value="personal">🌟 Personal</option>
              <option value="health">💪 Health</option>
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);">
          <div class="form-group">
            <label class="form-label">Start Time</label>
            <input type="time" id="block-start" value="${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}">
          </div>
          <div class="form-group">
            <label class="form-label">Duration (hours)</label>
            <select id="block-dur">
              <option value="0.5">30 min</option>
              <option value="1" selected>1 hour</option>
              <option value="1.5">1.5 hours</option>
              <option value="2">2 hours</option>
              <option value="3">3 hours</option>
              <option value="4">4 hours</option>
            </select>
          </div>
        </div>

        <div style="display:flex;gap:var(--space-3);margin-top:var(--space-2);">
          <button class="btn btn-ghost" style="flex:1;" onclick="document.getElementById('block-modal-overlay').remove()">Cancel</button>
          <button class="btn btn-primary" style="flex:2;" onclick="Timetable.saveBlock()">Add Block</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    div.addEventListener('click', e => { if (e.target === div) div.remove(); });
  }

  function saveBlock() {
    const title = document.getElementById('block-title').value.trim();
    const day   = parseInt(document.getElementById('block-day').value);
    const cat   = document.getElementById('block-cat').value;
    const startStr = document.getElementById('block-start').value;
    const dur   = parseFloat(document.getElementById('block-dur').value);

    if (!title) { App.toast('⚠️ Please enter a title', 'red'); return; }

    const [hh, mm] = startStr.split(':').map(Number);
    const startHour = hh + mm / 60;

    const block = {
      id: uid(),
      day, title, category: cat,
      startHour, duration: dur,
      color: catColors[cat] || '#7C3AED',
    };

    const s = Store.get();
    s.timetable.push(block);
    Store.save();

    document.getElementById('block-modal-overlay').remove();
    App.toast('📅 Block added!', 'cyan');
    buildGrid();
    startCurrentTimeLine();
  }

  function openBlockDetail(id) {
    const s = Store.get();
    const b = s.timetable.find(x => x.id === id);
    if (!b) return;
    const existing = document.getElementById('block-detail-overlay');
    if (existing) existing.remove();

    const div = document.createElement('div');
    div.className = 'modal-overlay';
    div.id = 'block-detail-overlay';
    div.innerHTML = `
      <div class="modal" style="max-width:360px;">
        <div class="modal-header">
          <h3>${b.title}</h3>
          <button class="modal-close btn btn-ghost btn-icon" onclick="document.getElementById('block-detail-overlay').remove()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div style="display:flex;flex-direction:column;gap:var(--space-3);">
          <div style="display:flex;gap:var(--space-3);">
            <div class="badge badge-purple">${DAYS[b.day]}</div>
            <div class="badge badge-cyan">${b.category}</div>
          </div>
          <div style="font-size:0.88rem;color:var(--text-secondary);">⏰ ${formatHour(b.startHour)} – ${formatHour(b.startHour + b.duration)} &nbsp;(${b.duration}h)</div>
          <button class="btn btn-danger btn-sm" onclick="Timetable.deleteBlock('${b.id}')">🗑️ Delete Block</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    div.addEventListener('click', e => { if (e.target === div) div.remove(); });
  }

  function deleteBlock(id) {
    const s = Store.get();
    s.timetable = s.timetable.filter(b => b.id !== id);
    Store.save();
    const overlay = document.getElementById('block-detail-overlay');
    if (overlay) overlay.remove();
    buildGrid();
    App.toast('🗑️ Block removed', 'gray');
  }

  function connectCalendar() {
    App.toast('📅 Demo: 3 Google Calendar events imported!', 'cyan');
    const s = Store.get();
    // Inject demo calendar events
    const demos = [
      { id: uid(), day: 1, startHour: 13, duration: 1, title: 'Team Standup (GCal)', category: 'work', color: '#4285F4' },
      { id: uid(), day: 3, startHour: 16, duration: 1.5, title: 'Doctor Appointment (GCal)', category: 'personal', color: '#0F9D58' },
    ];
    demos.forEach(d => {
      if (!s.timetable.find(b => b.title === d.title)) s.timetable.push(d);
    });
    Store.save();
    buildGrid();
  }

  return { render, saveBlock, deleteBlock, connectCalendar };
})();
