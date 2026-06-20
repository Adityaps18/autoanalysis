import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/StoreContext';
import { MessageSquare, Users, Award, CheckCircle2, Circle, Plus, Link, Send, Smile } from 'lucide-react';

const Servers = () => {
  const { state, addServer, joinServer, sendServerMessage, addReaction, toggleSharedTask, addSharedTask, addToast } = useStore();
  
  const [activeServerId, setActiveServerId] = useState(state.servers[0]?.id || null);
  const [activeSection, setActiveSection] = useState('chat'); // 'chat' | 'todos' | 'leaderboard'
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  
  // Forms state
  const [newSvName, setNewSvName] = useState('');
  const [newSvDesc, setNewSvDesc] = useState('');
  const [newSvIcon, setNewSvIcon] = useState('📚');
  const [newSvColor, setNewSvColor] = useState('#22d3ee');
  const [joinSvName, setJoinSvName] = useState('');

  const chatEndRef = useRef(null);

  const server = state.servers.find(s => s.id === activeServerId) || state.servers[0] || null;

  // Auto-scroll chat message thread
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [server?.messages?.length, activeSection]);

  const handleSendMessage = () => {
    if (!chatInput.trim() || !activeServerId) return;
    sendServerMessage(activeServerId, chatInput.trim());
    setChatInput('');
    setIsTyping(false);

    // Simulate reply from PRIYA after 2 seconds
    setTimeout(() => {
      // Show typing indicator
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const replies = [
          "Awesome work! Let's hit the target today. 🚀",
          "Wow, that's impressive. What was your score?",
          "Grinding hard! I just finished my Pomodoro session too.",
          "Awesome! I'm going to start my workout task now.",
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        
        // Push message as Priya (m2)
        state.servers.forEach(s => {
          if (s.id === activeServerId) {
            s.messages.push({
              id: Math.random().toString(36).slice(2),
              authorId: 'm2',
              content: randomReply,
              ts: Date.now(),
              reactions: []
            });
          }
        });
        addToast('New community message in channel', 'purple');
      }, 1500);
    }, 2000);
  };

  const handleAddReaction = (msgId, emoji) => {
    if (!activeServerId) return;
    addReaction(activeServerId, msgId, emoji);
  };

  const handleCreateServer = () => {
    if (!newSvName.trim()) {
      addToast('⚠️ Enter a server name', 'red');
      return;
    }
    const createdId = addServer(newSvName, newSvDesc, newSvIcon, newSvColor);
    setActiveServerId(createdId);
    setShowCreateModal(false);
    setNewSvName('');
    setNewSvDesc('');
    setNewSvIcon('📚');
  };

  const handleJoinServer = () => {
    if (!joinSvName.trim()) return;
    joinServer(joinSvName);
    setShowJoinModal(false);
    setJoinSvName('');
  };

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`https://ruto.app/invite/${activeServerId}`).catch(() => {});
    addToast('🔗 Invite link copied to clipboard!', 'cyan');
  };

  const handleCreateSharedTask = () => {
    const title = prompt('Enter shared task title:');
    if (!title || !title.trim()) return;
    addSharedTask(activeServerId, title.trim());
  };

  const quickEmoji = ['👍', '🔥', '💪', '🎉', '❤️', '😂', '⚡', '🎯'];

  if (!server) {
    return (
      <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', maxWidth: '600px', margin: '40px auto' }}>
        <span style={{ fontSize: '4rem', display: 'block', marginBottom: '16px' }}>🌐</span>
        <h3>No Connected Communities</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '8px 0 20px' }}>
          Create or join accountability study servers to challenge tasks together with your friends!
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>Create Server</button>
          <button className="btn btn-ghost" onClick={() => setShowJoinModal(true)}>Join Server</button>
        </div>
      </div>
    );
  }

  return (
    <div className="anim-fade-in" style={{ display: 'grid', gridTemplateColumns: '200px 1fr 200px', height: 'calc(100vh - 120px)', border: '1px solid var(--glass-border)', borderRadius: '24px', overflow: 'hidden' }}>
      
      {/* 1. Server Selection Column */}
      <div style={{ background: 'var(--bg-surface)', borderRight: '1px solid var(--glass-border)', padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', paddingLeft: '8px', marginBottom: '10px' }}>
            Accountability
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {state.servers.map(sv => (
              <button
                key={sv.id}
                onClick={() => {
                  setActiveServerId(sv.id);
                  setActiveSection('chat');
                }}
                className="btn"
                style={{
                  justifyContent: 'flex-start',
                  background: sv.id === activeServerId ? 'rgba(168, 85, 247, 0.12)' : 'transparent',
                  border: sv.id === activeServerId ? '1.5px solid var(--purple-500)' : '1px solid transparent',
                  color: sv.id === activeServerId ? 'var(--text-primary)' : 'var(--text-secondary)',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  fontSize: '0.82rem',
                  gap: '10px'
                }}
              >
                <span style={{ fontSize: '1.2rem', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', background: `${sv.color}22` }}>
                  {sv.icon}
                </span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sv.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowCreateModal(true)} style={{ fontSize: '0.78rem', justifyContent: 'flex-start' }}>
            <Plus size={14} /> Create Guild
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowJoinModal(true)} style={{ fontSize: '0.78rem', justifyContent: 'flex-start' }}>
            <Link size={14} /> Join Guild
          </button>
        </div>
      </div>

      {/* 2. Chat Feed / Tasks Column */}
      <div style={{ background: 'var(--bg-base)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* Server Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid var(--glass-border)', background: 'var(--bg-surface)' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{server.icon}</span> {server.name}
            </h3>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{server.description}</span>
          </div>

          <button className="btn btn-ghost btn-sm" onClick={handleCopyInvite} style={{ fontSize: '0.78rem', gap: '4px' }}>
            <Link size={12} /> Invite Link
          </button>
        </div>

        {/* Subsection Switcher Tabs */}
        <div style={{ display: 'flex', padding: '0 24px', borderBottom: '1px solid var(--glass-border)', background: 'var(--bg-surface)' }}>
          {[
            { id: 'chat', label: '💬 Conversation Feed', icon: <MessageSquare size={14} /> },
            { id: 'todos', label: '✅ Guild Quests', icon: <CheckCircle2 size={14} /> },
            { id: 'leaderboard', label: '🏆 Leaderboards', icon: <Award size={14} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className="btn"
              style={{
                borderRadius: '0',
                borderBottom: activeSection === tab.id ? '2.5px solid var(--purple-500)' : '2.5px solid transparent',
                color: activeSection === tab.id ? 'var(--purple-300)' : 'var(--text-muted)',
                background: 'transparent',
                fontSize: '0.82rem',
                padding: '12px 16px',
                gap: '6px'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Section Main Content Panel */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          
          {/* Subsection A: Chat Messages Feed */}
          {activeSection === 'chat' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              
              <div style={{ flex: 1, overflowY: 'auto', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {server.messages.map(msg => {
                  const author = server.members.find(m => m.id === msg.authorId) || { name: 'Challenger', avatar: '👤', level: 1 };
                  const isMe = msg.authorId === 'm1';
                  
                  return (
                    <div
                      key={msg.id}
                      style={{
                        display: 'flex',
                        gap: '12px',
                        padding: '10px 14px',
                        background: isMe ? 'rgba(168, 85, 247, 0.04)' : 'rgba(255,255,255,0.01)',
                        border: isMe ? '1px solid rgba(168,85,247,0.15)' : '1px solid var(--glass-border)',
                        borderRadius: '16px',
                        maxWidth: '85%',
                        alignSelf: isMe ? 'flex-end' : 'flex-start'
                      }}
                    >
                      <span style={{ fontSize: '1.4rem', width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {author.avatar}
                      </span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: isMe ? 'var(--purple-300)' : 'var(--text-primary)' }}>{author.name}</span>
                          <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Lv.{author.level}</span>
                        </div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', wordBreak: 'break-word', lineHeight: 1.5 }}>
                          {msg.content}
                        </div>

                        {/* Reactions render */}
                        {msg.reactions && msg.reactions.length > 0 && (
                          <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                            {msg.reactions.map(r => (
                              <button
                                key={r.emoji}
                                onClick={() => handleAddReaction(msg.id, r.emoji)}
                                className="badge badge-purple"
                                style={{ padding: '2px 6px', fontSize: '0.65rem', border: '1px solid rgba(168,85,247,0.2)', cursor: 'pointer' }}
                              >
                                {r.emoji} {r.count}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Typing indicators */}
                {isTyping && (
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', alignSelf: 'flex-start', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', padding: '10px 14px', borderRadius: '16px' }}>
                    <span style={{ fontSize: '1.2rem' }}>👩</span>
                    <div style={{ display: 'flex', gap: '3px' }}>
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Priya is typing...</span>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Chat Send Drawer controls */}
              <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '15px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder={`Message channel #general...`}
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                    style={{ flex: 1 }}
                  />
                  <button className="btn btn-primary" onClick={handleSendMessage} disabled={!chatInput.trim()}>
                    <Send size={14} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  {quickEmoji.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => handleSendMessage()} // Demo instant emoji send
                      style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', transition: 'transform 0.1s' }}
                      onMouseOver={e => e.currentTarget.style.transform = 'scale(1.25)'}
                      onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Subsection B: Shared Tasks list */}
          {activeSection === 'todos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Collaborative Checklist</h3>
                <button className="btn btn-primary btn-sm" onClick={handleCreateSharedTask}>
                  <Plus size={12} /> Add Shared Quest
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {server.sharedTasks.map((t, idx) => (
                  <div
                    key={t.id}
                    className="glass-panel"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 18px',
                      background: 'var(--bg-elevated)',
                      opacity: t.done ? 0.6 : 1
                    }}
                  >
                    <button
                      onClick={() => toggleSharedTask(activeServerId, idx)}
                      style={{ background: 'none', border: 'none', color: t.done ? 'var(--emerald)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
                    >
                      {t.done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                    </button>
                    <span style={{ fontSize: '0.88rem', flex: 1, textDecoration: t.done ? 'line-through' : 'none' }}>
                      {t.title}
                    </span>
                    {t.assignee && (
                      <span className="badge badge-purple" style={{ fontSize: '0.62rem' }}>
                        👤 {server.members.find(m => m.id === t.assignee)?.name || 'Challenger'}
                      </span>
                    )}
                  </div>
                ))}
                {server.sharedTasks.length === 0 && (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    No shared tasks created yet. Co-work with members to finish tasks!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Subsection C: Leaderboard */}
          {activeSection === 'leaderboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h3>Weekly Accountability Standings</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[...server.members]
                  .sort((a, b) => b.tasksThisWeek - a.tasksThisWeek)
                  .map((member, idx) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    return (
                      <div
                        key={member.id}
                        className="glass-panel"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '15px',
                          padding: '12px 18px',
                          background: idx === 0 ? 'rgba(245, 158, 11, 0.05)' : 'var(--bg-elevated)',
                          border: idx === 0 ? '1px solid rgba(245,158,11,0.25)' : '1px solid var(--glass-border)'
                        }}
                      >
                        <span style={{ fontSize: '1.2rem', width: '24px', textAlign: 'center' }}>
                          {medals[idx] || `${idx + 1}`}
                        </span>

                        <span style={{ fontSize: '1.3rem', width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {member.avatar}
                        </span>

                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                            {member.name} {member.id === 'm1' && '(You)'}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            Level {member.level} · 🔥 {member.streak} streak
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--purple-300)' }}>{member.tasksThisWeek}</span>
                          <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Tasks done</div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* 3. Server Active Members list */}
      <div style={{ background: 'var(--bg-surface)', borderLeft: '1px solid var(--glass-border)', padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', paddingLeft: '8px', marginBottom: '10px' }}>
            Active Members ({server.members.length})
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {server.members.map(m => (
              <div key={m.id} style={{ display: 'flex', gap: '10px', alignItems: 'center', paddingLeft: '8px' }}>
                <div style={{ position: 'relative' }}>
                  <span style={{ fontSize: '1.2rem', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {m.avatar}
                  </span>
                  <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--emerald)', border: '1.5px solid var(--bg-surface)' }} />
                </div>

                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {m.name}
                  </div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                    Lv.{m.level} · 🔥 {m.streak}d
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Server Modal */}
      {showCreateModal && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 1100 }}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Create Guild Server</h3>
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Guild Name</label>
              <input
                type="text"
                placeholder="e.g. CS Sophomore Study"
                value={newSvName}
                onChange={e => setNewSvName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Guild Motto</label>
              <input
                type="text"
                placeholder="e.g. Focus, Grind and Excel together"
                value={newSvDesc}
                onChange={e => setNewSvDesc(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
              <div className="form-group">
                <label className="form-label">Avatar Emoji</label>
                <input
                  type="text"
                  maxLength="2"
                  value={newSvIcon}
                  onChange={e => setNewSvIcon(e.target.value)}
                  style={{ textAlign: 'center', fontSize: '1.2rem' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Accent Color</label>
                <select value={newSvColor} onChange={e => setNewSvColor(e.target.value)}>
                  <option value="#22d3ee">Cyan 💎</option>
                  <option value="#a855f7">Purple 🔮</option>
                  <option value="#10b981">Green 🌲</option>
                  <option value="#ec4899">Pink 🌸</option>
                  <option value="#f97316">Orange 🍊</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleCreateServer}>Launch Guild</button>
            </div>
          </div>
        </div>
      )}

      {/* Join Server Modal */}
      {showJoinModal && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 1100 }}>
          <div className="modal" style={{ maxWidth: '380px' }}>
            <div className="modal-header">
              <h3>Join Active Guild</h3>
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">Enter Guild Invite Name</label>
              <input
                type="text"
                placeholder="e.g. Gym Bros"
                value={joinSvName}
                onChange={e => setJoinSvName(e.target.value)}
                autoFocus
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowJoinModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleJoinServer} disabled={!joinSvName.trim()}>
                Join Guild ⚡
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Servers;
