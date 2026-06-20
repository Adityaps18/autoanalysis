import { useEffect, useState, useRef } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import {
  Award,
  Calendar,
  CheckSquare,
  Flame,
  Home,
  Hourglass,
  LogOut,
  MessageSquare,
  Play,
  ShoppingBag,
  Sparkles,
  User,
  Zap,
  VolumeX,
} from 'lucide-react';
import { StoreProvider, useStore } from './store/StoreContext';
import AvatarCustomizer, { renderAvatarSVG } from './components/AvatarCustomizer';
import CalendarView from './components/CalendarView';
import Dashboard from './components/Dashboard';
import FocusMode from './components/FocusMode';
import Servers from './components/Servers';
import Shop from './components/Shop';
import Stats from './components/Stats';
import TodoList from './components/TodoList';

const navItems = [
  { id: 'dashboard', label: 'Command', icon: Home },
  { id: 'todos', label: 'Quests', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'focus', label: 'Focus', icon: Hourglass },
  { id: 'servers', label: 'Guilds', icon: MessageSquare },
  { id: 'shop', label: 'Market', icon: ShoppingBag },
  { id: 'stats', label: 'Trophies', icon: Award },
  { id: 'avatar', label: 'Avatar', icon: User },
];

const toastTypes = {
  purple: { icon: Sparkles, className: 'toast-purple' },
  gold: { icon: Award, className: 'toast-gold' },
  cyan: { icon: Zap, className: 'toast-cyan' },
  green: { icon: CheckSquare, className: 'toast-green' },
  red: { icon: Flame, className: 'toast-red' },
  gray: { icon: MessageSquare, className: 'toast-gray' },
};

