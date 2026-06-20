import React, { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Search, Plus, Trash2, Calendar, CheckSquare, Layers, AlertCircle, ChevronDown, ChevronUp, Clock } from 'lucide-react';

const TodoList = () => {
  const { state, addTask, deleteTask, completeTask, undoTaskCompletion, toggleSubtask } = useStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTasks, setExpandedTasks] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('study');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDueTime, setNewDueTime] = useState('');
  const [newSubtasks, setNewSubtasks] = useState('');

  const catColors = { study: '#22d3ee', work: '#a855f7', personal: '#ec4899', health: '#10b981' };
  const catIcons  = { study: '📚', work: '💼', personal: '🌟', health: '💪' };

  const pendingTasks = state.tasks.filter(t => !t.done);
  const completedTasks = state.tasks.filter(t => t.done);

  // Filters application
  const filterAndSearch = (list) => {
    let res = list;
    if (activeCategory !== 'all') {
      res = res.filter(t => t.category === activeCategory);
    }
    if (searchQuery.trim()) {
      res = res.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return res;
  };

  const filteredPending = filterAndSearch(pendingTasks);
  const filteredCompleted = filterAndSearch(completedTasks);

  const handleCreateTask = () => {
    if (!newTitle.trim()) return;
    addTask(newTitle, newCategory, newPriority, newDueTime, newSubtasks);
    setShowAddModal(false);
    
    // Reset fields
    setNewTitle('');
    setNewCategory('study');
    setNewPriority('medium');
    setNewDueTime('');
    setNewSubtasks('');
  };

  const toggleExpand = (id) => {
    setExpandedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const renderTaskRow = (t) => {
    const col = catColors[t.category] || '#8b5cf6';
    const isExpanded = !!expandedTasks[t.id];
    const subtasksDone = t.subtasks ? t.subtasks.filter(s => s.done).length : 0;
    const totalSubtasks = t.subtasks ? t.subtasks.length : 0;

    return (
      <div
        key={t.id}
        className="glass-panel"
        style={{
          marginBottom: '10px',
          borderLeft: `4px solid ${col}`,
          background: t.done ? 'rgba(255, 255, 255, 0.01)' : 'var(--bg-elevated)',
          padding: '16px 20px',
          opacity: t.done ? 0.65 : 1,
          transition: 'all 0.2s',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {/* Custom Checkbox */}
          <button
            onClick={() => t.done ? undoTaskCompletion(t.id) : completeTask(t.id)}
            style={{
              background: t.done ? 'var(--emerald)' : 'transparent',
              border: t.done ? 'none' : '2px solid var(--text-muted)',
              borderRadius: '6px',
              width: '20px',
              height: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '0.8rem',
              fontWeight: 800
            }}
          >
            {t.done && '✓'}
          </button>

          {/* Details */}
          <div style={{ flex: 1, minWidth: 0 }} onClick={() => toggleExpand(t.id)} style={{ cursor: 'pointer', flex: 1 }}>
            <div style={{ fontSize: '0.96rem', fontWeight: 600, textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--text-muted)' : 'var(--text-primary)' }}>
              {t.title}
            </div>
            
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginTop: '6px', fontSize: '0.74rem' }}>
              <span style={{ color: col, fontWeight: 700 }}>
                {catIcons[t.category]} {t.category.toUpperCase()}
              </span>
              <span className={`badge ${t.priority === 'high' ? 'badge-red' : t.priority === 'medium' ? 'badge-gold' : 'badge-green'}`}>
                {t.priority}
              </span>
              {t.dueTime && (
                <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <Clock size={10} /> {t.dueTime}
                </span>
              )}
              {totalSubtasks > 0 && (
                <span style={{ color: 'var(--purple-300)', fontWeight: 600 }}>
                  📂 {subtasksDone}/{totalSubtasks} Subtasks
                </span>
              )}
              <span style={{ color: 'var(--gold-light)', fontWeight: 600 }}>
                🪙 +{{ high: 25, medium: 12, low: 5 }[t.priority] || 5} · ⚡ +{{ high: 50, medium: 25, low: 10 }[t.priority] || 10}xp
              </span>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {totalSubtasks > 0 && (
              <button className="btn btn-ghost" style={{ padding: '6px' }} onClick={() => toggleExpand(t.id)}>
                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            )}
            <button className="btn btn-ghost" style={{ padding: '6px', color: 'var(--red-400)' }} onClick={() => deleteTask(t.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Expanded subtask list */}
        {isExpanded && totalSubtasks > 0 && (
          <div style={{ padding: '10px 0 5px 35px', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.03)', marginTop: '8px' }}>
            {t.subtasks.map(st => (
              <div
                key={st.id}
                onClick={() => toggleSubtask(t.id, st.id)}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.8rem', opacity: st.done ? 0.6 : 1 }}
              >
                <div
                  style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '4px',
                    border: st.done ? 'none' : '1.5px solid var(--text-muted)',
                    background: st.done ? 'var(--purple-500)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: '0.6rem'
                  }}
                >
                  {st.done && '✓'}
                </div>
                <span style={{ textDecoration: st.done ? 'line-through' : 'none' }}>{st.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="anim-fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2>Quests Checklist</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Complete tasks, score experience points &amp; acquire loot</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span style={{ color: 'var(--purple-300)', fontWeight: 700 }}>{pendingTasks.length}</span> pending &nbsp;·&nbsp; 
            <span style={{ color: 'var(--emerald)', fontWeight: 700 }}> {completedTasks.length}</span> done
          </div>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={14} /> Add Quest
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Filter quests by keyword..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '45px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          {['all', 'study', 'work', 'personal', 'health'].map(c => (
            <button
              key={c}
              onClick={() => setActiveCategory(c)}
              className="btn"
              style={{
                background: activeCategory === c ? 'var(--grad-purple)' : 'var(--bg-elevated)',
                color: activeCategory === c ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.78rem',
                padding: '6px 12px'
              }}
            >
              {c === 'all' ? '🗂️ All' : catIcons[c] + ' ' + c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Task List container */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {filteredPending.length === 0 && filteredCompleted.length === 0 ? (
          <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '16px' }}>🌱</span>
            <h3>No Active Quests</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '8px 0 20px' }}>
              Add items to your to-do checklist to continue gaining coins and upgrading your avatar!
            </p>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add First Task</button>
          </div>
        ) : (
          <>
            {filteredPending.length > 0 && (
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px' }}>
                  Active Tasks ({filteredPending.length})
                </div>
                {filteredPending.map(renderTaskRow)}
              </div>
            )}

            {filteredCompleted.length > 0 && (
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px', marginTop: '20px' }}>
                  Completed Tasks ({filteredCompleted.length})
                </div>
                {filteredCompleted.map(renderTaskRow)}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Task Modal overlay */}
      {showAddModal && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 1100 }}>
          <div className="modal" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3>Create New Quest</h3>
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label className="form-label">Quest Title</label>
              <input
                type="text"
                placeholder="What objective do you want to accomplish?"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select value={newCategory} onChange={e => setNewCategory(e.target.value)}>
                  <option value="study">📚 Study</option>
                  <option value="work">💼 Work</option>
                  <option value="personal">🌟 Personal</option>
                  <option value="health">💪 Health</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select value={newPriority} onChange={e => setNewPriority(e.target.value)}>
                  <option value="high">🔴 High (+50 XP / 25 coins)</option>
                  <option value="medium">🟡 Medium (+25 XP / 12 coins)</option>
                  <option value="low">🟢 Low (+10 XP / 5 coins)</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label className="form-label">Due Time (Optional)</label>
              <input
                type="time"
                value={newDueTime}
                onChange={e => setNewDueTime(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">Sub-Objectives (Optional, one per line)</label>
              <textarea
                rows="3"
                placeholder="Step 1: Research info&#10;Step 2: Draft outline&#10;Step 3: Review final write-up"
                value={newSubtasks}
                onChange={e => setNewSubtasks(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleCreateTask} disabled={!newTitle.trim()}>
                Add Quest ✨
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default TodoList;
