import React, { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Sparkles, Check, ShoppingBag, Eye, User, Palette } from 'lucide-react';

// Color Options lists
export const skinColors = [
  { name: 'Fair Peach', val: '#ffd1c4' },
  { name: 'Warm Gold', val: '#f8c39d' },
  { name: 'Bronze', val: '#df9e73' },
  { name: 'Deep Copper', val: '#b56d3c' },
  { name: 'Espresso', val: '#633718' },
  { name: 'Cyber Blue', val: '#1e293b' }
];

export const hairColors = [
  { name: 'Obsidian', val: '#120c1f' },
  { name: 'Platinum', val: '#cbd5e1' },
  { name: 'Nebula Purple', val: '#a855f7' },
  { name: 'Neon Cyan', val: '#22d3ee' },
  { name: 'Solar Orange', val: '#f97316' },
  { name: 'Cherry Red', val: '#ef4444' }
];

export const outfitColors = [
  { name: 'Command Indigo', val: '#4c1d95' },
  { name: 'Glacier White', val: '#f8fafc' },
  { name: 'Stealth Onyx', val: '#0f172a' },
  { name: 'Nova Pink', val: '#ec4899' },
  { name: 'Emerald Sage', val: '#10b981' }
];

export const avatarCatalog = {
  hair: {
    hair_01: { name: 'Classic Crop', price: 0, svg: (col) => `<ellipse cx="60" cy="35" rx="36" ry="18" fill="${col}"/><rect x="24" y="32" width="72" height="15" rx="4" fill="${col}"/>` },
    hair_02: { name: 'Wavy Layered', price: 80, svg: (col) => `<path d="M22 45 Q16 28 35 22 Q60 16 85 22 Q104 28 98 45 Q104 60 96 85 Q92 50 80 40 Q60 35 40 40 Q28 50 24 85 Q16 60 22 45" fill="${col}"/>` },
    hair_03: { name: 'Solar Spikes', price: 120, svg: (col) => `<path d="M25 35 L30 18 L38 25 L46 15 L54 25 L62 12 L70 25 L78 15 L86 28 L95 20 L94 40 L26 40 Z" fill="${col}"/>` },
    hair_04: { name: 'Sleek Ponytail', price: 100, svg: (col) => `<ellipse cx="60" cy="35" rx="34" ry="16" fill="${col}"/><path d="M92 35 Q110 40 102 75 Q94 80 88 55 Z" fill="${col}"/>` },
    hair_05: { name: 'Cyber Fade', price: 150, svg: (col) => `<rect x="26" y="28" width="68" height="18" rx="6" fill="${col}"/><path d="M30 46 L90 46 L82 35 L38 35 Z" fill="${col}" opacity="0.8"/><rect x="25" y="46" width="70" height="4" fill="#64748b" opacity="0.3"/>` },
    hair_06: { name: 'Afro Puffs', price: 110, svg: (col) => `<circle cx="34" cy="30" r="16" fill="${col}"/><circle cx="86" cy="30" r="16" fill="${col}"/><ellipse cx="60" cy="36" rx="30" ry="14" fill="${col}"/>` }
  },
  face: {
    face_01: { name: 'Optimistic', price: 0, svg: (skin, eyes = 'happy') => `
      <ellipse cx="60" cy="72" rx="28" ry="32" fill="${skin}"/>
      <circle cx="50" cy="68" r="3.5" fill="#0c0915"/>
      <circle cx="70" cy="68" r="3.5" fill="#0c0915"/>
      <circle cx="51" cy="67" r="1" fill="#fff"/>
      <circle cx="71" cy="67" r="1" fill="#fff"/>
      <path d="M52 84 Q60 91 68 84" stroke="#c07878" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="48" cy="78" rx="4" ry="2.5" fill="#f43f5e" opacity="0.35"/>
      <ellipse cx="72" cy="78" rx="4" ry="2.5" fill="#f43f5e" opacity="0.35"/>
    ` },
    face_02: { name: 'Intrepid', price: 90, svg: (skin) => `
      <ellipse cx="60" cy="72" rx="28" ry="32" fill="${skin}"/>
      <path d="M44 65 Q50 63 56 66" stroke="#0c0915" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M76 65 Q70 63 64 66" stroke="#0c0915" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <rect x="46" y="68" width="10" height="5" rx="2.5" fill="#0c0915"/>
      <rect x="64" y="68" width="10" height="5" rx="2.5" fill="#0c0915"/>
      <path d="M52 86 Q60 82 68 86" stroke="#c07878" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ` },
    face_03: { name: 'Playful Wink', price: 100, svg: (skin) => `
      <ellipse cx="60" cy="72" rx="28" ry="32" fill="${skin}"/>
      <circle cx="48" cy="68" r="3.5" fill="#0c0915"/>
      <path d="M66 68 Q72 63 76 69" stroke="#0c0915" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M52 84 Q60 92 68 84" stroke="#c07878" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="48" cy="78" rx="4" ry="2.5" fill="#f43f5e" opacity="0.4"/>
    ` }
  },
  outfit: {
    outfit_01: { name: 'Space Hoodie', price: 0, svg: (col) => `
      <path d="M24 130 L30 108 Q44 94 60 94 Q76 94 90 108 L96 130 Z" fill="${col}"/>
      <path d="M42 108 Q60 120 78 108 L76 130 L44 130 Z" fill="#1e1b4b"/>
      <rect x="58" y="112" width="4" height="18" rx="1" fill="#cbd5e1"/>
      <circle cx="60" cy="110" r="3" fill="#3b82f6"/>
    ` },
    outfit_02: { name: 'Techwear Jacket', price: 100, svg: (col) => `
      <path d="M24 130 L28 106 Q44 96 60 94 Q76 96 92 106 L96 130 Z" fill="${col}"/>
      <path d="M48 94 L60 106 L72 94" stroke="#0f172a" stroke-width="4" fill="none"/>
      <rect x="34" y="110" width="12" height="15" rx="2" fill="#0f172a" opacity="0.8"/>
      <rect x="74" y="110" width="12" height="15" rx="2" fill="#0f172a" opacity="0.8"/>
      <line x1="30" y1="104" x2="42" y2="128" stroke="#10b981" stroke-width="2"/>
      <line x1="90" y1="104" x2="78" y2="128" stroke="#10b981" stroke-width="2"/>
    ` },
    outfit_03: { name: 'Puffer Coat', price: 160, svg: (col) => `
      <path d="M22 130 L26 104 Q44 90 60 90 Q76 90 94 104 L98 130 Z" fill="${col}"/>
      <path d="M22 120 Q60 115 98 120" stroke="#000" stroke-width="2" fill="none" opacity="0.2"/>
      <path d="M24 108 Q60 102 96 108" stroke="#000" stroke-width="2" fill="none" opacity="0.2"/>
      <path d="M44 90 L44 130 M76 90 L76 130" stroke="#000" stroke-width="2" fill="none" opacity="0.15"/>
    ` },
    outfit_04: { name: 'Cyber Exosuit', price: 200, svg: (col) => `
      <path d="M24 130 L28 106 Q44 94 60 94 Q76 94 92 106 L96 130 Z" fill="#0f172a"/>
      <path d="M40 102 L80 102 L70 128 L50 128 Z" fill="${col}"/>
      <circle cx="60" cy="115" r="5" fill="#22d3ee" style="filter:drop-shadow(0 0 4px #22d3ee)"/>
      <line x1="40" y1="102" x2="55" y2="115" stroke="#22d3ee" stroke-width="1.5"/>
      <line x1="80" y1="102" x2="65" y2="115" stroke="#22d3ee" stroke-width="1.5"/>
    ` },
    outfit_05: { name: 'Cosmic Robe', price: 180, svg: (col) => `
      <path d="M24 130 L28 106 Q44 94 60 94 Q76 94 92 106 L96 130 Z" fill="${col}"/>
      <path d="M50 94 L60 114 L70 94" fill="#f59e0b"/>
      <circle cx="60" cy="122" r="3" fill="#fff" opacity="0.8"/>
      <polygon points="60,105 62,110 67,110 63,113 65,118 60,115 55,118 57,113 53,110 58,110" fill="#fcd34d"/>
    ` }
  },
  accessory: {
    acc_01: { name: 'Star Crown', price: 130, svg: () => `<polygon points="60,15 52,30 42,20 46,36 74,36 78,20 68,30" fill="#f59e0b" stroke="#fcd34d" stroke-width="1.5"/><circle cx="60" cy="16" r="4.5" fill="#ec4899"/><circle cx="42" cy="20" r="3" fill="#a855f7"/><circle cx="78" cy="20" r="3" fill="#a855f7"/>` },
    acc_02: { name: 'Cyber Visor', price: 150, svg: () => `<rect x="36" y="60" width="48" height="14" rx="4" fill="rgba(34, 211, 238, 0.45)" stroke="#22d3ee" stroke-width="2" style="filter:drop-shadow(0 0 4px #22d3ee)"/><line x1="36" y1="67" x2="84" y2="67" stroke="#fff" stroke-width="1" opacity="0.8"/>` },
    acc_03: { name: 'Neon Headset', price: 100, svg: () => `<path d="M30 65 Q30 32 60 32 Q90 32 90 65" fill="none" stroke="#a855f7" stroke-width="5" stroke-linecap="round"/><rect x="23" y="62" width="10" height="22" rx="5" fill="#c084fc"/><rect x="87" y="62" width="10" height="22" rx="5" fill="#c084fc"/><circle cx="28" cy="73" r="2" fill="#fff"/><circle cx="92" cy="73" r="2" fill="#fff"/>` },
    acc_04: { name: 'Glowing Halo', price: 160, svg: () => `<ellipse cx="60" cy="18" rx="26" ry="7" fill="none" stroke="#fcd34d" stroke-width="3" style="filter:drop-shadow(0 0 6px #f59e0b)"/><line x1="56" y1="25" x2="52" y2="35" stroke="#fcd34d" stroke-width="1.5" opacity="0.3"/><line x1="64" y1="25" x2="68" y2="35" stroke="#fcd34d" stroke-width="1.5" opacity="0.3"/>` },
    acc_05: { name: 'Space Visor Helmet', price: 250, svg: () => `<circle cx="60" cy="70" r="44" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="3" style="backdrop-filter:blur(1px);"/><path d="M26 80 A34 34 0 0 1 94 80 Z" fill="rgba(34, 211, 238, 0.15)" stroke="#22d3ee" stroke-width="1" style="filter:drop-shadow(0 0 5px rgba(34, 211, 238, 0.4))"/>` }
  },
  background: {
    bg_01: { name: 'Orion Nebula', price: 0, gradient: `<radialGradient id="avGrad1" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#3b1f8f"/><stop offset="100%" stop-color="#090514"/></radialGradient>`, fill: 'url(#avGrad1)' },
    bg_02: { name: 'Solaris Nova', price: 90, gradient: `<radialGradient id="avGrad2" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#0a030f"/></radialGradient>`, fill: 'url(#avGrad2)' },
    bg_03: { name: 'Aurora Core', price: 120, gradient: `<radialGradient id="avGrad3" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#064e3b"/><stop offset="100%" stop-color="#05081c"/></radialGradient>`, fill: 'url(#avGrad3)' },
    bg_04: { name: 'Deep Abyss', price: 80, gradient: `<radialGradient id="avGrad4" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/></radialGradient>`, fill: 'url(#avGrad4)' },
    bg_05: { name: 'Void Matrix', price: 140, gradient: `<linearGradient id="avGrad5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#311042"/></linearGradient>`, fill: 'url(#avGrad5)', grid: true }
  }
};

