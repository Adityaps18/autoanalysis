import React from 'react';
import { useStore } from '../store/StoreContext';
import { Award, CheckSquare, Clock, Zap, TrendingUp, BarChart2 } from 'lucide-react';

const Stats = () => {
  const { state } = useStore();

  const s = state;
  const totalTasks = s.stats.tasksCompleted;
  const totalXP = s.stats.totalXP;
  const focusCount = s.stats.focusSessions;
  const focusMins = s.stats.focusMinutes;

  const unlockedCount = s.achievements.filter(a => a.unlocked).length;
  const totalCount = s.achievements.length;

  const dailyLog = s.stats.dailyLog || [];
  
  // Calculate max XP in daily logs for bar chart scaling
  const maxXPLog = dailyLog.length ? Math.max(...dailyLog.map(d => d.xp)) : 100;

  return (
    <div className="anim-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', alignItems: 'start' }}>
      
      {/* Left Column: Progress charts and daily log */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Core Stats Overview Banner */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <div className="glass-panel" style={{ textAlign: 'center', padding: '15px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '4px' }}>🏆</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Achievements</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '2px' }}>{unlockedCount} / {totalCount}</div>
          </div>

          <div className="glass-panel" style={{ textAlign: 'center', padding: '15px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '4px' }}>⚡</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Total Experience</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '2px' }}>{totalXP.toLocaleString()} XP</div>
          </div>

          <div className="glass-panel" style={{ textAlign: 'center', padding: '15px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '4px' }}>✅</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Total Tasks</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '2px' }}>{totalTasks} Quests</div>
          </div>

          <div className="glass-panel" style={{ textAlign: 'center', padding: '15px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '4px' }}>🧘</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Focus Time</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '2px' }}>{focusMins} Mins</div>
          </div>
        </div>

        {/* Weekly Productivity Bar Chart */}
        <div className="glass-panel" style={{ padding: '24px 30px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '24px' }}>
            <BarChart2 size={18} style={{ color: 'var(--purple-300)' }} />
            <h3>Weekly Productivity Activity</h3>
          </div>

          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '15px', paddingBottom: '10px', borderBottom: '1px solid var(--glass-border)' }}>
            {dailyLog.map((log, idx) => {
              const heightPct = Math.max(10, Math.round((log.xp / maxXPLog) * 100));
              return (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                  
                  {/* Tooltip value */}
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                    {log.xp}xp
                  </span>

                  {/* Vertical bar */}
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '32px',
                      height: `${heightPct}%`,
                      background: 'var(--grad-purple)',
                      borderRadius: '8px 8px 0 0',
                      boxShadow: 'var(--glow-purple)',
                      transition: 'height 0.4s ease-in-out'
                    }}
                  />

                  {/* Date label */}
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {log.date.split('-')[2]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Log details feed */}
        <div className="glass-panel">
          <h3>Activity Archive</h3>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: '14px', gap: '2px' }}>
            {[...dailyLog].reverse().map((log, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent',
                  borderRadius: '10px',
                  fontSize: '0.85rem'
                }}
              >
                <span style={{ fontWeight: 600 }}>{log.date}</span>
                <span style={{ color: 'var(--text-secondary)' }}>
                  ✅ {log.tasks} tasks completed &nbsp;·&nbsp; 🧘 {log.focus} focus logs &nbsp;·&nbsp; ⚡ +{log.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Right Column: Achievements list */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <Award size={18} style={{ color: 'var(--gold)' }} />
          <h3>Achievements Unlocked</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {s.achievements.map(a => (
            <div
              key={a.id}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '12px',
                borderRadius: '14px',
                background: a.unlocked ? 'rgba(168, 85, 247, 0.04)' : 'var(--bg-elevated)',
                border: a.unlocked ? '1.5px solid rgba(168, 85, 247, 0.25)' : '1px solid var(--glass-border)',
                opacity: a.unlocked ? 1 : 0.45,
                transition: 'all 0.2s'
              }}
            >
              {/* Icon */}
              <span
                style={{
                  fontSize: '1.4rem',
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: a.unlocked ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.03)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: a.unlocked ? '0 0 10px rgba(245,158,11,0.2)' : 'none'
                }}
              >
                {a.icon}
              </span>

              {/* Details */}
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>{a.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{a.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Stats;