function MainApp() {
  const { state, toasts, seedDefaults, checkDailyLogin, addToast } = useStore();
  const [currentView, setCurrentView] = useState('dashboard');
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState(0.35); // 35% default lofi volume
  const audioRef = useRef(null);
  const backgroundVideoRef = useRef(null);

  useEffect(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;

    // Explicitly configure autoplay parameters programmatically
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const attemptVideoPlay = () => {
      video.play()
        .catch((err) => {
          console.warn('Video autoplay blocked, waiting for interaction:', err);
        });
    };

    attemptVideoPlay();

    // Trigger video playback on interaction if it is paused
    const startVideoOnInteraction = () => {
      if (video.paused) {
        attemptVideoPlay();
      }
      window.removeEventListener('click', startVideoOnInteraction);
      window.removeEventListener('keydown', startVideoOnInteraction);
    };

    window.addEventListener('click', startVideoOnInteraction);
    window.addEventListener('keydown', startVideoOnInteraction);

    return () => {
      window.removeEventListener('click', startVideoOnInteraction);
      window.removeEventListener('keydown', startVideoOnInteraction);
    };
  }, []);

  useEffect(() => {
    // Create audio element
    const audio = new Audio('/focus-ambient.mp3');
    audio.loop = true;
    audio.volume = ambientVolume;
    audioRef.current = audio;

    // Autoplay attempt
    const attemptPlay = () => {
      audio.play()
        .then(() => {
          setAmbientPlaying(true);
        })
        .catch((err) => {
          console.warn('Autoplay blocked by browser. User interaction required.');
        });
    };

    attemptPlay();

    // Trigger on first click/keypress just in case autoplay was blocked
    const startAudioOnInteraction = () => {
      if (audio.paused) {
        attemptPlay();
      }
      window.removeEventListener('click', startAudioOnInteraction);
      window.removeEventListener('keydown', startAudioOnInteraction);
    };

    window.addEventListener('click', startAudioOnInteraction);
    window.addEventListener('keydown', startAudioOnInteraction);

    return () => {
      audio.pause();
      window.removeEventListener('click', startAudioOnInteraction);
      window.removeEventListener('keydown', startAudioOnInteraction);
    };
  }, []);

  const handleToggleAmbient = () => {
    if (!audioRef.current) return;
    if (ambientPlaying) {
      audioRef.current.pause();
      setAmbientPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setAmbientPlaying(true))
        .catch(err => console.error(err));
    }
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setAmbientVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };


  const isAuthenticated = state.user.authenticated;

  useEffect(() => {
    if (isAuthenticated) {
      checkDailyLogin();
    }
  }, [isAuthenticated, checkDailyLogin]);

  const handleGuestLogin = () => {
    seedDefaults('Hero');
    addToast("Welcome back, Hero. Today's board is ready.", 'cyan');
  };

  const handleSignJoin = (event) => {
    event.preventDefault();

    if (authMode === 'signup' && !name.trim()) {
      addToast('Enter your name to create your profile.', 'red');
      return;
    }

    if (!email.trim() || !password.trim()) {
      addToast('Fill in every field to continue.', 'red');
      return;
    }

    const displayName = authMode === 'signup' ? name.trim() : email.split('@')[0];
    seedDefaults(displayName);
    addToast(`Logged in as ${displayName}. Time to build momentum.`, 'cyan');
  };

  const handleLogout = () => {
    localStorage.removeItem('ruto_v1');
    window.location.reload();
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard navigate={setCurrentView} />;
      case 'todos':
        return <TodoList />;
      case 'calendar':
        return <CalendarView />;
      case 'focus':
        return <FocusMode />;
      case 'avatar':
        return <AvatarCustomizer />;
      case 'servers':
        return <Servers />;
      case 'shop':
        return <Shop />;
      case 'stats':
        return <Stats />;
      default:
        return <Dashboard navigate={setCurrentView} />;
    }
  };

  const activeLabel = navItems.find((item) => item.id === currentView)?.label || 'Ruto';
  const xpNeed = state.user.level * 150;
  const xpPct = Math.min(100, (state.user.xp / xpNeed) * 100);

  return (
    <div className="ruto-root">
      <div className="premium-sky" aria-hidden="true">
        <video
          ref={backgroundVideoRef}
          className="space-video space-video-primary"
          src="/space-nebula.mp4"
          autoPlay
          loop
          muted
          playsInline
        />
      </div>

      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.main
            key="auth"
            className="auth-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <section className="auth-hero">
              <nav className="auth-nav">
                <button className="brand-mark" onClick={handleGuestLogin} aria-label="Enter Ruto">
                  <span>R</span>
                </button>
                <div className="nav-pills" aria-label="Highlights">
                  <span>Focus OS</span>
                  <span>Quest Economy</span>
                  <span>Social Grind</span>
                </div>
              </nav>

              <div className="auth-copy">
                <span className="eyebrow">Ruto Command Console</span>
                <h1>Make discipline feel like a premium game.</h1>
                <p>
                  Track quests, earn coins, upgrade your avatar, and keep your streak alive inside
                  a cinematic productivity cockpit built for daily return.
                </p>
                <div className="auth-actions">
                  <button className="btn btn-primary" onClick={handleGuestLogin}>
                    <Play size={16} fill="currentColor" /> Start as Guest
                  </button>
                  <button className="btn btn-ghost" onClick={() => setAuthMode('signup')}>
                    Create Profile
                  </button>
                </div>
              </div>

              <div className="mission-strip" aria-label="Ruto features">
                <div>
                  <strong>08</strong>
                  <span>day streak seed</span>
                </div>
                <div>
                  <strong>265</strong>
                  <span>starter coins</span>
                </div>
                <div>
                  <strong>XP</strong>
                  <span>micro rewards</span>
                </div>
              </div>
            </section>

            <aside className="auth-panel glass-panel glass-panel-glow">
              <div className="panel-header">
                <span className="mini-logo">R</span>
                <div>
                  <h2>{authMode === 'login' ? 'Enter Orbit' : 'Create Pilot'}</h2>
                  <p>{authMode === 'login' ? 'Continue your momentum loop.' : 'Initialize your quest profile.'}</p>
                </div>
              </div>

              <div className="segmented-control">
                <button className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>
                  Sign In
                </button>
                <button className={authMode === 'signup' ? 'active' : ''} onClick={() => setAuthMode('signup')}>
                  Sign Up
                </button>
              </div>

              <form className="auth-form" onSubmit={handleSignJoin}>
                {authMode === 'signup' && (
                  <label className="form-group">
                    <span className="form-label">Full Name</span>
                    <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Aditya" />
                  </label>
                )}
                <label className="form-group">
                  <span className="form-label">Email Address</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@domain.com"
                  />
                </label>
                <label className="form-group">
                  <span className="form-label">Access Key</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                  />
                </label>
                <button className="btn btn-primary w-full" type="submit">
                  {authMode === 'login' ? 'Open Console' : 'Initialize Account'}
                </button>
              </form>

              <button className="btn btn-ghost w-full" onClick={handleGuestLogin}>
                Explore Guest Mode
              </button>
            </aside>
          </motion.main>
        ) : (
          <motion.div
            key="app"
            className="app-shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <aside className="sidebar">
              <button className="brand-mark sidebar-brand" onClick={() => setCurrentView('dashboard')} aria-label="Dashboard">
                <span>R</span>
              </button>

              <div className="sidebar-nav">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;

                  return (
                    <button
                      key={item.id}
                      className={`nav-icon ${isActive ? 'active' : ''}`}
                      onClick={() => setCurrentView(item.id)}
                      title={item.label}
                      aria-label={item.label}
                    >
                      <Icon size={19} />
                    </button>
                  );
                })}
              </div>

              <div className="sidebar-footer">
                <button className="avatar-button" onClick={() => setCurrentView('avatar')} title="Avatar">
                  <span dangerouslySetInnerHTML={{ __html: renderAvatarSVG(state.shop.equipped, 40) }} />
                </button>
                <button className="nav-icon subtle" onClick={handleLogout} title="Exit Session" aria-label="Exit Session">
                  <LogOut size={17} />
                </button>
              </div>
            </aside>

            <section className="main-content">
              <header className="topbar">
                <div>
                  <span className="eyebrow">Ruto / {activeLabel}</span>
                  <h2>{activeLabel}</h2>
                </div>

                <div className="hud-cluster">
                  <div className="ambient-hud-pill">
                    <button
                      onClick={handleToggleAmbient}
                      className="hud-music-toggle"
                      title={ambientPlaying ? "Pause Background Music" : "Play Background Music"}
                    >
                      {ambientPlaying ? (
                        <span className="music-bars-pulsing">
                          <span className="bar" />
                          <span className="bar" />
                          <span className="bar" />
                        </span>
                      ) : (
                        <VolumeX size={14} />
                      )}
                    </button>
                    <span className="music-hud-label">Ambient Focus</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={ambientVolume}
                      onChange={handleVolumeChange}
                      className="hud-volume-slider"
                      title={`Volume: ${Math.round(ambientVolume * 100)}%`}
                    />
                  </div>
                  <button className="hud-pill" onClick={() => setCurrentView('focus')}>
                    <Flame size={14} fill="currentColor" />
                    {state.user.streak} days
                  </button>
                  <button className="hud-pill gold" onClick={() => setCurrentView('shop')}>
                    <Award size={14} />
                    {state.user.coins.toLocaleString()}
                  </button>
                  <div className="level-chip">
                    <span>Lv.{state.user.level}</span>
                    <div className="level-track">
                      <div style={{ width: `${xpPct}%` }} />
                    </div>
                  </div>
                </div>
              </header>

              <main className="page-container">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentView}
                    className="view-stage"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.22 }}
                  >
                    {renderView()}
                  </motion.div>
                </AnimatePresence>
              </main>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="toast-stack">
        <AnimatePresence>
          {toasts.map((toast) => {
            const type = toastTypes[toast.type] || toastTypes.purple;
            const Icon = type.icon;

            return (
              <motion.div
                key={toast.id}
                className={`toast ${type.className}`}
                initial={{ opacity: 0, x: 36, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 36, scale: 0.96 }}
              >
                <Icon size={16} />
                <span>{toast.msg}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
    };

    const onMouseOver = (e) => {
      const target = e.target;
      const isInteractive = target && typeof target.closest === 'function' && (
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.closest('button') ||
        target.closest('a') ||
        target.getAttribute('role') === 'button' ||
        target.tagName === 'INPUT' ||
        target.tagName === 'SELECT' ||
        target.tagName === 'TEXTAREA' ||
        (target.style && target.style.cursor === 'pointer')
      );
      
      if (isInteractive) {
        ringRef.current?.classList.add('hovered');
        dotRef.current?.classList.add('hovered');
      } else {
        ringRef.current?.classList.remove('hovered');
        dotRef.current?.classList.remove('hovered');
      }
    };

    let animationFrameId;
    const updateRingPosition = () => {
      const ease = 0.15; // interpolation factor
      ringX += (mouseX - 16 - ringX) * ease;
      ringY += (mouseY - 16 - ringY) * ease;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(updateRingPosition);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseover', onMouseOver);
    animationFrameId = requestAnimationFrame(updateRingPosition);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', onMouseOver);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="custom-cursor-wrapper" style={{ pointerEvents: 'none', position: 'fixed', inset: 0, zIndex: 99999 }}>
      <div
        ref={ringRef}
        className="custom-cursor-ring"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transform: 'translate3d(-100px, -100px, 0)',
          willChange: 'transform',
        }}
      />
      <div
        ref={dotRef}
        className="custom-cursor-dot"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transform: 'translate3d(-100px, -100px, 0)',
          willChange: 'transform',
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <MainApp />
      <CustomCursor />
    </StoreProvider>
  );
}
