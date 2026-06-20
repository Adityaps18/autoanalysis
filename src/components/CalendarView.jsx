import React, { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';

const CalendarView = () => {
  const { state, addTimetableBlock, deleteTimetableBlock, completeTask, addToast } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'timetable'

  // Modal forms states
  const [showAddBlockModal, setShowAddBlockModal] = useState(false);
  const [newBlock, setNewBlock] = useState({
    title: '',
    category: 'study',
    day: 0,
    startHour: 9,
    duration: 1.5,
    color: '#22d3ee'
  });

  const catColors = { study: '#22d3ee', work: '#a855f7', personal: '#ec4899', health: '#10b981' };
  const catIcons = { study: '📚', work: '💼', personal: '🌟', health: '💪' };
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Month logic
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y, m) => {
    // 0 = Sun, so convert to 0 = Mon
    const day = new Date(y, m, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Check if a task is due on a specific date string (YYYY-MM-DD)
  const getTasksForDate = (dateStr) => {
    return state.tasks.filter(t => {
      if (!t.dueTime) return false;
      // In this demo, tasks have dueTime as HH:MM. We assume they belong to today or are generated on the fly.
      // To integrate with calendar dates, we match tasks created on or due on that specific date.
      const taskDate = new Date(t.createdAt).toISOString().split('T')[0];
      return taskDate === dateStr;
    });
  };

  // Get timetable blocks for a specific day of week index (0=Mon, 6=Sun)
  const getTimetableForDay = (dayIdx) => {
    return state.timetable.filter(b => b.day === dayIdx);
  };

  const handleCreateBlock = () => {
    if (!newBlock.title.trim()) {
      addToast('⚠️ Enter a title for the block', 'red');
      return;
    }
    addTimetableBlock(
      parseInt(newBlock.day),
      parseFloat(newBlock.startHour),
      parseFloat(newBlock.duration),
      newBlock.title,
      newBlock.category,
      catColors[newBlock.category]
    );
    setShowAddBlockModal(false);
    setNewBlock({ title: '', category: 'study', day: 0, startHour: 9, duration: 1.5, color: '#22d3ee' });
  };

  // Renders the Calendar Month grid
  const renderMonthGrid = () => {
    const totalCells = 42; // 6 rows of 7 days
    const cells = [];

    // Prev month padding
    const prevMonthDays = getDaysInMonth(year, month - 1);
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      cells.push({
        dayNum: prevMonthDays - i,
        isPadding: true,
        date: new Date(year, month - 1, prevMonthDays - i)
      });
    }

    // Current month cells
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push({
        dayNum: i,
        isPadding: false,
        date: new Date(year, month, i)
      });
    }

    // Next month padding
    const nextPaddingCount = totalCells - cells.length;
    for (let i = 1; i <= nextPaddingCount; i++) {
      cells.push({
        dayNum: i,
        isPadding: true,
        date: new Date(year, month + 1, i)
      });
    }

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
        {daysOfWeek.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, padding: '4px 0', textTransform: 'uppercase' }}>
            {d}
          </div>
        ))}
        {cells.map((cell, idx) => {
          const dateFmt = cell.date.toISOString().split('T')[0];
          const isSelected = selectedDate.toISOString().split('T')[0] === dateFmt;
          const isToday = new Date().toISOString().split('T')[0] === dateFmt;
          
          // Day properties
          const dayTasks = getTasksForDate(dateFmt);
          const dayIdxOfWeek = (cell.date.getDay() + 6) % 7;
          const dayBlocks = getTimetableForDay(dayIdxOfWeek);

          return (
            <div
              key={idx}
              onClick={() => setSelectedDate(cell.date)}
              className="glass-panel"
              style={{
                height: '85px',
                padding: '8px',
                cursor: 'pointer',
                background: isSelected 
                  ? 'rgba(168, 85, 247, 0.12)' 
                  : cell.isPadding 
                    ? 'rgba(255,255,255,0.01)' 
                    : 'var(--bg-elevated)',
                border: isSelected 
                  ? '2px solid var(--purple-500)' 
                  : isToday 
                    ? '1.5px solid var(--cyan-400)' 
                    : '1px solid var(--glass-border)',
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s',
                opacity: cell.isPadding ? 0.35 : 1,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: isToday ? 800 : 500, color: isToday ? 'var(--cyan-400)' : 'var(--text-primary)' }}>
                  {cell.dayNum}
                </span>
                {isToday && <span style={{ fontSize: '0.55rem', background: 'var(--cyan-400)', color: '#000', padding: '1px 4px', borderRadius: '4px', fontWeight: 800 }}>TODAY</span>}
              </div>

              {/* Dots / Indicators */}
              <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap', marginTop: '4px' }}>
                {dayBlocks.map(b => (
                  <span
                    key={b.id}
                    title={b.title}
                    style={{ width: '6px', height: '6px', borderRadius: '50%', background: b.color, boxShadow: `0 0 4px ${b.color}` }}
                  />
                ))}
                {dayTasks.map(t => (
                  <span
                    key={t.id}
                    title={t.title}
                    style={{ width: '6px', height: '6px', borderRadius: '50%', background: t.done ? '#10b981' : '#f97316', border: '1px solid rgba(255,255,255,0.2)' }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Render weekly timetable planner
  const renderTimetableGrid = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3>Timetable Planner</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Map out your recurring weekly study & work modules</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAddBlockModal(true)}>
            <Plus size={14} /> Schedule Module
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px' }}>
          {daysOfWeek.map((dayName, dayIdx) => {
            const blocks = getTimetableForDay(dayIdx);
            return (
              <div key={dayName} className="glass-panel" style={{ background: 'rgba(255,255,255,0.01)', padding: '12px', minHeight: '350px', borderRadius: '16px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px', marginBottom: '10px', textAlign: 'center' }}>
                  {dayName}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {blocks.sort((a,b) => a.startHour - b.startHour).map(b => (
                    <div
                      key={b.id}
                      style={{
                        padding: '10px',
                        background: `${b.color}14`,
                        border: `1px solid ${b.color}40`,
                        borderRadius: '10px',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        boxShadow: `0 4px 12px rgba(0,0,0,0.1)`
                      }}
                    >
                      <button
                        onClick={() => deleteTimetableBlock(b.id)}
                        style={{ position: 'absolute', top: '6px', right: '6px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', opacity: 0.6 }}
                        onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                        onMouseOut={(e) => e.currentTarget.style.opacity = 0.6}
                      >
                        <Trash2 size={11} />
                      </button>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', paddingRight: '12px' }}>
                        {b.title}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                        <Clock size={10} />
                        {Math.floor(b.startHour).toString().padStart(2,'0')}:{(Math.round((b.startHour - Math.floor(b.startHour)) * 60)).toString().padStart(2,'0')} ({b.duration}h)
                      </div>
                      <span className="badge badge-purple" style={{ fontSize: '0.55rem', background: `${b.color}22`, color: b.color, border: 'none', alignSelf: 'flex-start' }}>
                        {catIcons[b.category]} {b.category}
                      </span>
                    </div>
                  ))}
                  {blocks.length === 0 && (
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0', border: '1px dashed var(--glass-border)', borderRadius: '10px' }}>
                      Free
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const activeDateFmt = selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const activeDateStr = selectedDate.toISOString().split('T')[0];
  const selectedDayIdx = (selectedDate.getDay() + 6) % 7;

  const activeTasks = getTasksForDate(activeDateStr);
  const activeBlocks = getTimetableForDay(selectedDayIdx);

  return (
    <div className="anim-fade-in" style={{ display: 'grid', gridTemplateColumns: viewMode === 'month' ? '1fr 320px' : '1fr', gap: '30px' }}>
      
      {/* Main Panel */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        
        {/* View Mode Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setViewMode('month')}
              className="btn"
              style={{
                background: viewMode === 'month' ? 'var(--grad-purple)' : 'transparent',
                color: viewMode === 'month' ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.85rem',
                padding: '6px 16px'
              }}
            >
              📅 Monthly Calendar
            </button>
            <button
              onClick={() => setViewMode('timetable')}
              className="btn"
              style={{
                background: viewMode === 'timetable' ? 'var(--grad-purple)' : 'transparent',
                color: viewMode === 'timetable' ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.85rem',
                padding: '6px 16px'
              }}
            >
              🧭 Timetable Scheduler
            </button>
          </div>

          {/* Month Switcher (only visible in Month mode) */}
          {viewMode === 'month' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <button onClick={prevMonth} className="btn btn-ghost" style={{ padding: '6px 10px', borderRadius: '50%' }}><ChevronLeft size={16} /></button>
              <h3 style={{ fontSize: '1.2rem', minWidth: '130px', textAlign: 'center' }}>
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <button onClick={nextMonth} className="btn btn-ghost" style={{ padding: '6px 10px', borderRadius: '50%' }}><ChevronRight size={16} /></button>
            </div>
          )}
        </div>

        {viewMode === 'month' ? renderMonthGrid() : renderTimetableGrid()}
      </div>

      {/* Side Details Panel (only visible in Month mode) */}
      {viewMode === 'month' && (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Selected Date</div>
            <h4 style={{ fontSize: '1.05rem', marginTop: '2px', color: 'var(--cyan-400)' }}>{activeDateFmt}</h4>
          </div>

          {/* Timetable Blocks section */}
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Timetable Schedule</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeBlocks.sort((a,b) => a.startHour - b.startHour).map(b => (
                <div key={b.id} style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderLeft: `3px solid ${b.color}`, borderRadius: '0 8px 8px 0', border: '1px solid var(--glass-border)', borderLeftWidth: '3px' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{b.title}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'flex', gap: '4px', alignItems: 'center', marginTop: '3px' }}>
                    <Clock size={10} />
                    {Math.floor(b.startHour).toString().padStart(2,'0')}:{(Math.round((b.startHour - Math.floor(b.startHour)) * 60)).toString().padStart(2,'0')}
                    <span>•</span>
                    <span>{b.category}</span>
                  </div>
                </div>
              ))}
              {activeBlocks.length === 0 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '6px 0' }}>
                  No classes or modules scheduled.
                </div>
              )}
            </div>
          </div>

          {/* Tasks list due on this date */}
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Tasks Due ({activeTasks.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeTasks.map(t => (
                <div
                  key={t.id}
                  style={{
                    padding: '8px 10px',
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    border: '1px solid var(--glass-border)',
                    opacity: t.done ? 0.6 : 1
                  }}
                >
                  <button
                    onClick={() => !t.done && completeTask(t.id)}
                    style={{ background: 'none', border: 'none', color: t.done ? 'var(--emerald)' : 'var(--text-muted)', cursor: t.done ? 'default' : 'pointer', display: 'flex' }}
                    disabled={t.done}
                  >
                    {t.done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 500, textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--text-muted)' : 'var(--text-primary)', truncate: true }}>
                      {t.title}
                    </div>
                    {t.dueTime && <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>⏰ {t.dueTime}</span>}
                  </div>
                </div>
              ))}
              {activeTasks.length === 0 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '6px 0' }}>
                  No tasks due on this date.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scheduler Timetable Create Modal */}
      {showAddBlockModal && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 1100 }}>
          <div className="modal" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>Create Module Block</h3>
            </div>
            
            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label className="form-label" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Module Name</label>
              <input
                type="text"
                value={newBlock.title}
                onChange={e => setNewBlock({ ...newBlock, title: e.target.value })}
                placeholder="e.g. CS-203 Database Lecture"
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Category</label>
                <select
                  value={newBlock.category}
                  onChange={e => setNewBlock({ ...newBlock, category: e.target.value })}
                >
                  <option value="study">📚 Study</option>
                  <option value="work">💼 Work</option>
                  <option value="personal">🌟 Personal</option>
                  <option value="health">💪 Health</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Day of Week</label>
                <select
                  value={newBlock.day}
                  onChange={e => setNewBlock({ ...newBlock, day: e.target.value })}
                >
                  {daysOfWeek.map((d, i) => (
                    <option key={i} value={i}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Start Hour (24h)</label>
                <input
                  type="number"
                  min="0"
                  max="23.5"
                  step="0.5"
                  value={newBlock.startHour}
                  onChange={e => setNewBlock({ ...newBlock, startHour: parseFloat(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Duration (Hours)</label>
                <input
                  type="number"
                  min="0.5"
                  max="12"
                  step="0.5"
                  value={newBlock.duration}
                  onChange={e => setNewBlock({ ...newBlock, duration: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAddBlockModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleCreateBlock}>Schedule Block</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CalendarView;
