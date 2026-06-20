/**
 * store.js — LocalStorage persistence layer
 * All app state lives here. Call Store.save() after mutations.
 */

const Store = (() => {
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
    achievements: [],
    stats: {
      tasksCompleted: 0,
      totalXP: 0,
      focusSessions: 0,
      focusMinutes: 0,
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

  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        state = deepMerge(defaults, JSON.parse(raw));
      } else {
        state = JSON.parse(JSON.stringify(defaults));
        _seedDefaults();
        save();
      }
    } catch (e) {
      console.warn('Store load error, resetting:', e);
      state = JSON.parse(JSON.stringify(defaults));
      _seedDefaults();
      save();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Store save error:', e);
    }
  }

  function get() { return state; }

  function deepMerge(target, source) {
    const result = Object.assign({}, target);
    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = deepMerge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  }

  function _seedDefaults() {
    const today = new Date();
    const fmt = d => d.toISOString().split('T')[0];
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

    // Seed tasks
    state.tasks = [
      { id: uid(), title: 'Review lecture notes', category: 'study', priority: 'high', dueTime: '09:00', done: false, xp: 50, coins: 25, subtasks: [{ id: uid(), title: 'Chapter 3 summary', done: false }, { id: uid(), title: 'Practice problems', done: false }], createdAt: Date.now() },
      { id: uid(), title: 'Morning workout', category: 'health', priority: 'medium', dueTime: '07:00', done: true, xp: 25, coins: 12, subtasks: [], createdAt: Date.now() - 3600000 },
      { id: uid(), title: 'Read 20 pages', category: 'personal', priority: 'low', dueTime: '21:00', done: false, xp: 10, coins: 5, subtasks: [], createdAt: Date.now() },
      { id: uid(), title: 'Complete project report', category: 'work', priority: 'high', dueTime: '17:00', done: false, xp: 50, coins: 25, subtasks: [{ id: uid(), title: 'Write introduction', done: true }, { id: uid(), title: 'Add charts', done: false }, { id: uid(), title: 'Proofread', done: false }], createdAt: Date.now() },
      { id: uid(), title: 'Call family', category: 'personal', priority: 'medium', dueTime: '19:00', done: false, xp: 10, coins: 5, subtasks: [], createdAt: Date.now() },
      { id: uid(), title: 'LeetCode 2 problems', category: 'study', priority: 'medium', dueTime: '22:00', done: false, xp: 25, coins: 12, subtasks: [], createdAt: Date.now() },
    ];

    // Seed timetable
    const dayIndices = [0,1,2,3,4,5,6];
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
    state.timetable = blockTemplates.map(b => ({
      id: uid(),
      day: b.day,
      startHour: b.startH,
      duration: b.dur,
      title: b.title,
      category: b.cat,
      color: b.color,
    }));

    // Seed servers
    state.servers = [
      {
        id: uid(),
        name: 'CS Study Squad',
        icon: '📚',
        color: '#22D3EE',
        description: 'Accountability group for CS finals',
        members: [
          { id: 'm1', name: 'Aditya', avatar: '🧑', level: 8, streak: 7, tasksThisWeek: 23 },
          { id: 'm2', name: 'Priya',  avatar: '👩', level: 6, streak: 5, tasksThisWeek: 19 },
          { id: 'm3', name: 'Rahul',  avatar: '👦', level: 5, streak: 3, tasksThisWeek: 14 },
          { id: 'm4', name: 'Sana',   avatar: '🧕', level: 7, streak: 12, tasksThisWeek: 28 },
        ],
        messages: [
          { id: uid(), authorId: 'm4', content: 'Just finished 5 problems on LeetCode! 🔥', ts: Date.now() - 1800000, reactions: [{ emoji: '🔥', count: 3 }, { emoji: '💪', count: 2 }] },
          { id: uid(), authorId: 'm2', content: 'Anyone doing the OS assignment tonight?', ts: Date.now() - 900000, reactions: [] },
          { id: uid(), authorId: 'm3', content: 'Yeah, I\'ll be on at 9pm', ts: Date.now() - 600000, reactions: [{ emoji: '👍', count: 1 }] },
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
        id: uid(),
        name: 'Gym Bros 💪',
        icon: '💪',
        color: '#10B981',
        description: 'Fitness accountability crew',
        members: [
          { id: 'm1', name: 'Aditya', avatar: '🧑', level: 8, streak: 7, tasksThisWeek: 23 },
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

    // Seed achievements
    state.achievements = [
      { id: 'first_task', name: 'First Steps', icon: '🌱', desc: 'Complete your first task', unlocked: true },
      { id: 'streak_7', name: '7-Day Streak', icon: '🔥', desc: 'Maintain a 7-day streak', unlocked: true },
      { id: 'early_bird', name: 'Early Bird', icon: '🌅', desc: 'Complete a task before 8am', unlocked: true },
      { id: 'tasks_10', name: 'Productive', icon: '⚡', desc: 'Complete 10 tasks', unlocked: true },
      { id: 'streak_30', name: '30-Day Streak', icon: '💎', desc: 'Maintain a 30-day streak', unlocked: false },
      { id: 'tasks_100', name: 'Century', icon: '💯', desc: 'Complete 100 tasks', unlocked: false },
      { id: 'focus_10', name: 'Deep Focus', icon: '🧠', desc: 'Complete 10 Pomodoro sessions', unlocked: false },
      { id: 'level_10', name: 'Level 10', icon: '👑', desc: 'Reach level 10', unlocked: false },
    ];

    // Seed daily quest
    state.dailyQuest = {
      id: uid(),
      text: 'Complete 3 tasks before noon',
      reward: 50,
      progress: 1,
      target: 3,
      done: false,
      date: fmt(today),
    };

    // Daily log seed
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      state.stats.dailyLog.push({
        date: fmt(d),
        tasks: Math.floor(Math.random() * 8) + 2,
        xp: Math.floor(Math.random() * 200) + 50,
        focus: Math.floor(Math.random() * 3),
      });
    }
    state.stats.tasksCompleted = 47;
    state.stats.totalXP = 1240;
    state.stats.focusSessions = 8;
    state.stats.focusMinutes = 200;

    state.user.xp = 340;
    state.user.level = 8;
    state.user.lastLogin = fmt(new Date(today - 86400000));
  }

  function uid() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  return { load, save, get };
})();

// Global uid helper
function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
