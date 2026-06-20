import React from 'react';
import { useStore } from '../store/StoreContext';
import { renderAvatarSVG } from './AvatarCustomizer';
import { Sparkles, Flame, Coins, Zap, Shield, Brain, Smile, Activity, ChevronRight, Play } from 'lucide-react';

const MOTIVATIONAL_QUOTES = [
  "Every task you complete is a step toward the best version of yourself. 🌟",
  "Momentum is built one checked box at a time. Keep going! ⚡",
  "Your streak is your superpower. Don't let it die today! 🔥",
  "Champions do the work when it's hard. Today is that day. 💪",
  "Success is the sum of small efforts, repeated daily. 🎯",
  "The only bad workout (or task) is the one that didn't happen. 🚀",
  "Level up isn't just a game mechanic — it's a mindset. 🎮"
];

const Dashboard = ({ navigate }) => {
  const { state, completeTask, updateMood } = useStore();

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? 'Late Night Grind' : hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const s = state;
  const xpNeed = s.user.level * 150;
  const xpPct = Math.min(100, Math.round((s.user.xp / xpNeed) * 100));

  const completedToday = s.tasks.filter(t => t.done).length;
  const totalToday = s.tasks.length;
  const completionPct = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

  const upcomingTasks = s.tasks.filter(t => !t.done).slice(0, 4);

  // Today's feed calculation
  const getTodayFeed = () => {
    const items = [];
    const todayDay = (now.getDay() + 6) % 7; // 0=Mon

    // Timetable blocks for today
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

    // Due tasks
    s.tasks.filter(t => !t.done && t.dueTime).forEach(t => {
      const [h, m] = t.dueTime.split(':').map(Number);
      items.push({
        type: 'task',
        time: t.dueTime,
        timeVal: h + m / 60,
        title: t.title,
        sub: `${t.priority} priority`,
        color: { study: '#22d3ee', work: '#a855f7', personal: '#ec4899', health: '#10b981' }[t.category] || '#8b5cf6',
        icon: t.priority === 'high' ? '🔴' : t.priority === 'medium' ? '🟡' : '🟢',
        id: t.id,
      });
    });

    return items.sort((a, b) => a.timeVal - b.timeVal).slice(0, 5);
  };

  const todayFeed = getTodayFeed();
  const quote = MOTIVATIONAL_QUOTES[now.getDay() % MOTIVATIONAL_QUOTES.length];

  // Render progress ring
  const renderProgressRing = () => {
    const radius = 46;
    const circum = 2 * Math.PI * radius;
    const pct = totalToday > 0 ? completedToday / totalToday : 0;
    const offset = circum * (1 - pct);
    const ringColor = pct >= 1 ? '#10b981' : pct >= 0.5 ? '#a855f7' : '#8b5cf6';

    return (
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '110px', height: '110px' }}>
        <svg width="110" height="110" viewBox="0 0 110 110" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="55" cy="55" r={radius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="8" />
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circum}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s ease-in-out', filter: `drop-shadow(0 0 6px ${ringColor}80)` }}
          />
        </svg>
        <div style={{ position: 'absolute', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: ringColor }}>{completedToday}/{totalToday}</div>
          <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Tasks Done</div>
        </div>
      </div>
    );
  };

  const moods = {
    great: { label: 'Great', emoji: '😄' },
    good: { label: 'Good', emoji: '🙂' },
    okay: { label: 'Okay', emoji: '😐' },
    tired: { label: 'Tired', emoji: '😴' },
    stressed: { label: 'Stressed', emoji: '😤' }
  };

  const todayStr = now.toISOString().split('T')[0];
  const checkedIn = s.user.moodDate === todayStr && s.user.mood;

  return (
    <div className="anim-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', alignItems: 'start' }}>
      
      {/* Main Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Greetings Hero Banner */}
        <div className="glass-panel glass-panel-glow" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '30px' }}>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {greeting} 👋
            </span>
            <h1 style={{ fontSize: '2.1rem', marginTop: '4px', marginBottom: '8px' }}>
              {s.user.name} <span style={{ fontSize: '1rem', color: 'var(--purple-300)' }}>Level {s.user.level}</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px' }}>
              You are on an <span className="badge badge-purple" style={{ fontSize: '0.75rem', gap: '3px' }}><Flame size={12} fill="currentColor" /> {s.user.streak}-Day Streak</span>.
            </p>

            {/* XP progress bar */}
            <div style={{ maxWidth: '420px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '5px' }}>
                <span>XP PROGRESS</span>
                <span>{s.user.xp} / {xpNeed} XP ({xpPct}%)</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${xpPct}%`, background: 'var(--grad-purple)', borderRadius: 'var(--radius-full)', transition: 'width 0.5s' }} />
              </div>
            </div>

            {/* Quick action buttons */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('todos')}>+ Add Quest</button>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('focus')} style={{ gap: '4px' }}><Play size={10} /> Focus Timer</button>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('calendar')}>📅 Calendar</button>
            </div>
          </div>

          <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <div style={{ cursor: 'pointer' }} onClick={() => navigate('avatar')}>
              <div dangerouslySetInnerHTML={{ __html: renderAvatarSVG(s.shop.equipped, 90) }} style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.5))' }} />
            </div>
            {renderProgressRing()}
          </div>
        </div>

        {/* Quotes Card */}
        <div className="glass-panel" style={{ padding: '16px 20px', borderLeft: '3px solid var(--cyan-400)', background: 'linear-gradient(90deg, rgba(34,211,238,0.03), transparent)' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '1.3rem' }}>💬</span>
            <p style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{quote}</p>
          </div>
        </div>

        {/* Stats Summary Cards Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          <div className="glass-panel" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>✅</div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Completed</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{completedToday}/{totalToday}</div>
              <div style={{ fontSize: '0.65rem', color: '#10b981' }}>{completionPct}% completion</div>
            </div>
          </div>

          <div className="glass-panel" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🪙</div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Coins</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{s.user.coins.toLocaleString()}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--gold-light)' }} onClick={() => navigate('shop')} style={{ cursor: 'pointer' }}>Marketplace →</div>
            </div>
          </div>

          <div className="glass-panel" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(34, 211, 238, 0.12)', border: '1px solid rgba(34,211,238,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🧠</div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Focus</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{s.stats.focusSessions}x</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--cyan-300)' }}>{s.stats.focusMinutes} mins total</div>
            </div>
          </div>
        </div>

        {/* Mood Logger Check-In */}
        <div className="glass-panel" style={{ padding: '20px 24px' }}>
          <h3 style={{ fontSize: '0.92rem', marginBottom: '12px', color: 'var(--text-secondary)' }}>How are you feeling today?</h3>
          {checkedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '2rem' }}>{moods[s.user.mood].emoji}</span>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Logged as: Feeling {moods[s.user.mood].label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Daily mood checked. Keep up the high productivity!</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {Object.entries(moods).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => updateMood(key)}
                  className="btn btn-ghost"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    padding: '12px',
                    borderRadius: '16px',
                    flex: 1,
                    minWidth: '80px',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ fontSize: '1.6rem' }}>{val.emoji}</span>
                  <span style={{ fontSize: '0.7rem', textTransform: 'capitalize' }}>{val.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chronological Daily Agenda Feed */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3>Today's Schedule</h3>
            <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => navigate('calendar')}>Manage calendar</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {todayFeed.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent',
                  borderRadius: '10px',
                  borderLeft: `3px solid ${item.color}`
                }}
              >
                <div style={{ width: '56px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>{item.time}</div>
                <div style={{ flex: 1, minWidth: 0, paddingLeft: '15px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.title}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.icon} {item.sub}</div>
                </div>
              </div>
            ))}
            {todayFeed.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                🎉 Nothing scheduled for the rest of today!
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Right Column (Side Quests & Quick tasks) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Daily Quest Card */}
        {s.dailyQuest && (
          <div className="glass-panel" style={{ border: '1.5px solid rgba(245, 158, 11, 0.25)', background: 'linear-gradient(135deg, rgba(245,158,11,0.05), transparent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
              <span style={{ fontSize: '1.1rem' }}>🎯</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gold)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Daily Active Quest</span>
              {s.dailyQuest.done && <span className="badge badge-green" style={{ marginLeft: 'auto', fontSize: '0.6rem' }}>Complete!</span>}
            </div>

            <h4 style={{ fontSize: '0.92rem', fontWeight: 600, textTransform: 'none', letterSpacing: 'normal', color: 'var(--text-primary)', marginBottom: '12px' }}>
              {s.dailyQuest.text}
            </h4>

            <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '8px' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, (s.dailyQuest.progress / s.dailyQuest.target) * 100)}%`,
                  background: 'var(--grad-gold)',
                  borderRadius: 'var(--radius-full)',
                  transition: 'width 0.4s'
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>{s.dailyQuest.progress} / {s.dailyQuest.target} actions done</span>
              <span style={{ color: 'var(--gold-light)', fontWeight: 600 }}>+{s.dailyQuest.reward} 🪙</span>
            </div>
          </div>
        )}

        {/* Quick Task completion card */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3>Focus Checklist</h3>
            <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => navigate('todos')}>Go to Quests</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {upcomingTasks.map(t => {
              const borderCol = { study: '#22d3ee', work: '#a855f7', personal: '#ec4899', health: '#10b981' }[t.category] || '#8b5cf6';
              return (
                <div
                  key={t.id}
                  onClick={() => completeTask(t.id)}
                  style={{
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)',
                    borderLeft: `3px solid ${borderCol}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
                >
                  <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1.5px solid var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {t.title}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span style={{ color: borderCol, fontWeight: 700 }}>{t.category}</span>
                      {t.dueTime && <span>⏰ {t.dueTime}</span>}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--gold-light)' }}>
                    +{t.priority === 'high' ? '50' : t.priority === 'medium' ? '25' : '10'}xp
                  </span>
                </div>
              );
            })}
            {upcomingTasks.length === 0 && (
              <div style={{ padding: '30px 0', textAlign: 'center' }}>
                <span style={{ fontSize: '2.2rem', display: 'block', marginBottom: '8px' }}>🚀</span>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>All tasks completed!</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Check back later or add new goals.</div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Pomodoro Start Promo Card */}
        <div className="glass-panel glass-panel-glow-cyan" style={{ textAlign: 'center', padding: '24px 20px', background: 'linear-gradient(135deg, rgba(34,211,238,0.06), transparent)' }}>
          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '10px' }}>🧘</span>
          <h3>Start Pomodoro Focus</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '6px 0 16px' }}>
            Earn extra +20 XP and +8 Ruto Coins per session completed!
          </p>
          <button className="btn btn-cyan w-full" onClick={() => navigate('focus')}>Enter Focus Mode</button>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
