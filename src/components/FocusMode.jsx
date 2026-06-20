import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/StoreContext';
import { Play, Pause, RotateCcw, Volume2, VolumeX, SkipForward, Sparkles, Star } from 'lucide-react';

const FocusMode = () => {
  const { state, completeFocusSession } = useStore();
  const [activeTheme, setActiveTheme] = useState('space'); // 'space' | 'glacier' | 'grid'
  
  // Timer states
  const [sessionType, setSessionType] = useState('work'); // 'work' | 'break'
  const [customDuration, setCustomDuration] = useState(state.settings.pomoDuration);
  const [timeLeft, setTimeLeft] = useState(state.settings.pomoDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const timerRef = useRef(null);
  const audioContextRef = useRef(null);

  // Binaural Beat Player logic
  const [isPlayingBeat, setIsPlayingBeat] = useState(false);
  const [selectedBeat, setSelectedBeat] = useState('alpha'); // 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma'
  const [beatVolume, setBeatVolume] = useState(0.04);
  const beatOscLeftRef = useRef(null);
  const beatOscRightRef = useRef(null);
  const beatGainRef = useRef(null);

  const binauralBeats = {
    delta: { name: 'Delta Wave (4 Hz)', desc: 'Deep sleep, restoration & relief', left: 150, right: 154 },
    theta: { name: 'Theta Wave (6 Hz)', desc: 'Meditation, memory & dreams', left: 200, right: 206 },
    alpha: { name: 'Alpha Wave (10 Hz)', desc: 'Flow state, learning & relax', left: 220, right: 230 },
    beta: { name: 'Beta Wave (15 Hz)', desc: 'Alertness, cognition & study', left: 250, right: 265 },
    gamma: { name: 'Gamma Wave (40 Hz)', desc: 'Peak performance & creativity', left: 300, right: 340 }
  };

  const startBinauralBeat = (type) => {
    try {
      stopBinauralBeat();
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const beat = binauralBeats[type];

      // Create oscillators
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      
      // Create panners to map Left to left ear and Right to right ear
      const pannerL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const pannerR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      
      oscL.frequency.setValueAtTime(beat.left, ctx.currentTime);
      oscR.frequency.setValueAtTime(beat.right, ctx.currentTime);
      
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(beatVolume, ctx.currentTime);
      
      if (pannerL && pannerR) {
        pannerL.pan.setValueAtTime(-1, ctx.currentTime);
        pannerR.pan.setValueAtTime(1, ctx.currentTime);
        
        oscL.connect(pannerL);
        pannerL.connect(masterGain);
        
        oscR.connect(pannerR);
        pannerR.connect(masterGain);
      } else {
        // Fallback if stereo panner is not supported
        const merger = ctx.createChannelMerger(2);
        const gainL = ctx.createGain();
        const gainR = ctx.createGain();
        
        oscL.connect(gainL);
        gainL.connect(merger, 0, 0);
        
        oscR.connect(gainR);
        gainR.connect(merger, 0, 1);
        
        merger.connect(masterGain);
      }
      
      masterGain.connect(ctx.destination);
      
      oscL.start();
      oscR.start();
      
      beatOscLeftRef.current = oscL;
      beatOscRightRef.current = oscR;
      beatGainRef.current = masterGain;
      setIsPlayingBeat(true);
    } catch (e) {
      console.error('Failed to play binaural beats:', e);
    }
  };

  const stopBinauralBeat = () => {
    if (beatOscLeftRef.current) {
      try { beatOscLeftRef.current.stop(); } catch (e) {}
      beatOscLeftRef.current = null;
    }
    if (beatOscRightRef.current) {
      try { beatOscRightRef.current.stop(); } catch (e) {}
      beatOscRightRef.current = null;
    }
    if (beatGainRef.current) {
      try { beatGainRef.current.disconnect(); } catch (e) {}
      beatGainRef.current = null;
    }
    setIsPlayingBeat(false);
  };

  const handleToggleBeat = () => {
    if (isPlayingBeat) {
      stopBinauralBeat();
    } else {
      startBinauralBeat(selectedBeat);
    }
  };

  const handleChangeBeat = (type) => {
    setSelectedBeat(type);
    if (isPlayingBeat) {
      startBinauralBeat(type);
    }
  };

  const handleBeatVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setBeatVolume(vol);
    if (beatGainRef.current && audioContextRef.current) {
      beatGainRef.current.gain.setValueAtTime(vol, audioContextRef.current.currentTime);
    }
  };

  // Cleanup beat on unmount
  useEffect(() => {
    return () => {
      stopBinauralBeat();
    };
  }, []);

  const durationMax = sessionType === 'work' ? customDuration * 60 : state.settings.breakDuration * 60;
  const progressPct = Math.min(100, Math.round(((durationMax - timeLeft) / durationMax) * 100));

  // Synthesize soft focus sound
  const playSynthesizedTock = () => {
    if (!soundEnabled) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime); // tick sound
      
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
      console.warn('Audio tick error:', e);
    }
  };

  const playSynthesizedDone = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const playTone = (freq, time, dur) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + time);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + time);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + time + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + time);
        osc.stop(ctx.currentTime + time + dur);
      };
      playTone(523.25, 0, 0.3); // C5
      playTone(659.25, 0.15, 0.3); // E5
      playTone(783.99, 0.3, 0.5); // G5
    } catch (e) {
      console.warn('Audio done error:', e);
    }
  };

  // Timer loop
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            handleSessionComplete();
            return 0;
          }
          if (prev % 60 === 0) {
            playSynthesizedTock();
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isRunning, sessionType, soundEnabled]);

  const handleSessionComplete = () => {
    playSynthesizedDone();
    if (sessionType === 'work') {
      completeFocusSession(customDuration);
      // Switch to break
      setSessionType('break');
      setTimeLeft(state.settings.breakDuration * 60);
    } else {
      // Switch to work
      setSessionType('work');
      setTimeLeft(customDuration * 60);
    }
  };

  const handleToggle = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(durationMax);
  };

  const handleSkip = () => {
    setIsRunning(false);
    if (sessionType === 'work') {
      setSessionType('break');
      setTimeLeft(state.settings.breakDuration * 60);
    } else {
      setSessionType('work');
      setTimeLeft(state.settings.pomoDuration * 60);
    }
  };

  // Time Formatter
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Theme styling configurations
  const themes = {
    space: {
      name: 'Cosmic Nebula',
      bgGrad: 'radial-gradient(circle, rgba(168, 85, 247, 0.08) 0%, transparent 60%)',
      accent: 'var(--purple-400)',
      radialShadow: 'rgba(168, 85, 247, 0.3)'
    },
    glacier: {
      name: 'Arctic Glacier',
      bgGrad: 'radial-gradient(circle, rgba(34, 211, 238, 0.08) 0%, transparent 60%)',
      accent: 'var(--cyan-400)',
      radialShadow: 'rgba(34, 211, 238, 0.3)'
    },
    grid: {
      name: 'Solar Grid',
      bgGrad: 'radial-gradient(circle, rgba(245, 158, 11, 0.06) 0%, transparent 60%)',
      accent: 'var(--gold)',
      radialShadow: 'rgba(245, 158, 11, 0.3)'
    }
  };

  const currentTheme = themes[activeTheme];

  // Selection handler for dynamic timer duration
  const handleSelectDuration = (mins) => {
    setIsRunning(false);
    setCustomDuration(mins);
    setTimeLeft(mins * 60);
  };

  // Radial timer circle render values
  const radius = 56;
  const circum = 2 * Math.PI * radius;
  const offset = circum * (1 - (timeLeft / durationMax));

  return (
    <div className="anim-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '30px', maxWidth: '960px', margin: '0 auto' }}>
      
      {/* Focus Timer Main Plate - NASA Mission Control style */}
      <div
        className="glass-panel focus-player-card nasa-mission-console"
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: '36px',
          padding: '30px 42px',
          borderRadius: '999px',
          backgroundImage: currentTheme.bgGrad,
          position: 'relative',
          transition: 'all 0.5s',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: 'var(--shadow-float), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          minHeight: '260px',
          alignSelf: 'start',
          overflow: 'visible'
        }}
      >
        {/* Floating astronaut SVG illustration */}
        <svg
          className="floating-astronaut"
          width="80"
          height="100"
          viewBox="0 0 120 150"
          style={{
            position: 'absolute',
            left: '30px',
            top: '-50px',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: currentTheme.accent }}>
            {/* Helmet */}
            <rect x="35" y="30" width="50" height="42" rx="20" fill="rgba(2, 6, 12, 0.85)" />
            <path d="M42 45 c 5 -10, 31 -10, 36 0" strokeWidth="2.5" stroke="var(--cyan-400)" />
            {/* Body */}
            <rect x="42" y="72" width="36" height="38" rx="8" fill="rgba(2, 6, 12, 0.65)" />
            {/* Arms */}
            <path d="M30 82 q -12 -6, -8 -18" />
            <path d="M90 82 q 12 -6, 8 -18" />
            {/* Legs */}
            <path d="M48 110 v 18" />
            <path d="M72 110 v 18" />
            {/* Backpack */}
            <rect x="30" y="44" width="8" height="44" rx="2" fill="currentColor" opacity="0.7" />
            <rect x="82" y="44" width="8" height="44" rx="2" fill="currentColor" opacity="0.7" />
            {/* Oxygen Tube */}
            <path d="M34 88 q 6 12, 16 8" stroke="var(--purple-400)" strokeWidth="1.5" />
            {/* Visor shine */}
            <ellipse cx="60" cy="48" rx="16" ry="6" fill="rgba(255,255,255,0.12)" />
          </g>
        </svg>

        {/* Floating particles background inside timer card */}
        {activeTheme === 'space' && (
          <div style={{ position: 'absolute', inset: 0, opacity: 0.12, backgroundImage: 'radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)), radial-gradient(2px 2px at 40px 70px, #fff, rgba(0,0,0,0)), radial-gradient(3px 3px at 50px 160px, #ddd, rgba(0,0,0,0))', pointerEvents: 'none', borderRadius: 'inherit' }} />
        )}

        {/* Left column: Circular timer frame */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '142px', height: '142px', flexShrink: 0 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', border: '1.5px solid rgba(255,255,255,0.06)', boxShadow: 'inset 0 0 16px rgba(0,0,0,0.85)' }} />
          
          <svg width="142" height="142" viewBox="0 0 142 142" style={{ transform: 'rotate(-90deg)', zIndex: 1 }}>
            <circle cx="71" cy="71" r={radius} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="4" />
            <circle
              cx="71"
              cy="71"
              r={radius}
              fill="none"
              stroke={currentTheme.accent}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray={circum}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.5s linear', filter: `drop-shadow(0 0 8px ${currentTheme.radialShadow})` }}
            />
          </svg>
          
          <div style={{ position: 'absolute', zIndex: 2, textAlign: 'center' }}>
            <div 
              className="nixie-timer-display"
              style={{ 
                fontSize: '1.95rem', 
                fontWeight: 800, 
                fontFamily: 'monospace', 
                color: '#fff', 
                letterSpacing: '1px', 
                lineHeight: 1,
                textShadow: `0 0 10px ${currentTheme.radialShadow}, 0 0 20px ${currentTheme.radialShadow}`
              }}
            >
              {formatTime(timeLeft)}
            </div>
            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 800, marginTop: '4px', display: 'block' }}>
              {sessionType === 'work' ? 'T-MINUS' : 'RECOVERY'}
            </span>
          </div>
        </div>

        {/* Right column: Space controls, duration presets, slider, seek slider, telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, zIndex: 1, minWidth: 0 }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', marginBottom: '2px' }}>
            <span style={{ fontSize: '0.68rem', color: currentTheme.accent, letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 800 }}>
              {sessionType === 'work' ? '🚀 MISSION ORBIT' : '☕ STATION DOCK'}
            </span>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
              STREAK: {state.user.streak}D
            </span>
          </div>
          
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '2px 0 10px 0', textTransform: 'none', letterSpacing: 'normal', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {sessionType === 'work' ? 'Deep Space Focus' : 'Station Break'}
          </h2>

          {/* Presets and Custom Duration Selector */}
          {sessionType === 'work' && (
            <>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
                {[15, 25, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => handleSelectDuration(mins)}
                    className="btn"
                    style={{
                      padding: '4px 10px',
                      fontSize: '0.7rem',
                      minHeight: '26px',
                      borderRadius: '4px',
                      background: customDuration === mins ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.45)',
                      border: customDuration === mins ? `1.5px solid ${currentTheme.accent}` : '1px solid rgba(255, 255, 255, 0.08)',
                      color: customDuration === mins ? 'var(--text-primary)' : 'var(--text-muted)',
                      boxShadow: customDuration === mins ? `0 0 8px ${currentTheme.radialShadow}` : 'none',
                      transition: 'all 0.18s ease',
                      cursor: 'pointer'
                    }}
                  >
                    T-{mins}M
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.04em' }}>
                  Adjust Grid:
                </span>
                <input
                  type="range"
                  min="1"
                  max="120"
                  value={customDuration}
                  onChange={(e) => handleSelectDuration(parseInt(e.target.value))}
                  className="hud-volume-slider"
                  style={{ flex: 1, height: '3px' }}
                  title={`Focus: ${customDuration} mins`}
                />
                <span style={{ fontSize: '0.74rem', color: currentTheme.accent, fontWeight: 700, minWidth: '32px', textAlign: 'right', fontFamily: 'monospace' }}>
                  {customDuration}m
                </span>
              </div>
            </>
          )}

          {/* Seek progress slider */}
          <div style={{ width: '100%', position: 'relative', marginBottom: '4px' }}>
            <div style={{ height: '4px', width: '100%', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', position: 'relative' }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: `${progressPct}%`, 
                  background: currentTheme.accent, 
                  borderRadius: '2px', 
                  position: 'relative',
                  boxShadow: `0 0 8px ${currentTheme.radialShadow}`,
                  transition: 'width 0.3s ease-out'
                }} 
              >
                <div 
                  style={{ 
                    position: 'absolute', 
                    right: '-4px', 
                    top: '-3px', 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    background: '#fff', 
                    boxShadow: `0 0 8px ${currentTheme.radialShadow}, 0 2px 4px rgba(0,0,0,0.5)`,
                    border: `1.5px solid ${currentTheme.accent}`
                  }} 
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 500, fontFamily: 'monospace' }}>
              <span>{formatTime(durationMax - timeLeft)}</span>
              <span>{formatTime(durationMax)}</span>
            </div>
          </div>

          {/* NASA cockpit command buttons */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', width: '100%', justifyContent: 'center', marginTop: '4px' }}>
            {/* ABORT / HOLD */}
            <button 
              className="btn btn-ghost" 
              style={{ borderRadius: '4px', padding: '6px 12px', minHeight: 'auto', border: '1px solid rgba(255, 95, 115, 0.2)', color: 'var(--red-400)', fontSize: '0.72rem', letterSpacing: '0.05em' }} 
              onClick={handleReset} 
              title="Abort Session"
            >
              ABORT
            </button>

            {/* IGNITION (PLAY/PAUSE) */}
            <button
              onClick={handleToggle}
              className="btn"
              style={{
                padding: '6px 16px',
                borderRadius: '6px',
                background: isRunning ? 'rgba(255, 159, 74, 0.15)' : 'rgba(53, 212, 154, 0.15)',
                border: isRunning ? '1.5px solid var(--orange-500)' : '1.5px solid var(--emerald)',
                color: isRunning ? 'var(--orange-500)' : 'var(--emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                minHeight: 'auto',
                fontSize: '0.74rem',
                letterSpacing: '0.08em',
                fontWeight: 800,
                boxShadow: isRunning ? '0 0 10px rgba(255, 159, 74, 0.25)' : '0 0 10px rgba(53, 212, 154, 0.25)',
                transition: 'all 0.18s ease'
              }}
              title={isRunning ? 'Hold Mission' : 'Ignition Start'}
            >
              {isRunning ? 'HOLD' : 'IGNITION'}
            </button>

            {/* ORBIT SHIFT (SKIP) */}
            <button 
              className="btn btn-ghost" 
              style={{ borderRadius: '4px', padding: '6px 12px', minHeight: 'auto', border: '1px solid rgba(110, 231, 249, 0.2)', color: 'var(--cyan-400)', fontSize: '0.72rem', letterSpacing: '0.05em' }} 
              onClick={handleSkip} 
              title="Shift Orbit"
            >
              SHIFT
            </button>
          </div>

        </div>

      </div>

      {/* Themes & Settings Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Environment themes selector */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '0.9rem', marginBottom: '14px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>Themes</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {Object.entries(themes).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setActiveTheme(key)}
                className="btn"
                style={{
                  justifyContent: 'space-between',
                  background: activeTheme === key ? 'rgba(255,255,255,0.04)' : 'transparent',
                  border: activeTheme === key ? '1px solid rgba(255,255,255,0.14)' : '1px solid transparent',
                  color: activeTheme === key ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontSize: '0.82rem',
                  padding: '10px 14px'
                }}
              >
                <span>{val.name}</span>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: val.accent }} />
              </button>
            ))}
          </div>
        </div>

        {/* Binaural Beats Player */}
        <div className="glass-panel" style={{ border: '1.5px solid rgba(168, 85, 247, 0.25)' }}>
          <h3 style={{ fontSize: '0.9rem', marginBottom: '14px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={14} style={{ color: 'var(--purple-400)' }} /> Binaural Beats
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              onClick={handleToggleBeat}
              className="btn btn-primary btn-sm w-full"
              style={{
                background: isPlayingBeat ? 'var(--red-500)' : 'var(--grad-purple)',
                boxShadow: isPlayingBeat ? '0 0 14px rgba(255, 95, 115, 0.3)' : 'var(--glow-purple)',
                color: isPlayingBeat ? '#fff' : '#021018',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                minHeight: '38px'
              }}
            >
              {isPlayingBeat ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
              {isPlayingBeat ? 'Pause Wave' : 'Play Focus Wave'}
            </button>

            {isPlayingBeat && (
              <div className="binaural-visualizer-wave">
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="wave-bar"
                    style={{
                      animationDelay: `${-0.08 * (i % 9)}s`,
                      animationDuration: `${0.5 + (i % 6) * 0.12}s`,
                    }}
                  />
                ))}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0 8px 0', padding: '0 4px' }}>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold' }}>Volume</span>
              <input
                type="range"
                min="0"
                max="0.20"
                step="0.01"
                value={beatVolume}
                onChange={handleBeatVolumeChange}
                className="hud-volume-slider"
                style={{ flex: 1 }}
                title={`Volume: ${Math.round(beatVolume * 500)}%`}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
              {Object.entries(binauralBeats).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => handleChangeBeat(key)}
                  className="btn btn-ghost"
                  style={{
                    justifyContent: 'flex-start',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    background: selectedBeat === key ? 'rgba(168, 85, 247, 0.08)' : 'transparent',
                    borderColor: selectedBeat === key ? 'rgba(168, 85, 247, 0.35)' : 'rgba(255, 255, 255, 0.05)',
                    color: selectedBeat === key ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontSize: '0.8rem',
                    padding: '8px 12px',
                    textAlign: 'left',
                    minHeight: 'auto',
                    gap: '2px',
                    width: '100%'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <strong style={{ textTransform: 'none', fontFamily: 'inherit' }}>{val.name}</strong>
                    {selectedBeat === key && <Star size={10} fill="currentColor" style={{ color: 'var(--purple-400)' }} />}
                  </div>
                  <span style={{ fontSize: '0.66rem', color: 'var(--text-secondary)', textTransform: 'none', fontWeight: 'normal' }}>{val.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ambient Settings */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '0.9rem', marginBottom: '14px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>Audio</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.85rem' }}>
                <div>Metronome Tick</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Synthesizes ticking sounds on the minute</div>
              </div>
              
              <button
                className="btn btn-ghost"
                style={{ padding: '8px', borderRadius: '50%' }}
                onClick={() => setSoundEnabled(!soundEnabled)}
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>
          </div>
        </div>

        {/* Focus Mode Stats card */}
        <div className="glass-panel" style={{ border: '1.5px solid rgba(34, 211, 238, 0.25)', background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.05), transparent)' }}>
          <h3 style={{ fontSize: '0.92rem', marginBottom: '10px', color: 'var(--cyan-300)' }}>Daily Stat</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Focus Sessions:</span>
              <span style={{ fontWeight: 700 }}>{state.stats.focusSessions} completed</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Focus Minutes:</span>
              <span style={{ fontWeight: 700 }}>{state.stats.focusMinutes} mins</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Focus Rewards:</span>
              <span style={{ color: 'var(--gold-light)', fontWeight: 700 }}>+8 🪙 · +20xp per session</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default FocusMode;
