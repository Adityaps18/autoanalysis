import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

const StoreContext = createContext();

const KEY = 'ruto_v1';

const defaults = {
  user: {
    name: 'Aditya',
    level: 1,
    xp: 0,
    coins: 250,
    streak: 7,
    streakFreezes: 1,
    lastLogin: null,
    mood: null,
    moodDate: null,
    authenticated: false,
  },
  tasks: [],
  timetable: [],
  shop: {
    owned: ['avatar_default'],
    equipped: {
      hair: 'hair_01',
      face: 'face_01',
      outfit: 'outfit_01',
      background: 'bg_01',
      accessory: null,
    },
  },
  servers: [],
  achievements: [
    { id: 'first_task', name: 'First Steps', icon: '🌱', desc: 'Complete your first task', unlocked: true },
    { id: 'streak_7', name: '7-Day Streak', icon: '🔥', desc: 'Maintain a 7-day streak', unlocked: true },
    { id: 'early_bird', name: 'Early Bird', icon: '🌅', desc: 'Complete a task before 8am', unlocked: true },
    { id: 'tasks_10', name: 'Productive', icon: '⚡', desc: 'Complete 10 tasks', unlocked: true },
    { id: 'streak_30', name: '30-Day Streak', icon: '💎', desc: 'Maintain a 30-day streak', unlocked: false },
    { id: 'tasks_100', name: 'Century', icon: '💯', desc: 'Complete 100 tasks', unlocked: false },
    { id: 'focus_10', name: 'Deep Focus', icon: '🧠', desc: 'Complete 10 Pomodoro sessions', unlocked: false },
    { id: 'level_10', name: 'Level 10', icon: '👑', desc: 'Reach level 10', unlocked: false },
  ],
  stats: {
    tasksCompleted: 47,
    totalXP: 1240,
    focusSessions: 8,
    focusMinutes: 200,
    dailyLog: [], // { date, tasks, xp, focus }
  },
  settings: {
    pomoDuration: 25,
    breakDuration: 5,
    notifications: true,
  },
  dailyQuest: null,
  loginBonus: null,
};

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const StoreProvider = ({ children }) => {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        // Simple merge
        const parsed = JSON.parse(raw);
        return { ...defaults, ...parsed, user: { ...defaults.user, ...parsed.user }, shop: { ...defaults.shop, ...parsed.shop } };
      }
    } catch (e) {
      console.warn('Store init error:', e);
    }
    return JSON.parse(JSON.stringify(defaults));
  });

  const [toasts, setToasts] = useState([]);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const addToast = (msg, type = 'purple') => {
    const id = uid();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Seed default data if store is empty/fresh
  const seedDefaults = (customName = 'Aditya') => {
    const today = new Date();
    const fmt = d => d.toISOString().split('T')[0];
    const createdTasks = [
      { id: uid(), title: 'Review lecture notes', category: 'study', priority: 'high', dueTime: '09:00', done: false, xp: 50, coins: 25, subtasks: [{ id: uid(), title: 'Chapter 3 summary', done: false }, { id: uid(), title: 'Practice problems', done: false }], createdAt: Date.now() },
      { id: uid(), title: 'Morning workout', category: 'health', priority: 'medium', dueTime: '07:00', done: true, xp: 25, coins: 12, subtasks: [], createdAt: Date.now() - 3600000 },
      { id: uid(), title: 'Read 20 pages', category: 'personal', priority: 'low', dueTime: '21:00', done: false, xp: 10, coins: 5, subtasks: [], createdAt: Date.now() },
      { id: uid(), title: 'Complete project report', category: 'work', priority: 'high', dueTime: '17:00', done: false, xp: 50, coins: 25, subtasks: [{ id: uid(), title: 'Write introduction', done: true }, { id: uid(), title: 'Add charts', done: false }, { id: uid(), title: 'Proofread', done: false }], createdAt: Date.now() },
      { id: uid(), title: 'Call family', category: 'personal', priority: 'medium', dueTime: '19:00', done: false, xp: 10, coins: 5, subtasks: [], createdAt: Date.now() },
      { id: uid(), title: 'LeetCode 2 problems', category: 'study', priority: 'medium', dueTime: '22:00', done: false, xp: 25, coins: 12, subtasks: [], createdAt: Date.now() },
    ];

    const blockTemplates = [
      { day: 0, startH: 9, dur: 2, title: 'Data Structures', cat: 'study', color: '#22D3EE' },
      { day: 0, startH: 14, dur: 1.5, title: 'Project Work', cat: 'work', color: '#A855F7' },
      { day: 1, startH: 8, dur: 1, title: 'Morning Run', cat: 'health', color: '#10B981' },
      { day: 1, startH: 10, dur: 2, title: 'OS Lecture', cat: 'study', color: '#22D3EE' },
      { day: 2, startH: 9, dur: 1.5, title: 'Algorithms', cat: 'study', color: '#22D3EE' },
      { day: 2, startH: 15, dur: 2, title: 'Team Meeting', cat: 'work', color: '#A855F7' },
      { day: 3, startH: 7, dur: 1, title: 'Gym', cat: 'health', color: '#10B981' },
      { day: 3, startH: 11, dur: 3, title: 'Hackathon Prep', cat: 'work', color: '#A855F7' },
      { day: 4, startH: 9, dur: 2, title: 'DBMS Lecture', cat: 'study', color: '#22D3EE' },
      { day: 5, startH: 10, dur: 3, title: 'Personal Projects', cat: 'personal', color: '#EC4899' },
      { day: 6, startH: 8, dur: 1, title: 'Weekly Review', cat: 'personal', color: '#EC4899' },
    ];
    const timetable = blockTemplates.map(b => ({
      id: uid(),
      day: b.day,
      startHour: b.startH,
      duration: b.dur,
      title: b.title,
      category: b.cat,
      color: b.color,
    }));

    const servers = [
      {
        id: 's1',
        name: 'CS Study Squad',
        icon: '📚',
        color: '#22D3EE',
        description: 'Accountability group for CS finals',
        members: [
          { id: 'm1', name: customName, avatar: '🧑', level: 8, streak: 7, tasksThisWeek: 23 },
          { id: 'm2', name: 'Priya',  avatar: '👩', level: 6, streak: 5, tasksThisWeek: 19 },
          { id: 'm3', name: 'Rahul',  avatar: '👦', level: 5, streak: 3, tasksThisWeek: 14 },
          { id: 'm4', name: 'Sana',   avatar: '🧕', level: 7, streak: 12, tasksThisWeek: 28 },
        ],
        messages: [
          { id: uid(), authorId: 'm4', content: 'Just finished 5 problems on LeetCode! 🔥', ts: Date.now() - 1800000, reactions: [{ emoji: '🔥', count: 3 }, { emoji: '💪', count: 2 }] },
          { id: uid(), authorId: 'm2', content: 'Anyone doing the OS assignment tonight?', ts: Date.now() - 900000, reactions: [] },
          { id: uid(), authorId: 'm3', content: "Yeah, I'll be on at 9pm", ts: Date.now() - 600000, reactions: [{ emoji: '👍', count: 1 }] },
          { id: uid(), authorId: 'm1', content: 'Let\'s grind it out 💻', ts: Date.now() - 300000, reactions: [] },
        ],
        sharedTasks: [
          { id: uid(), title: 'Complete OS assignment', done: false, assignee: 'm1' },
          { id: uid(), title: 'Review chapter 5', done: true, assignee: 'm2' },
          { id: uid(), title: 'LeetCode: Arrays section', done: false, assignee: null },
        ],
        channels: ['general', 'resources', 'daily-checkin'],
        activeChannel: 'general',
      },
      {
        id: 's2',
        name: 'Gym Bros 💪',
        icon: '💪',
        color: '#10B981',
        description: 'Fitness accountability crew',
        members: [
          { id: 'm1', name: customName, avatar: '🧑', level: 8, streak: 7, tasksThisWeek: 23 },
          { id: 'm5', name: 'Dev',    avatar: '🧑‍🦱', level: 4, streak: 9, tasksThisWeek: 10 },
        ],
        messages: [
          { id: uid(), authorId: 'm5', content: 'Hit PR on bench today! 🏋️', ts: Date.now() - 7200000, reactions: [{ emoji: '🔥', count: 4 }] },
        ],
        sharedTasks: [
          { id: uid(), title: 'Morning run (5km)', done: true, assignee: null },
          { id: uid(), title: 'Protein shake after workout', done: false, assignee: null },
        ],
        channels: ['general', 'workout-log'],
        activeChannel: 'general',
      },
    ];

    const dailyQuest = {
      id: uid(),
      text: 'Complete 3 tasks before noon',
      reward: 50,
      progress: 1,
      target: 3,
      done: false,
      date: fmt(today),
    };

    const dailyLog = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dailyLog.push({
        date: fmt(d),
        tasks: Math.floor(Math.random() * 8) + 2,
        xp: Math.floor(Math.random() * 200) + 50,
        focus: Math.floor(Math.random() * 3),
      });
    }

    setState(prev => ({
      ...prev,
      user: {
        ...prev.user,
        name: customName,
        authenticated: true,
        level: 8,
        xp: 340,
        coins: 265,
        streak: 8,
        lastLogin: fmt(today),
      },
      tasks: createdTasks,
      timetable,
      servers,
      dailyQuest,
      stats: {
        tasksCompleted: 47,
        totalXP: 1240,
        focusSessions: 8,
        focusMinutes: 200,
        dailyLog,
      },
      loginBonus: fmt(today),
    }));
  };

  const checkDailyLogin = (userState) => {
    const today = new Date().toISOString().split('T')[0];
    if (state.loginBonus === today) return;

    let updatedStreak = state.user.streak;
    let updatedFreezes = state.user.streakFreezes;

    if (state.user.lastLogin) {
      const last = new Date(state.user.lastLogin);
      const now = new Date(today);
      const diff = Math.floor((now - last) / 86400000);
      if (diff === 1) {
        updatedStreak += 1;
      } else if (diff > 1) {
        if (updatedFreezes > 0) {
          updatedFreezes -= 1;
          addToast('❄️ Streak Freeze used! Your streak is safe.', 'cyan');
        } else {
          updatedStreak = 1;
          addToast('💔 Streak broken! Back to day 1.', 'red');
        }
      }
    } else {
      updatedStreak = 1;
    }

    // Daily login bonus
    const quests = [
      { text: 'Complete 3 tasks today', target: 3, reward: 50 },
      { text: 'Complete 5 tasks today', target: 5, reward: 75 },
      { text: 'Finish 2 high-priority tasks', target: 2, reward: 60 },
      { text: 'Complete a Focus session', target: 1, reward: 40 },
    ];
    const q = quests[Math.floor(Math.random() * quests.length)];

    setState(prev => ({
      ...prev,
      user: {
        ...prev.user,
        streak: updatedStreak,
        streakFreezes: updatedFreezes,
        coins: prev.user.coins + 15,
        lastLogin: today,
      },
      loginBonus: today,
      dailyQuest: { id: uid(), text: q.text, reward: q.reward, progress: 0, target: q.target, done: false, date: today },
    }));

    addToast('🎁 Daily login bonus: +15 Ruto Coins!', 'gold');
  };

  const addXP = (amount, customState = null) => {
    const targetState = customState || state;
    let xp = targetState.user.xp + amount;
    let totalXP = targetState.stats.totalXP + amount;
    let level = targetState.user.level;
    let leveled = false;

    const XP_PER_LEVEL = (l) => l * 150;
    let needed = XP_PER_LEVEL(level);

    if (xp >= needed) {
      xp -= needed;
      level += 1;
      leveled = true;
    }

    const updatedUser = { ...targetState.user, xp, level };
    const updatedStats = { ...targetState.stats, totalXP };

    if (customState) {
      return { user: updatedUser, stats: updatedStats, leveled, level };
    }

    setState(prev => ({
      ...prev,
      user: { ...prev.user, xp, level },
      stats: { ...prev.stats, totalXP },
    }));

    if (leveled) {
      triggerLevelUpAlert(level);
    }
  };

  const triggerLevelUpAlert = (newLevel) => {
    addToast(`🎉 Level Up! You're now Level ${newLevel}!`, 'purple');
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  const completeTask = (taskId) => {
    const today = new Date().toISOString().split('T')[0];
    const task = state.tasks.find(t => t.id === taskId);
    if (!task || task.done) return;

    const xpGained = { high: 50, medium: 25, low: 10 }[task.priority] || 10;
    const coinsGained = { high: 25, medium: 12, low: 5 }[task.priority] || 5;

    // Daily stats updates
    const dailyLog = [...state.stats.dailyLog];
    let dayLog = dailyLog.find(d => d.date === today);
    if (!dayLog) {
      dayLog = { date: today, tasks: 0, xp: 0, focus: 0 };
      dailyLog.push(dayLog);
    }
    dayLog.tasks += 1;
    dayLog.xp += xpGained;

    // Quest update
    let quest = state.dailyQuest ? { ...state.dailyQuest } : null;
    if (quest && !quest.done) {
      quest.progress = Math.min(quest.target, (quest.progress || 0) + 1);
      if (quest.progress >= quest.target) {
        quest.done = true;
        addToast(`🎯 Daily Quest complete! +${quest.reward} coins`, 'gold');
      }
    }

    const xpResult = addXP(xpGained, state);

    setState(prev => {
      const questReward = quest && quest.done && !prev.dailyQuest.done ? quest.reward : 0;
      return {
        ...prev,
        user: {
          ...prev.user,
          coins: prev.user.coins + coinsGained + questReward,
          xp: xpResult.user.xp,
          level: xpResult.user.level,
        },
        tasks: prev.tasks.map(t => t.id === taskId ? { ...t, done: true } : t),
        dailyQuest: quest,
        stats: {
          ...prev.stats,
          totalXP: xpResult.stats.totalXP,
          tasksCompleted: prev.stats.tasksCompleted + 1,
          dailyLog,
        },
      };
    });

    addToast(`✅ +${xpGained} XP  🪙 +${coinsGained} coins`, 'purple');
    if (xpResult.leveled) {
      setTimeout(() => triggerLevelUpAlert(xpResult.level), 800);
    }
    checkAchievements();
  };

  const undoTaskCompletion = (taskId) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? { ...t, done: false } : t),
    }));
    addToast('Task marked incomplete.', 'gray');
  };

  const addTask = (title, category, priority, dueTime = null, subtasksRaw = '') => {
    const subtasks = subtasksRaw
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map(s => ({ id: uid(), title: s, done: false }));

    const task = {
      id: uid(),
      title,
      category,
      priority,
      dueTime: dueTime || null,
      done: false,
      subtasks,
      createdAt: Date.now(),
    };

    setState(prev => ({
      ...prev,
      tasks: [task, ...prev.tasks],
    }));
    addToast('✅ Task added!', 'purple');
  };

  const deleteTask = (taskId) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== taskId),
    }));
    addToast('🗑️ Task deleted', 'gray');
  };

  const toggleSubtask = (taskId, subtaskId) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => {
        if (t.id === taskId) {
          const subtasks = t.subtasks.map(st => st.id === subtaskId ? { ...st, done: !st.done } : st);
          return { ...t, subtasks };
        }
        return t;
      }),
    }));
  };

  const completeFocusSession = (minutes) => {
    const today = new Date().toISOString().split('T')[0];
    const xpGained = 20;
    const coinsGained = 8;

    const dailyLog = [...state.stats.dailyLog];
    let dayLog = dailyLog.find(d => d.date === today);
    if (!dayLog) {
      dayLog = { date: today, tasks: 0, xp: 0, focus: 0 };
      dailyLog.push(dayLog);
    }
    dayLog.focus += 1;

    const xpResult = addXP(xpGained, state);

    setState(prev => ({
      ...prev,
      user: {
        ...prev.user,
        coins: prev.user.coins + coinsGained,
        xp: xpResult.user.xp,
        level: xpResult.user.level,
      },
      stats: {
        ...prev.stats,
        totalXP: xpResult.stats.totalXP,
        focusSessions: prev.stats.focusSessions + 1,
        focusMinutes: prev.stats.focusMinutes + minutes,
        dailyLog,
      },
    }));

    addToast(`🧘 Focus completed! +${xpGained} XP & +${coinsGained} coins`, 'cyan');
    if (xpResult.leveled) {
      setTimeout(() => triggerLevelUpAlert(xpResult.level), 800);
    }
    checkAchievements();
  };

  const buyItem = (itemId, slot, price) => {
    if (state.user.coins < price) {
      addToast('⚠️ Insufficient Ruto coins!', 'red');
      return false;
    }

    setState(prev => ({
      ...prev,
      user: { ...prev.user, coins: prev.user.coins - price },
      shop: {
        ...prev.shop,
        owned: [...prev.shop.owned, itemId],
      },
    }));
    addToast('🪙 Purchase successful!', 'gold');
    return true;
  };

  const equipItem = (slot, itemId) => {
    setState(prev => ({
      ...prev,
      shop: {
        ...prev.shop,
        equipped: {
          ...prev.shop.equipped,
          [slot]: itemId,
        },
      },
    }));
    addToast('✨ Avatar item equipped!', 'purple');
  };

  const updateMood = (mood) => {
    const today = new Date().toISOString().split('T')[0];
    setState(prev => ({
      ...prev,
      user: {
        ...prev.user,
        mood,
        moodDate: today,
      },
    }));
    addToast(`${['great', 'good'].includes(mood) ? '😊' : '💙'} Got it! Let's make today count.`, 'purple');
  };

  const addServer = (name, description, icon, color) => {
    const newServer = {
      id: uid(),
      name,
      description: description || 'A new collaborative server',
      icon: icon || '🌟',
      color: color || '#8b5cf6',
      members: [
        { id: 'm1', name: state.user.name, avatar: '🧑', level: state.user.level, streak: state.user.streak, tasksThisWeek: 0 },
      ],
      messages: [
        { id: uid(), authorId: 'm1', content: `Welcome to ${name}! 🎉`, ts: Date.now(), reactions: [] },
      ],
      sharedTasks: [],
      channels: ['general'],
      activeChannel: 'general',
    };

    setState(prev => ({
      ...prev,
      servers: [...prev.servers, newServer],
    }));
    addToast(`🚀 Server "${name}" created!`, 'purple');
    return newServer.id;
  };

  const joinServer = (serverName) => {
    // Demo join
    const cleanName = serverName.trim();
    if (!cleanName) return;

    // Check if server already exists
    const duplicate = state.servers.find(s => s.name.toLowerCase() === cleanName.toLowerCase());
    if (duplicate) {
      addToast('⚠️ You are already in this server!', 'red');
      return;
    }

    const demoServer = {
      id: uid(),
      name: cleanName,
      description: 'Accountability & study server',
      icon: '💬',
      color: '#10B981',
      members: [
        { id: 'm1', name: state.user.name, avatar: '🧑', level: state.user.level, streak: state.user.streak, tasksThisWeek: 0 },
        { id: 'm6', name: 'Alpha', avatar: '🦁', level: 9, streak: 15, tasksThisWeek: 30 },
      ],
      messages: [
        { id: uid(), authorId: 'm6', content: `Welcome to the server! Glad to have you here!`, ts: Date.now() - 3600000, reactions: [] },
      ],
      sharedTasks: [],
      channels: ['general', 'lobby'],
      activeChannel: 'general',
    };

    setState(prev => ({
      ...prev,
      servers: [...prev.servers, demoServer],
    }));
    addToast(`🤝 Joined server "${cleanName}"!`, 'cyan');
  };

  const sendServerMessage = (serverId, content) => {
    setState(prev => ({
      ...prev,
      servers: prev.servers.map(s => {
        if (s.id === serverId) {
          return {
            ...s,
            messages: [
              ...s.messages,
              { id: uid(), authorId: 'm1', content, ts: Date.now(), reactions: [] },
            ],
          };
        }
        return s;
      }),
    }));
  };

  const addReaction = (serverId, msgId, emoji) => {
    setState(prev => ({
      ...prev,
      servers: prev.servers.map(s => {
        if (s.id === serverId) {
          const messages = s.messages.map(m => {
            if (m.id === msgId) {
              const reactions = [...m.reactions];
              const rIdx = reactions.findIndex(r => r.emoji === emoji);
              if (rIdx > -1) {
                reactions[rIdx] = { ...reactions[rIdx], count: reactions[rIdx].count + 1 };
              } else {
                reactions.push({ emoji, count: 1 });
              }
              return { ...m, reactions };
            }
            return m;
          });
          return { ...s, messages };
        }
        return s;
      }),
    }));
  };

  const toggleSharedTask = (serverId, taskIndex) => {
    setState(prev => ({
      ...prev,
      servers: prev.servers.map(s => {
        if (s.id === serverId) {
          const sharedTasks = [...s.sharedTasks];
          const task = { ...sharedTasks[taskIndex] };
          task.done = !task.done;
          sharedTasks[taskIndex] = task;
          return { ...s, sharedTasks };
        }
        return s;
      }),
    }));
    addToast('Shared task status updated!', 'green');
  };

  const addSharedTask = (serverId, title) => {
    setState(prev => ({
      ...prev,
      servers: prev.servers.map(s => {
        if (s.id === serverId) {
          return {
            ...s,
            sharedTasks: [
              ...s.sharedTasks,
              { id: uid(), title, done: false, assignee: null },
            ],
          };
        }
        return s;
      }),
    }));
    addToast('Shared task created!', 'cyan');
  };

  const addTimetableBlock = (day, startHour, duration, title, category, color) => {
    const newBlock = {
      id: uid(),
      day,
      startHour,
      duration,
      title,
      category,
      color,
    };
    setState(prev => ({
      ...prev,
      timetable: [...prev.timetable, newBlock],
    }));
    addToast('📅 Event scheduled on calendar!', 'purple');
  };

  const deleteTimetableBlock = (blockId) => {
    setState(prev => ({
      ...prev,
      timetable: prev.timetable.filter(b => b.id !== blockId),
    }));
    addToast('📅 Timetable block removed.', 'gray');
  };

  const checkAchievements = () => {
    setState(prev => {
      const ach = [...prev.achievements];
      const unlock = (id) => {
        const a = ach.find(x => x.id === id);
        if (a && !a.unlocked) {
          a.unlocked = true;
          addToast(`🏆 Achievement Unlocked: ${a.name}!`, 'gold');
        }
      };

      if (prev.stats.tasksCompleted + 1 >= 1) unlock('first_task');
      if (prev.stats.tasksCompleted + 1 >= 10) unlock('tasks_10');
      if (prev.stats.tasksCompleted + 1 >= 100) unlock('tasks_100');
      if (prev.user.streak >= 7) unlock('streak_7');
      if (prev.user.streak >= 30) unlock('streak_30');
      if (prev.stats.focusSessions >= 10) unlock('focus_10');
      if (prev.user.level >= 10) unlock('level_10');

      return { ...prev, achievements: ach };
    });
  };

  return (
    <StoreContext.Provider value={{
      state,
      toasts,
      seedDefaults,
      checkDailyLogin,
      addTask,
      deleteTask,
      completeTask,
      undoTaskCompletion,
      toggleSubtask,
      completeFocusSession,
      buyItem,
      equipItem,
      updateMood,
      addServer,
      joinServer,
      sendServerMessage,
      addReaction,
      toggleSharedTask,
      addSharedTask,
      addTimetableBlock,
      deleteTimetableBlock,
      addToast,
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
