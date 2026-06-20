/**
 * gamification.js — XP, Coins, Levels, Streaks, Achievements
 */

const Gamification = (() => {

  const XP_PER_LEVEL = (level) => level * 150;

  function xpForTask(priority) {
    return { high: 50, medium: 25, low: 10 }[priority] || 10;
  }

  function coinsForTask(priority) {
    return { high: 25, medium: 12, low: 5 }[priority] || 5;
  }

  function addXP(amount) {
    const s = Store.get();
    s.user.xp += amount;
    s.stats.totalXP += amount;

    const needed = XP_PER_LEVEL(s.user.level);
    if (s.user.xp >= needed) {
      s.user.xp -= needed;
      s.user.level += 1;
      Store.save();
      _onLevelUp(s.user.level);
      return { leveled: true, level: s.user.level };
    }
    Store.save();
    return { leveled: false };
  }

  function addCoins(amount) {
    const s = Store.get();
    s.user.coins += amount;
    Store.save();
    App.updateTopbar();
  }

  function spendCoins(amount) {
    const s = Store.get();
    if (s.user.coins < amount) return false;
    s.user.coins -= amount;
    Store.save();
    App.updateTopbar();
    return true;
  }

  function getXPProgress() {
    const s = Store.get();
    const needed = XP_PER_LEVEL(s.user.level);
    return { current: s.user.xp, needed, pct: Math.min(100, (s.user.xp / needed) * 100) };
  }

  function checkDailyLogin() {
    const s = Store.get();
    const today = new Date().toISOString().split('T')[0];

    if (s.loginBonus === today) return;
    s.loginBonus = today;

    // Check streak
    if (s.user.lastLogin) {
      const last = new Date(s.user.lastLogin);
      const now = new Date(today);
      const diff = Math.floor((now - last) / 86400000);
      if (diff === 1) {
        s.user.streak += 1;
      } else if (diff > 1) {
        if (s.user.streakFreezes > 0) {
          s.user.streakFreezes -= 1;
          App.toast('❄️ Streak Freeze used! Your streak is safe.', 'cyan');
        } else {
          s.user.streak = 1;
          App.toast('💔 Streak broken! Back to day 1.', 'red');
        }
      }
    } else {
      s.user.streak = 1;
    }
    s.user.lastLogin = today;

    // Daily login bonus
    addCoins(15);
    App.toast('🎁 Daily login bonus: +15 Ruto Coins!', 'gold');

    // Refresh daily quest
    const quests = [
      { text: 'Complete 3 tasks before noon', target: 3, reward: 50 },
      { text: 'Complete 5 tasks today', target: 5, reward: 75 },
      { text: 'Finish 2 high-priority tasks', target: 2, reward: 60 },
      { text: 'Complete a Focus session', target: 1, reward: 40 },
    ];
    const q = quests[Math.floor(Math.random() * quests.length)];
    s.dailyQuest = { id: uid(), text: q.text, reward: q.reward, progress: 0, target: q.target, done: false, date: today };

    Store.save();
  }

  function completeTask(task) {
    const xp = xpForTask(task.priority);
    const coins = coinsForTask(task.priority);

    const levelResult = addXP(xp);
    addCoins(coins);

    // Update daily stats
    const s = Store.get();
    s.stats.tasksCompleted += 1;
    const today = new Date().toISOString().split('T')[0];
    let dayLog = s.stats.dailyLog.find(d => d.date === today);
    if (!dayLog) { dayLog = { date: today, tasks: 0, xp: 0, focus: 0 }; s.stats.dailyLog.push(dayLog); }
    dayLog.tasks += 1;
    dayLog.xp += xp;

    // Daily quest progress
    if (s.dailyQuest && !s.dailyQuest.done) {
      s.dailyQuest.progress = Math.min(s.dailyQuest.target, (s.dailyQuest.progress || 0) + 1);
      if (s.dailyQuest.progress >= s.dailyQuest.target) {
        s.dailyQuest.done = true;
        addCoins(s.dailyQuest.reward);
        App.toast(`🎯 Daily Quest complete! +${s.dailyQuest.reward} coins`, 'gold');
      }
    }

    Store.save();
    checkAchievements();
    App.updateTopbar();

    return { xp, coins, levelResult };
  }

  function completeFocusSession(minutes) {
    const xp = 20;
    const coins = 8;
    const s = Store.get();
    s.stats.focusSessions += 1;
    s.stats.focusMinutes += minutes;
    const today = new Date().toISOString().split('T')[0];
    let dayLog = s.stats.dailyLog.find(d => d.date === today);
    if (!dayLog) { dayLog = { date: today, tasks: 0, xp: 0, focus: 0 }; s.stats.dailyLog.push(dayLog); }
    dayLog.focus += 1;
    Store.save();
    const levelResult = addXP(xp);
    addCoins(coins);
    checkAchievements();
    return { xp, coins, levelResult };
  }

  function checkAchievements() {
    const s = Store.get();
    const ach = s.achievements;

    const unlock = (id) => {
      const a = ach.find(x => x.id === id);
      if (a && !a.unlocked) {
        a.unlocked = true;
        Store.save();
        App.toast(`🏆 Achievement Unlocked: ${a.name}!`, 'gold');
      }
    };

    if (s.stats.tasksCompleted >= 1)  unlock('first_task');
    if (s.stats.tasksCompleted >= 10) unlock('tasks_10');
    if (s.stats.tasksCompleted >= 100) unlock('tasks_100');
    if (s.user.streak >= 7)  unlock('streak_7');
    if (s.user.streak >= 30) unlock('streak_30');
    if (s.stats.focusSessions >= 10) unlock('focus_10');
    if (s.user.level >= 10) unlock('level_10');
  }

  function _onLevelUp(level) {
    const el = document.getElementById('levelup-overlay');
    const lvlEl = document.getElementById('levelup-num');
    if (!el) return;
    if (lvlEl) lvlEl.textContent = level;
    el.classList.remove('hidden');
    App.toast(`🎉 Level Up! You're now Level ${level}!`, 'purple');
    // Use golden starBurst for level-up (distinct from task complete)
    Particles.starBurst(window.innerWidth / 2, window.innerHeight / 2);
    setTimeout(() => Particles.confetti(80), 200);
    setTimeout(() => el.classList.add('hidden'), 4000);
    App.updateTopbar();
  }

  return { xpForTask, coinsForTask, addXP, addCoins, spendCoins, getXPProgress, checkDailyLogin, completeTask, completeFocusSession, checkAchievements };
})();
