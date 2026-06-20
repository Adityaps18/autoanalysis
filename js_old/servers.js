/**
 * servers.js — Discord-style community servers with chat, shared todos, leaderboard
 */

const Servers = (() => {
  let activeServerId = null;
  let activeSection  = 'chat'; // 'chat' | 'todos' | 'leaderboard'

  function render() {
    const el = document.getElementById('view-servers');
    const s  = Store.get();

    if (s.servers.length === 0) {
      el.innerHTML = renderEmpty();
      return;
    }

    if (!activeServerId) activeServerId = s.servers[0].id;
    const server = s.servers.find(sv => sv.id === activeServerId);

    el.innerHTML = `
      <div class="servers-layout">
        <!-- Server List -->
        <div class="server-list-col">
          <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:var(--space-3);">Servers</div>
          ${s.servers.map(sv => `
            <div class="server-list-item ${sv.id === activeServerId ? 'active' : ''}" onclick="Servers.selectServer('${sv.id}')">
              <div class="server-icon" style="background:${sv.color}22;border:1.5px solid ${sv.color}44;">${sv.icon}</div>
              <div class="server-name">${sv.name}</div>
            </div>
          `).join('')}

          <div style="height:1px;background:var(--glass-border);margin:var(--space-4) 0;"></div>

          <button class="btn btn-ghost btn-sm w-full" onclick="Servers.openCreateModal()" style="justify-content:flex-start;gap:var(--space-2);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Server
          </button>
          <button class="btn btn-ghost btn-sm w-full" onclick="Servers.openJoinModal()" style="justify-content:flex-start;gap:var(--space-2);margin-top:var(--space-2);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v18h-6"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
            Join Server
          </button>
        </div>

        <!-- Server Content -->
        <div class="server-main-col">
          <!-- Server Header -->
          <div class="server-header">
            <div style="display:flex;align-items:center;gap:var(--space-3);">
              <div style="font-size:1.5rem;">${server.icon}</div>
              <div>
                <div style="font-size:1rem;font-weight:700;">${server.name}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">${server.description}</div>
              </div>
            </div>
            <div style="display:flex;gap:var(--space-2);">
              <div style="font-size:0.78rem;color:var(--text-muted);display:flex;align-items:center;gap:5px;">
                <div style="width:8px;height:8px;border-radius:50%;background:var(--emerald);"></div>
                ${server.members.length} members
              </div>
              <button class="btn btn-ghost btn-sm" onclick="Servers.copyInvite()">🔗 Invite</button>
            </div>
          </div>

          <!-- Section Tabs -->
          <div style="display:flex;gap:var(--space-1);padding:0 var(--space-4);border-bottom:1px solid var(--glass-border);">
            ${[['chat','💬 Chat'],['todos','✅ Shared Tasks'],['leaderboard','🏆 Leaderboard']].map(([id,label]) => `
              <button onclick="Servers.setSection('${id}')" style="padding:var(--space-3) var(--space-4);font-size:0.82rem;font-weight:600;color:${activeSection===id ? 'var(--purple-400)' : 'var(--text-muted)'};border-bottom:2px solid ${activeSection===id ? 'var(--purple-500)' : 'transparent'};border-radius:0;background:none;cursor:pointer;transition:all 0.2s;">${label}</button>
            `).join('')}
          </div>

          <!-- Section Content -->
          <div class="server-content" id="server-content">
            ${renderSection(server, s)}
          </div>
        </div>

        <!-- Members Sidebar -->
        <div class="server-members-col">
          <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:var(--space-3);">Members (${server.members.length})</div>
          ${server.members.map(m => `
            <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-2) 0;border-bottom:1px solid rgba(255,255,255,0.04);">
              <div style="width:32px;height:32px;border-radius:50%;background:var(--bg-elevated);display:flex;align-items:center;justify-content:center;font-size:1rem;position:relative;">
                ${m.avatar}
                <div style="position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-radius:50%;background:var(--emerald);border:2px solid var(--bg-surface);"></div>
              </div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:0.82rem;font-weight:600;truncate;">${m.name}</div>
                <div style="font-size:0.68rem;color:var(--text-muted);">Lv.${m.level} • 🔥 ${m.streak}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderSection(server, s) {
    if (activeSection === 'chat') return renderChat(server);
    if (activeSection === 'todos') return renderSharedTodos(server);
    if (activeSection === 'leaderboard') return renderLeaderboard(server);
    return '';
  }

  function renderChat(server) {
    return `
      <div style="display:flex;flex-direction:column;height:100%;">
        <!-- Messages -->
        <div id="chat-messages" style="flex:1;overflow-y:auto;padding:var(--space-4) 0;">
          ${server.messages.map(msg => {
            const member = server.members.find(m => m.id === msg.authorId) || { name: 'Unknown', avatar: '👤' };
            const time = new Date(msg.ts);
            const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const isMe = msg.authorId === 'm1';
            return `
              <div class="chat-msg" style="${isMe ? 'background:rgba(124,58,237,0.05);border-radius:var(--radius-lg);' : ''}">
                <div class="chat-avatar" style="${isMe ? 'border:1.5px solid rgba(124,58,237,0.4);' : ''}">${member.avatar}</div>
                <div class="chat-content">
                  <div class="chat-header">
                    <span class="chat-name" style="${isMe ? 'color:var(--purple-300);' : ''}">${member.name}${isMe ? ' (You)' : ''}</span>
                    <span class="chat-time">${timeStr}</span>
                  </div>
                  <div class="chat-text">${msg.content}</div>
                  ${msg.reactions.length ? `
                    <div class="chat-reactions">
                      ${msg.reactions.map(r => `<div class="reaction" onclick="Servers.addReaction('${r.emoji}')">${r.emoji} ${r.count}</div>`).join('')}
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
          <!-- Typing indicator (shown after last message) -->
          <div id="typing-indicator" style="display:none;padding:var(--space-2) var(--space-4);">
            <div style="display:flex;align-items:center;gap:var(--space-3);">
              <div class="chat-avatar" style="font-size:0.9rem;">👩</div>
              <div style="background:var(--bg-elevated);border-radius:var(--radius-full);padding:var(--space-2) var(--space-4);display:flex;gap:5px;align-items:center;">
                <div class="typing-dot" style="width:6px;height:6px;border-radius:50%;background:var(--text-muted);"></div>
                <div class="typing-dot" style="width:6px;height:6px;border-radius:50%;background:var(--text-muted);"></div>
                <div class="typing-dot" style="width:6px;height:6px;border-radius:50%;background:var(--text-muted);"></div>
              </div>
              <span style="font-size:0.72rem;color:var(--text-muted);">Priya is typing...</span>
            </div>
          </div>
        </div>
        <!-- Chat input -->
        <div style="padding:var(--space-4);border-top:1px solid var(--glass-border);">
          <div style="display:flex;gap:var(--space-3);align-items:center;">
            <input type="text" id="chat-input" placeholder="Message #general..." style="flex:1;" onkeydown="if(event.key==='Enter')Servers.sendMessage()" oninput="Servers.onTyping()">
            <button class="btn btn-primary btn-sm" onclick="Servers.sendMessage()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
          <div style="display:flex;gap:var(--space-2);margin-top:var(--space-2);">
            ${['👍','🔥','💪','🎉','❤️','😂','⚡','🎯'].map(e => `<button onclick="Servers.addReaction('${e}')" style="background:none;border:none;font-size:1.1rem;cursor:pointer;opacity:0.7;transition:all 0.2s;padding:2px 4px;border-radius:4px;" onmouseover="this.style.opacity=1;this.style.transform='scale(1.3)'" onmouseout="this.style.opacity=0.7;this.style.transform='scale(1)'">${e}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
  }


  function renderSharedTodos(server) {
    return `
      <div style="padding:var(--space-5);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-4);">
          <h3>Shared Tasks</h3>
          <button class="btn btn-primary btn-sm" onclick="Servers.addSharedTask()">+ Add Task</button>
        </div>
        ${server.sharedTasks.map((t,i) => `
          <div class="task-item" style="margin-bottom:var(--space-2);">
            <div class="task-check ${t.done ? 'checked' : ''}" onclick="Servers.toggleSharedTask(${i})">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div class="task-body">
              <div class="task-title ${t.done ? 'text-muted' : ''}" style="${t.done ? 'text-decoration:line-through;' : ''}">${t.title}</div>
              ${t.assignee ? `<div class="text-xs text-muted">Assigned: ${server.members.find(m=>m.id===t.assignee)?.name || 'Unknown'}</div>` : '<div class="text-xs text-muted">Open — anyone can pick up</div>'}
            </div>
          </div>
        `).join('')}
        ${server.sharedTasks.length === 0 ? '<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No shared tasks yet</div></div>' : ''}
      </div>
    `;
  }

  function renderLeaderboard(server) {
    const sorted = [...server.members].sort((a, b) => b.tasksThisWeek - a.tasksThisWeek);
    return `
      <div style="padding:var(--space-5);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-5);">
          <h3>Weekly Leaderboard</h3>
          <div class="badge badge-purple">This Week</div>
        </div>
        ${sorted.map((m, i) => `
          <div class="leaderboard-row" style="margin-bottom:var(--space-2);background:${i===0?'rgba(245,158,11,0.06)':''};">
            <div class="lb-rank ${i===0?'top1':i===1?'top2':i===2?'top3':''}">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</div>
            <div style="width:36px;height:36px;border-radius:50%;background:var(--bg-elevated);display:flex;align-items:center;justify-content:center;font-size:1.1rem;">${m.avatar}</div>
            <div class="lb-name">
              <div style="font-weight:600;">${m.name} ${m.id==='m1'?'<span style="font-size:0.7rem;color:var(--purple-400);">(You)</span>':''}</div>
              <div style="font-size:0.72rem;color:var(--text-muted);">Lv.${m.level} • 🔥 ${m.streak} streak</div>
            </div>
            <div style="text-align:right;">
              <div class="lb-score">${m.tasksThisWeek} tasks</div>
              <div style="font-size:0.68rem;color:var(--text-muted);">this week</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderEmpty() {
    return `
      <div class="empty-state" style="height:60vh;">
        <div class="empty-icon">🌐</div>
        <h3>No Servers Yet</h3>
        <p class="empty-desc">Create a server to collaborate with friends on shared goals</p>
        <div style="display:flex;gap:var(--space-3);margin-top:var(--space-4);">
          <button class="btn btn-primary" onclick="Servers.openCreateModal()">Create Server</button>
          <button class="btn btn-ghost" onclick="Servers.openJoinModal()">Join Server</button>
        </div>
      </div>
    `;
  }

  function selectServer(id) {
    activeServerId = id;
    activeSection  = 'chat';
    render();
  }

  function setSection(section) {
    activeSection = section;
    const s      = Store.get();
    const server = s.servers.find(sv => sv.id === activeServerId);
    const content = document.getElementById('server-content');
    if (content && server) {
      content.innerHTML = renderSection(server, s);
      // Re-scroll chat to bottom
      const msgs = document.getElementById('chat-messages');
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    }
    // Update tab styles
    render();
  }

  function sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input || !input.value.trim()) return;

    const s = Store.get();
    const server = s.servers.find(sv => sv.id === activeServerId);
    if (!server) return;

    server.messages.push({
      id: uid(),
      authorId: 'm1',
      content: input.value.trim(),
      ts: Date.now(),
      reactions: [],
    });
    Store.save();
    input.value = '';
    // Re-render chat section
    const content = document.getElementById('server-content');
    if (content) content.innerHTML = renderChat(server);
    // Scroll to bottom
    setTimeout(() => {
      const msgs = document.getElementById('chat-messages');
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    }, 50);
  }

  function addReaction(emoji) {
    const s = Store.get();
    const server = s.servers.find(sv => sv.id === activeServerId);
    if (!server || !server.messages.length) return;
    const last = server.messages[server.messages.length - 1];
    const existing = last.reactions.find(r => r.emoji === emoji);
    if (existing) { existing.count++; } else { last.reactions.push({ emoji, count: 1 }); }
    Store.save();
    const content = document.getElementById('server-content');
    if (content) content.innerHTML = renderChat(server);
    // Scroll to bottom
    setTimeout(() => {
      const msgs = document.getElementById('chat-messages');
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    }, 50);
  }

  let _typingTimeout = null;
  function onTyping() {
    const indicator = document.getElementById('typing-indicator');
    if (!indicator) return;
    indicator.style.display = 'block';
    clearTimeout(_typingTimeout);
    _typingTimeout = setTimeout(() => {
      indicator.style.display = 'none';
    }, 2500);
  }



  function toggleSharedTask(idx) {
    const s = Store.get();
    const server = s.servers.find(sv => sv.id === activeServerId);
    if (!server || !server.sharedTasks[idx]) return;
    server.sharedTasks[idx].done = !server.sharedTasks[idx].done;
    if (server.sharedTasks[idx].done) {
      App.toast('✅ Shared task completed!', 'green');
    }
    Store.save();
    const content = document.getElementById('server-content');
    if (content) content.innerHTML = renderSharedTodos(server);
  }

  function addSharedTask() {
    const title = prompt('Enter shared task title:');
    if (!title) return;
    const s = Store.get();
    const server = s.servers.find(sv => sv.id === activeServerId);
    if (!server) return;
    server.sharedTasks.push({ id: uid(), title, done: false, assignee: null });
    Store.save();
    const content = document.getElementById('server-content');
    if (content) content.innerHTML = renderSharedTodos(server);
  }

  function openCreateModal() {
    const existing = document.getElementById('create-server-overlay');
    if (existing) existing.remove();

    const div = document.createElement('div');
    div.className = 'modal-overlay';
    div.id = 'create-server-overlay';
    div.innerHTML = `
      <div class="modal" style="max-width:420px;">
        <div class="modal-header">
          <h3>Create Server</h3>
          <button class="modal-close btn btn-ghost btn-icon" onclick="document.getElementById('create-server-overlay').remove()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="form-group">
          <label class="form-label">Server Name</label>
          <input type="text" id="sv-name" placeholder="e.g. Study Group 2026">
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <input type="text" id="sv-desc" placeholder="What's this server about?">
        </div>
        <div class="form-group">
          <label class="form-label">Icon (emoji)</label>
          <input type="text" id="sv-icon" placeholder="📚" maxlength="2" style="font-size:1.5rem;text-align:center;">
        </div>
        <div class="form-group">
          <label class="form-label">Color</label>
          <div class="color-options">
            ${['#22D3EE','#A855F7','#EC4899','#10B981','#F59E0B','#EF4444'].map(c => `
              <div class="color-opt" style="background:${c};" onclick="this.parentNode.querySelectorAll('.color-opt').forEach(x=>x.classList.remove('selected'));this.classList.add('selected');this.dataset.color='${c}';" data-color="${c}"></div>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;gap:var(--space-3);">
          <button class="btn btn-ghost" style="flex:1;" onclick="document.getElementById('create-server-overlay').remove()">Cancel</button>
          <button class="btn btn-primary" style="flex:2;" onclick="Servers.createServer()">Create Server 🚀</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    div.addEventListener('click', e => { if (e.target === div) div.remove(); });
  }

  function createServer() {
    const name = document.getElementById('sv-name').value.trim();
    const desc = document.getElementById('sv-desc').value.trim();
    const icon = document.getElementById('sv-icon').value.trim() || '🌟';
    const colorEl = document.querySelector('.color-opt.selected');
    const color = colorEl ? colorEl.style.background : '#7C3AED';

    if (!name) { App.toast('⚠️ Enter a server name', 'red'); return; }

    const s = Store.get();
    const newServer = {
      id: uid(),
      name, description: desc || 'A new Ruto server', icon, color,
      members: [{ id: 'm1', name: s.user.name, avatar: '🧑', level: s.user.level, streak: s.user.streak, tasksThisWeek: 0 }],
      messages: [{ id: uid(), authorId: 'm1', content: `Welcome to ${name}! 🎉`, ts: Date.now(), reactions: [] }],
      sharedTasks: [],
      channels: ['general'],
      activeChannel: 'general',
    };

    s.servers.push(newServer);
    Store.save();
    activeServerId = newServer.id;
    document.getElementById('create-server-overlay').remove();
    App.toast(`🚀 Server "${name}" created!`, 'purple');
    render();
  }

  function openJoinModal() {
    App.toast('🔗 Share an invite link with friends to join their server!', 'cyan');
  }

  function copyInvite() {
    navigator.clipboard.writeText(`https://ruto.app/invite/${activeServerId}`).catch(() => {});
    App.toast('🔗 Invite link copied to clipboard!', 'cyan');
  }

  return { render, selectServer, setSection, sendMessage, addReaction, onTyping, toggleSharedTask, addSharedTask, openCreateModal, createServer, openJoinModal, copyInvite };

})();