export const renderAvatarSVG = (eq, size = 150) => {
  const bg = eq.background && avatarCatalog.background[eq.background] || avatarCatalog.background.bg_01;
  const hair = eq.hair && avatarCatalog.hair[eq.hair] || avatarCatalog.hair.hair_01;
  const face = eq.face && avatarCatalog.face[eq.face] || avatarCatalog.face.face_01;
  const outfit = eq.outfit && avatarCatalog.outfit[eq.outfit] || avatarCatalog.outfit.outfit_01;
  const acc = eq.accessory && avatarCatalog.accessory[eq.accessory];

  const skinVal = eq.skinColor || skinColors[0].val;
  const hairVal = eq.hairColor || hairColors[0].val;
  const outfitVal = eq.outfitColor || outfitColors[0].val;

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" style="border-radius:24px;overflow:hidden;display:block;">
      <defs>
        ${bg.gradient}
      </defs>
      <!-- Background Card -->
      <rect width="120" height="150" fill="${bg.fill}"/>
      ${bg.grid ? `
        <line x1="0" y1="30" x2="120" y2="30" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
        <line x1="0" y1="60" x2="120" y2="60" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
        <line x1="0" y1="90" x2="120" y2="90" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
        <line x1="0" y1="120" x2="120" y2="120" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
        <line x1="30" y1="0" x2="30" y2="150" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
        <line x1="60" y1="0" x2="60" y2="150" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
        <line x1="90" y1="0" x2="90" y2="150" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
      ` : ''}

      <!-- Body / Skin Base -->
      <path d="M38 128 L44 100 Q60 98 76 100 L82 128 Z" fill="${skinVal}"/>

      <!-- Outfit Layer -->
      ${outfit.svg(outfitVal)}

      <!-- Hair Back Layer -->
      ${hair.svg(hairVal)}

      <!-- Face Expressions Layer -->
      ${face.svg(skinVal)}

      <!-- Accessories Top Layer -->
      ${acc ? acc.svg() : ''}

      <!-- Highlights -->
      <ellipse cx="60" cy="54" rx="10" ry="6" fill="#fff" opacity="0.05"/>
    </svg>
  `;
};

const AvatarCustomizer = () => {
  const { state, buyItem, equipItem } = useStore();
  const [activeTab, setActiveTab] = useState('hair');

  const eq = state.shop.equipped;
  const owned = state.shop.owned;
  const coins = state.user.coins;

  // Selected item modifiers
  const skinColor = eq.skinColor || skinColors[0].val;
  const hairColor = eq.hairColor || hairColors[0].val;
  const outfitColor = eq.outfitColor || outfitColors[0].val;

  const tabs = [
    { id: 'hair', label: '💇 HairStyle' },
    { id: 'face', label: '表情 Expression' },
    { id: 'outfit', label: '👕 Clothes' },
    { id: 'accessory', label: '🕶️ Visor/Props' },
    { id: 'background', label: '🌌 Card Theme' }
  ];

  const handleEquip = (slot, id) => {
    equipItem(slot, id);
  };

  const handleColorChange = (slot, val) => {
    equipItem(slot, val);
  };

  const handlePurchase = (slot, id, price) => {
    const success = buyItem(id, slot, price);
    if (success) {
      equipItem(slot, id);
    }
  };

  return (
    <div className="glass-panel anim-fade-in" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '30px', padding: '30px' }}>
      
      {/* Left preview card */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', borderRight: '1px solid var(--glass-border)', paddingRight: '30px' }}>
        <div style={{ position: 'relative' }}>
          <div dangerouslySetInnerHTML={{ __html: renderAvatarSVG(eq, 240) }} style={{ filter: 'drop-shadow(0 15px 35px rgba(0,0,0,0.6))' }} />
          <div style={{ position: 'absolute', inset: '-10px', borderRadius: '32px', background: 'radial-gradient(circle, rgba(168,85,247,0.18), transparent 75%)', pointerEvents: 'none' }} />
        </div>

        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.4rem' }}>{state.user.name}</h2>
          <div style={{ fontSize: '0.82rem', color: 'var(--purple-300)', fontWeight: 600, marginTop: '4px' }}>
            Level {state.user.level} Quest Challenger
          </div>
        </div>

        {/* Dynamic Coin Counter */}
        <div style={{ display: 'flex', gap: '15px', width: '100%', justifyContent: 'center' }}>
          <div className="badge badge-gold" style={{ padding: '8px 16px', fontSize: '0.8rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
            <span>🪙</span> {coins.toLocaleString()} Coins
          </div>
        </div>

        {/* Global Color Pickers */}
        <div style={{ width: '100%', marginTop: '10px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            
            {/* Skin Tone */}
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Skin Tint</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {skinColors.map(c => (
                  <button
                    key={c.name}
                    onClick={() => handleColorChange('skinColor', c.val)}
                    style={{ width: '22px', height: '22px', borderRadius: '50%', background: c.val, border: skinColor === c.val ? '2px solid #22d3ee' : '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', outline: 'none' }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Hair Color */}
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Hair Dye</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {hairColors.map(c => (
                  <button
                    key={c.name}
                    onClick={() => handleColorChange('hairColor', c.val)}
                    style={{ width: '22px', height: '22px', borderRadius: '50%', background: c.val, border: hairColor === c.val ? '2px solid #22d3ee' : '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', outline: 'none' }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Outfit Color */}
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Outfit Fabric</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {outfitColors.map(c => (
                  <button
                    key={c.name}
                    onClick={() => handleColorChange('outfitColor', c.val)}
                    style={{ width: '22px', height: '22px', borderRadius: '50%', background: c.val, border: outfitColor === c.val ? '2px solid #22d3ee' : '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', outline: 'none' }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Right slot selector */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Tab Headers */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px', gap: '8px', flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="btn"
              style={{
                background: activeTab === t.id ? 'var(--grad-purple)' : 'transparent',
                color: activeTab === t.id ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.82rem',
                padding: '6px 16px',
                border: activeTab === t.id ? 'none' : '1px solid transparent'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Panel */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '16px', maxHeight: '380px', overflowY: 'auto', paddingRight: '8px' }}>
          
          {/* accessory slot None option */}
          {activeTab === 'accessory' && (
            <div
              onClick={() => handleEquip('accessory', null)}
              style={{
                borderRadius: '16px',
                background: !eq.accessory ? 'rgba(168, 85, 247, 0.12)' : 'var(--bg-elevated)',
                border: !eq.accessory ? '2px solid var(--purple-500)' : '1px solid var(--glass-border)',
                height: '120px',
                display: 'flex',
                alignDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                textAlign: 'center',
                fontSize: '0.82rem',
                color: !eq.accessory ? 'var(--purple-300)' : 'var(--text-muted)'
              }}
            >
              <span>None</span>
            </div>
          )}

          {Object.entries(avatarCatalog[activeTab] || {}).map(([id, item]) => {
            const isOwned = item.price === 0 || owned.includes(id);
            const isEquipped = eq[activeTab] === id;
            
            // Build temporary rendering values
            let svgPreview = '';
            if (activeTab === 'background') {
              svgPreview = `<svg width="70" height="70" viewBox="0 0 120 150" style="border-radius:12px;display:block;"><defs>${item.gradient}</defs><rect width="120" height="150" fill="${item.fill}"/></svg>`;
            } else if (activeTab === 'hair') {
              svgPreview = `<svg width="70" height="70" viewBox="0 0 120 150" style="border-radius:12px;display:block;"><defs>${avatarCatalog.background.bg_01.gradient}</defs><rect width="120" height="150" fill="url(#avGrad1)"/>${item.svg(hairColor)}</svg>`;
            } else if (activeTab === 'face') {
              svgPreview = `<svg width="70" height="70" viewBox="0 0 120 150" style="border-radius:12px;display:block;"><defs>${avatarCatalog.background.bg_01.gradient}</defs><rect width="120" height="150" fill="url(#avGrad1)"/>${item.svg(skinColor)}</svg>`;
            } else if (activeTab === 'outfit') {
              svgPreview = `<svg width="70" height="70" viewBox="0 0 120 150" style="border-radius:12px;display:block;"><defs>${avatarCatalog.background.bg_01.gradient}</defs><rect width="120" height="150" fill="url(#avGrad1)"/>${item.svg(outfitColor)}</svg>`;
            } else if (activeTab === 'accessory') {
              svgPreview = `<svg width="70" height="70" viewBox="0 0 120 150" style="border-radius:12px;display:block;"><defs>${avatarCatalog.background.bg_01.gradient}</defs><rect width="120" height="150" fill="url(#avGrad1)"/>${item.svg()}</svg>`;
            }

            return (
              <div
                key={id}
                style={{
                  borderRadius: '16px',
                  background: isEquipped ? 'rgba(168, 85, 247, 0.08)' : 'var(--bg-elevated)',
                  border: isEquipped ? '2px solid var(--purple-500)' : '1.5px solid var(--glass-border)',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.2s',
                  boxShadow: isEquipped ? 'var(--glow-purple)' : 'none',
                }}
                onClick={() => isOwned ? handleEquip(activeTab, id) : null}
              >
                {/* SVG display */}
                <div dangerouslySetInnerHTML={{ __html: svgPreview }} style={{ opacity: isOwned ? 1 : 0.45 }} />

                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                  {item.name}
                </div>

                {/* Purchase Button / Equipt Badge */}
                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  {isOwned ? (
                    isEquipped ? (
                      <span className="badge badge-purple" style={{ fontSize: '0.62rem', gap: '3px' }}><Check size={8} /> Equipped</span>
                    ) : (
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Owned</span>
                    )
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePurchase(activeTab, id, item.price);
                      }}
                      className="btn btn-primary"
                      style={{
                        padding: '4px 8px',
                        fontSize: '0.65rem',
                        display: 'flex',
                        gap: '4px',
                        width: '100%',
                        borderRadius: '8px',
                        background: coins >= item.price ? 'var(--grad-gold)' : 'rgba(255,255,255,0.05)',
                        boxShadow: coins >= item.price ? 'var(--glow-gold)' : 'none',
                        color: coins >= item.price ? '#fff' : 'var(--text-muted)'
                      }}
                      disabled={coins < item.price}
                    >
                      <ShoppingBag size={10} />
                      {item.price}🪙
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AvatarCustomizer;
