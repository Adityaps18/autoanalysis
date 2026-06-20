/**
 * todos.js — Full To-Do List with task CRUD and reward animations
 */

const Todos = (() => {
  let activeCategory = 'all';
  let searchQuery = '';

  const catColors = { study: '#22D3EE', work: '#A855F7', personal: '#EC4899', health: '#10B981' };
  const catIcons  = { study: '📚', work: '💼', personal: '🌟', health: '💪' };

  function render() {
    const el = document.getElementById('view-todos');
    // Show FAB when on todos page
    const fab = document.getElementById('add-task-fab');
    if (fab) fab.style.display = 'flex';
    // Hide when navigating away
    document.querySelectorAll('.nav-item:not(#nav-todos)').forEach(n => {
      n.addEventListener('click', () => { if (fab) fab.style.display = 'none'; }, { once: true });
    });

    const s = Store.get();
    const pending = s.tasks.filter(t => !t.done).length;
    const done = s.tasks.filter(t => t.done).length;

    el.innerHTML = `
      <div style="max-width:900px;">
        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-5);">
          <div>
            <h2 class="anim-fade-in">To-Do List</h2>
            <p class="anim-fade-in delay-1">Manage your tasks, earn coins &amp; XP</p>
          </div>
          <div style="display:flex;align-items:center;gap:var(--space-3);">
            <div style="font-size:0.8rem;color:var(--text-muted);">
              <span style="color:var(--purple-400);font-weight:600;">${pending}</span> pending · <span style="color:var(--emerald);font-weight:600;">${done}</span> done
            </div>
            <button class="btn btn-primary anim-fade-in delay-2" onclick="Todos.openAddModal()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Task
            </button>
          </div>
        </div>

        <!-- Search -->
        <div class="search-bar anim-fade-in delay-1" style="margin-bottom:var(--space-4);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search tasks..." id="task-search" oninput="Todos.search(this.value)" value="${searchQuery}">
        </div>

        <!-- Category Tabs -->
        <div class="tabs anim-fade-in delay-2" style="margin-bottom:var(--space-5);" id="cat-tabs">
          ${['all','study','work','personal','health'].map(c => `
            <button class="tab-btn ${activeCategory === c ? 'active' : ''}" onclick="Todos.setCategory('${c}')" id="cat-tab-${c}">
              ${c === 'all' ? '🗂 All' : catIcons[c] + ' ' + c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          `).join('')}
        </div>

        <!-- Task List -->
        <div id="task-list"></div>

      </div>
    `;

    renderTaskList();
  }

  function renderTaskList() {
    const s = Store.get();
    const container = document.getElementById('task-list');
    if (!container) return;

    let tasks = s.tasks;
    if (activeCategory !== 'all') tasks = tasks.filter(t => t.category === activeCategory);
    if (searchQuery) tasks = tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));

    const pending   = tasks.filter(t => !t.done);
    const completed = tasks.filter(t => t.done);

    let html = '';

    if (pending.length === 0 && completed.length === 0) {
      html = `
        <div class="empty-state" style="padding:var(--space-16) var(--space-8);">
          <div style="font-size:5rem;margin-bottom:var(--space-4);opacity:0.6;">🌱</div>
          <div class="empty-title" style="font-size:1.2rem;">Your task list is empty</div>
          <div class="empty-desc">Add your first task to start earning XP and coins!</div>
          <button class="btn btn-primary" style="margin-top:var(--space-5);" onclick="Todos.openAddModal()">+ Add Your First Task</button>
        </div>
      `;
    } else {
      if (pending.length) {
        html += `<div class="section-title" style="margin-bottom:var(--space-3);">Pending (${pending.length})</div>`;
        html += pending.map(renderTask).join('');
      }
      if (completed.length) {
        html += `<div class="section-title" style="margin-top:var(--space-5);margin-bottom:var(--space-3);">Completed (${completed.length})</div>`;
        html += completed.map(renderTask).join('');
      }
    }

    container.innerHTML = html;
  }

  function renderTask(t) {
    const col = catColors[t.category] || '#7C3AED';
    const subtasksDone = t.subtasks.filter(s => s.done).length;
    const hasSubtasks = t.subtasks.length > 0;

    return `
      <div class="task-item ${t.done ? 'completed' : ''} anim-fade-in" id="task-${t.id}" style="border-left:3px solid ${col}20;">
        <div class="task-check ${t.done ? 'checked' : ''}" onclick="Todos.toggleTask('${t.id}',event)" id="check-${t.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="task-body" onclick="Todos.expandTask('${t.id}')">
          <div class="task-title">${t.title}</div>
          <div class="task-meta" style="margin-top:var(--space-1);">
            <div class="cat-dot" style="background:${col};"></div>
            <span class="text-xs" style="color:${col};font-weight:600;">${catIcons[t.category]} ${t.category}</span>
            <span class="badge ${t.priority === 'high' ? 'priority-high' : t.priority === 'medium' ? 'priority-medium' : 'priority-low'}">${t.priority}</span>
            ${t.dueTime ? `<span class="task-time"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>${t.dueTime}</span>` : ''}
            <span class="task-reward">🪙 ${Gamification.coinsForTask(t.priority)} &nbsp;⚡ +${Gamification.xpForTask(t.priority)}xp</span>
            ${hasSubtasks ? `<span class="text-xs text-muted">${subtasksDone}/${t.subtasks.length} subtasks</span>` : ''}
          </div>
          ${hasSubtasks ? `
            <div class="subtask-list" id="subtasks-${t.id}" style="display:none;">
              ${t.subtasks.map(st => `
                <div class="subtask-item" onclick="Todos.toggleSubtask('${t.id}','${st.id}',event)">
                  <div class="subtask-check ${st.done ? 'checked' : ''}">
                    ${st.done ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
                  </div>
                  <span style="${st.done ? 'text-decoration:line-through;opacity:0.5;' : ''}">${st.title}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <!-- Actions -->
        <div class="task-actions" style="display:flex;gap:var(--space-2);align-items:flex-start;">
          <button class="btn btn-ghost btn-icon" onclick="Todos.deleteTask('${t.id}',event)" title="Delete" style="color:var(--text-muted);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function toggleTask(id, event) {
    if (event) event.stopPropagation();
    const s = Store.get();
    const task = s.tasks.find(t => t.id === id);
    if (!task) return;

    if (task.done) {
      task.done = false;
      Store.save();
      renderTaskList();
      return;
    }

    // Animate check
    const checkEl = document.getElementById(`check-${id}`);
    const taskEl  = document.getElementById(`task-${id}`);
    if (checkEl) checkEl.classList.add('checked');

    // Get position for particles
    const rect = checkEl ? checkEl.getBoundingClientRect() : { left: 100, top: 100 };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;

    // Award gamification
    const result = Gamification.completeTask(task);

    // Use taskCompletePop (distinct from level-up starBurst)
    Particles.taskCompletePop(cx, cy);
    setTimeout(() => Particles.coinFlyIn(cx, cy), 180);
    setTimeout(() => Particles.xpFlyIn(cx, cy - 30, result.xp), 380);

    // Toast
    App.toast(`✅ +${result.xp} XP &nbsp; 🪙 +${result.coins} coins`, 'purple');

    // Mark done
    task.done = true;
    Store.save();

    // Fade out then re-render
    if (taskEl) {
      taskEl.style.transition = 'opacity 0.5s, transform 0.5s';
      taskEl.style.opacity = '0.4';
      taskEl.style.transform = 'translateX(10px)';
    }

    setTimeout(() => {
      renderTaskList();
      App.updateTopbar();
      if (document.getElementById('view-dashboard').classList.contains('active')) Dashboard.render();
    }, 600);
  }

  function quickToggle(id) {
    toggleTask(id, null);
  }

  function expandTask(id) {
    const subtasks = document.getElementById(`subtasks-${id}`);
    if (!subtasks) return;
    subtasks.style.display = subtasks.style.display === 'none' ? 'flex' : 'none';
  }

  function toggleSubtask(taskId, stId, event) {
    if (event) event.stopPropagation();
    const s = Store.get();
    const task = s.tasks.find(t => t.id === taskId);
    if (!task) return;
    const st = task.subtasks.find(s => s.id === stId);
    if (st) { st.done = !st.done; Store.save(); renderTaskList(); }
  }

  function deleteTask(id, event) {
    if (event) event.stopPropagation();
    const s = Store.get();
    s.tasks = s.tasks.filter(t => t.id !== id);
    Store.save();
    renderTaskList();
    App.toast('🗑️ Task deleted', 'gray');
  }

  function setCategory(cat) {
    activeCategory = cat;
    document.querySelectorAll('.tab-btn[id^="cat-tab-"]').forEach(b => b.classList.remove('active'));
    const activeBtn = document.getElementById(`cat-tab-${cat}`);
    if (activeBtn) activeBtn.classList.add('active');
    renderTaskList();
  }

  function search(q) {
    searchQuery = q;
    renderTaskList();
  }

  function openAddModal() {
    const overlay = document.getElementById('task-modal-overlay');
    if (overlay) { overlay.classList.remove('hidden'); return; }
    _createAddModal();
  }

  function _createAddModal() {
    const div = document.createElement('div');
    div.className = 'modal-overlay';
    div.id = 'task-modal-overlay';
    div.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>Add New Task</h3>
          <button class="modal-close btn btn-ghost btn-icon" onclick="document.getElementById('task-modal-overlay').classList.add('hidden')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="form-group">
          <label class="form-label">Task Title</label>
          <input type="text" id="task-title-input" placeholder="What do you need to do?" autofocus>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);">
          <div class="form-group">
            <label class="form-label">Category</label>
            <select id="task-cat-input">
              <option value="study">📚 Study</option>
              <option value="work">💼 Work</option>
              <option value="personal">🌟 Personal</option>
              <option value="health">💪 Health</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Priority</label>
            <select id="task-priority-input">
              <option value="high">🔴 High (+50 XP)</option>
              <option value="medium" selected>🟡 Medium (+25 XP)</option>
              <option value="low">🟢 Low (+10 XP)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Due Time (optional)</label>
          <input type="time" id="task-time-input">
        </div>

        <div class="form-group">
          <label class="form-label">Subtasks (one per line, optional)</label>
          <textarea id="task-subtasks-input" rows="3" placeholder="Review notes&#10;Practice problems&#10;Write summary"></textarea>
        </div>

        <div style="display:flex;gap:var(--space-3);margin-top:var(--space-2);">
          <button class="btn btn-ghost" style="flex:1;" onclick="document.getElementById('task-modal-overlay').classList.add('hidden')">Cancel</button>
          <button class="btn btn-primary" style="flex:2;" onclick="Todos.saveTask()">Add Task ✨</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    div.addEventListener('click', e => { if (e.target === div) div.classList.add('hidden'); });
    document.getElementById('task-title-input').focus();
  }

  function saveTask() {
    const title    = document.getElementById('task-title-input').value.trim();
    const category = document.getElementById('task-cat-input').value;
    const priority = document.getElementById('task-priority-input').value;
    const dueTime  = document.getElementById('task-time-input').value;
    const stRaw    = document.getElementById('task-subtasks-input').value;

    if (!title) { App.toast('⚠️ Please enter a task title', 'red'); return; }

    const subtasks = stRaw.split('\n').map(s => s.trim()).filter(Boolean).map(s => ({ id: uid(), title: s, done: false }));

    const task = {
      id: uid(),
      title,
      category,
      priority,
      dueTime: dueTime || null,
      done: false,
      xp: Gamification.xpForTask(priority),
      coins: Gamification.coinsForTask(priority),
      subtasks,
      createdAt: Date.now(),
    };

    const s = Store.get();
    s.tasks.unshift(task);
    Store.save();

    document.getElementById('task-modal-overlay').classList.add('hidden');
    App.toast('✅ Task added!', 'purple');
    renderTaskList();
  }

  return { render, renderTaskList, toggleTask, quickToggle, expandTask, toggleSubtask, deleteTask, setCategory, search, openAddModal, saveTask };
})();
