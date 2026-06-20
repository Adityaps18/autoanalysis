/**
 * avatar.js — SVG-based avatar renderer with layered parts
 */

const Avatar = (() => {

  // Available parts catalog
  const parts = {
    hair: {
      hair_01: { name: 'Classic',     svg: `<ellipse cx="60" cy="28" rx="38" ry="20" fill="#1a0533"/><rect x="22" y="28" width="76" height="18" rx="4" fill="#1a0533"/>` },
      hair_02: { name: 'Purple Waves',svg: `<ellipse cx="60" cy="25" rx="40" ry="22" fill="#7C3AED"/><path d="M20 35 Q35 50 20 65 Q35 50 50 65 Q35 50 20 35" fill="#7C3AED"/>` },
      hair_03: { name: 'Golden Spikes',svg: `<rect x="25" y="15" width="70" height="22" rx="11" fill="#F59E0B"/><path d="M35 18 L40 10 L45 18" fill="#FCD34D"/><path d="M50 16 L55 8 L60 16" fill="#FCD34D"/><path d="M65 18 L70 10 L75 18" fill="#FCD34D"/>` },
      hair_04: { name: 'Long Dark',   svg: `<ellipse cx="60" cy="26" rx="38" ry="22" fill="#0f0920"/><rect x="18" y="30" width="12" height="60" rx="6" fill="#0f0920"/><rect x="90" y="30" width="12" height="60" rx="6" fill="#0f0920"/>` },
      hair_05: { name: 'Neon Cyan',   svg: `<ellipse cx="60" cy="24" rx="38" ry="22" fill="#22D3EE"/><rect x="22" y="25" width="76" height="20" rx="5" fill="#22D3EE"/><rect x="23" y="20" width="8" height="28" rx="4" fill="#67E8F9"/>` },
    },
    face: {
      face_01: { name: 'Default', svg: `<ellipse cx="60" cy="70" rx="32" ry="36" fill="#FDBCB4"/><circle cx="48" cy="66" r="4" fill="#1a0533"/><circle cx="72" cy="66" r="4" fill="#1a0533"/><circle cx="49" cy="65" r="1.5" fill="white"/><circle cx="73" cy="65" r="1.5" fill="white"/><path d="M50 82 Q60 90 70 82" stroke="#C17B7B" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="48" cy="78" rx="5" ry="3" fill="#F4A7A7" opacity="0.5"/><ellipse cx="72" cy="78" rx="5" ry="3" fill="#F4A7A7" opacity="0.5"/>` },
      face_02: { name: 'Cool',    svg: `<ellipse cx="60" cy="70" rx="32" ry="36" fill="#B8A9C9"/><rect x="40" y="62" width="20" height="7" rx="3" fill="#1a0533"/><rect x="62" y="62" width="20" height="7" rx="3" fill="#1a0533"/><path d="M50 82 Q60 88 70 82" stroke="#9B7FA8" stroke-width="2" fill="none" stroke-linecap="round"/>` },
      face_03: { name: 'Wink',    svg: `<ellipse cx="60" cy="70" rx="32" ry="36" fill="#FDBCB4"/><circle cx="48" cy="66" r="4" fill="#1a0533"/><path d="M65 64 Q72 61 79 64" stroke="#1a0533" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M50 83 Q60 91 70 83" stroke="#C17B7B" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="48" cy="78" rx="5" ry="3" fill="#F4A7A7" opacity="0.6"/>` },
    },
    outfit: {
      outfit_01: { name: 'Hoodie',  svg: `<path d="M20 130 L25 105 Q40 95 60 93 Q80 95 95 105 L100 130 Z" fill="#7C3AED"/><path d="M40 105 Q60 115 80 105 L78 130 L42 130 Z" fill="#4C1D95"/><text x="60" y="122" text-anchor="middle" font-size="12" fill="white">R</text>` },
      outfit_02: { name: 'Pink Tee',svg: `<path d="M25 130 L30 105 Q45 98 60 96 Q75 98 90 105 L95 130 Z" fill="#EC4899"/><path d="M30 105 L20 95 L30 90 L35 100" fill="#C4386A"/><path d="M90 105 L100 95 L90 90 L85 100" fill="#C4386A"/>` },
      outfit_03: { name: 'Jacket',  svg: `<path d="M20 130 L26 104 Q42 94 60 93 Q78 94 94 104 L100 130 Z" fill="#1E293B"/><path d="M45 93 L60 100 L75 93" stroke="#94A3B8" stroke-width="2" fill="none"/><rect x="56" y="105" width="8" height="25" rx="2" fill="#334155"/>` },
      outfit_04: { name: 'Cyber',   svg: `<path d="M20 130 L24 103 Q40 93 60 91 Q80 93 96 103 L100 130 Z" fill="#0f172a"/><path d="M20 103 L100 103" stroke="#22D3EE" stroke-width="1.5"/><rect x="42" y="106" width="36" height="24" rx="3" fill="#1e293b"/><line x1="55" y1="107" x2="55" y2="129" stroke="#22D3EE" stroke-width="0.8" opacity="0.5"/><line x1="65" y1="107" x2="65" y2="129" stroke="#22D3EE" stroke-width="0.8" opacity="0.5"/>` },
      outfit_05: { name: 'Galaxy',  svg: `<path d="M20 130 L25 105 Q40 95 60 93 Q80 95 95 105 L100 130 Z" fill="url(#galaxyGrad)"/><defs><linearGradient id="galaxyGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a0533"/><stop offset="50%" stop-color="#4C1D95"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient></defs><circle cx="35" cy="112" r="2" fill="#FCD34D" opacity="0.8"/><circle cx="75" cy="108" r="1.5" fill="#FCD34D" opacity="0.6"/><circle cx="55" cy="120" r="1" fill="white" opacity="0.7"/>` },
    },
    background: {
      bg_01: { name: 'Purple Glow', gradient: `<radialGradient id="bgGrad1" cx="50%" cy="60%" r="60%"><stop offset="0%" stop-color="#3D1F8F" stop-opacity="0.9"/><stop offset="100%" stop-color="#0D0B14"/></radialGradient>`, fill: 'url(#bgGrad1)' },
      bg_02: { name: 'Cyber',       gradient: `<radialGradient id="bgGrad2" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#0C4A6E" stop-opacity="0.9"/><stop offset="100%" stop-color="#0D0B14"/></radialGradient>`, fill: 'url(#bgGrad2)' },
      bg_03: { name: 'Sunset',      gradient: `<radialGradient id="bgGrad3" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#7F1D1D" stop-opacity="0.9"/><stop offset="100%" stop-color="#1a0533"/></radialGradient>`, fill: 'url(#bgGrad3)' },
      bg_04: { name: 'Emerald',     gradient: `<radialGradient id="bgGrad4" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#064E3B" stop-opacity="0.9"/><stop offset="100%" stop-color="#0D0B14"/></radialGradient>`, fill: 'url(#bgGrad4)' },
    },
    accessory: {
      acc_01: { name: 'Crown',      svg: `<polygon points="60,8 50,22 40,12 45,28 75,28 80,12 70,22" fill="#F59E0B" stroke="#FCD34D" stroke-width="1"/><circle cx="60" cy="9" r="4" fill="#EC4899"/><circle cx="41" cy="13" r="3" fill="#7C3AED"/><circle cx="79" cy="13" r="3" fill="#7C3AED"/>` },
      acc_02: { name: 'Glasses',    svg: `<rect x="36" y="62" width="17" height="12" rx="6" fill="none" stroke="#22D3EE" stroke-width="2.5"/><rect x="67" y="62" width="17" height="12" rx="6" fill="none" stroke="#22D3EE" stroke-width="2.5"/><line x1="53" y1="68" x2="67" y2="68" stroke="#22D3EE" stroke-width="2"/><line x1="22" y1="68" x2="36" y2="68" stroke="#22D3EE" stroke-width="2"/><line x1="84" y1="68" x2="98" y2="68" stroke="#22D3EE" stroke-width="2"/>` },
      acc_03: { name: 'Headphones', svg: `<path d="M28 65 Q28 35 60 35 Q92 35 92 65" fill="none" stroke="#7C3AED" stroke-width="5" stroke-linecap="round"/><rect x="22" y="63" width="12" height="20" rx="6" fill="#A855F7"/><rect x="86" y="63" width="12" height="20" rx="6" fill="#A855F7"/>` },
      acc_04: { name: 'Halo',       svg: `<ellipse cx="60" cy="10" rx="30" ry="8" fill="none" stroke="#FCD34D" stroke-width="3" opacity="0.9"/><line x1="55" y1="18" x2="50" y2="30" stroke="#FCD34D" stroke-width="2" opacity="0.4"/><line x1="65" y1="18" x2="70" y2="30" stroke="#FCD34D" stroke-width="2" opacity="0.4"/>` },
      acc_05: { name: 'Cat Ears',   svg: `<polygon points="28,30 20,10 40,25" fill="#EC4899"/><polygon points="30,28 23,14 38,24" fill="#F9A8D4"/><polygon points="92,30 100,10 80,25" fill="#EC4899"/><polygon points="90,28 97,14 82,24" fill="#F9A8D4"/>` },
    },
  };



  function renderMini(size = 60) {
    const s = Store.get();
    const eq = s.shop.equipped;
    return renderSVG(eq, size, size);
  }

  function renderFull(size = 200) {
    const s = Store.get();
    const eq = s.shop.equipped;
    return renderSVG(eq, size, size);
  }

  function renderSVG(eq, w, h) {
    const bg = eq.background && parts.background[eq.background];
    const hair = eq.hair && parts.hair[eq.hair];
    const face = eq.face && parts.face[eq.face];
    const outfit = eq.outfit && parts.outfit[eq.outfit];
    const acc = eq.accessory && parts.accessory[eq.accessory];

    const gradDefs = bg ? bg.gradient : `<radialGradient id="bgGrad1" cx="50%" cy="60%" r="60%"><stop offset="0%" stop-color="#3D1F8F" stop-opacity="0.9"/><stop offset="100%" stop-color="#0D0B14"/></radialGradient>`;
    const bgFill   = bg ? bg.fill : 'url(#bgGrad1)';

    return `
      <svg width="${w}" height="${h}" viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg">
        <defs>
          ${gradDefs}
          <linearGradient id="timerGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#7C3AED"/>
            <stop offset="100%" stop-color="#EC4899"/>
          </linearGradient>
        </defs>
        <!-- Background -->
        <rect width="120" height="150" rx="20" fill="${bgFill}"/>
        <!-- Body/Outfit -->
        ${outfit ? outfit.svg : `<path d="M22 130 L28 106 Q44 96 60 94 Q76 96 92 106 L98 130 Z" fill="#7C3AED"/>`}
        <!-- Hair (back) -->
        ${hair ? hair.svg : ''}
        <!-- Face -->
        ${face ? face.svg : `<ellipse cx="60" cy="70" rx="32" ry="36" fill="#FDBCB4"/>`}
        <!-- Accessory -->
        ${acc ? acc.svg : ''}
        <!-- Subtle shine -->
        <ellipse cx="50" cy="58" rx="6" ry="4" fill="white" opacity="0.08"/>
      </svg>
    `;
  }

  function render() {
    const el = document.getElementById('view-avatar');
    const s  = Store.get();
    const eq = s.shop.equipped;
    const xpProg = Gamification.getXPProgress();

    el.innerHTML = `
      <div class="avatar-page-layout">
        <!-- Left: Avatar preview -->
        <div class="avatar-preview-col anim-fade-in-up">
          <div class="card card-glow" style="text-align:center;padding:var(--space-8);background:linear-gradient(135deg,rgba(124,58,237,0.1),rgba(168,85,247,0.05));">
            <!-- Avatar display -->
            <div style="display:inline-block;position:relative;margin-bottom:var(--space-6);" class="anim-float" id="avatar-preview">
              ${renderFull(180)}
              <!-- Glow ring -->
              <div style="position:absolute;inset:-8px;border-radius:24px;background:radial-gradient(circle,rgba(124,58,237,0.2),transparent 70%);pointer-events:none;"></div>
            </div>

            <!-- User info -->
            <h2 style="margin-bottom:4px;">${s.user.name}</h2>
            <div style="color:var(--purple-400);font-size:0.9rem;margin-bottom:var(--space-4);">Level ${s.user.level} • ${s.stats.tasksCompleted} Tasks Done</div>

            <!-- XP Bar -->
            <div style="margin-bottom:var(--space-3);">
              <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted);margin-bottom:6px;">
                <span>Level ${s.user.level}</span>
                <span>${xpProg.current} / ${xpProg.needed} XP</span>
              </div>
              <div class="progress-bar" style="height:10px;">
                <div class="progress-fill" style="width:${xpProg.pct}%;"></div>
              </div>
            </div>

            <div style="display:flex;justify-content:center;gap:var(--space-4);margin-top:var(--space-4);">
              <div style="text-align:center;">
                <div style="font-size:1.4rem;font-weight:700;color:var(--orange-500);">🔥 ${s.user.streak}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Streak</div>
              </div>
              <div style="width:1px;background:var(--glass-border);"></div>
              <div style="text-align:center;">
                <div style="font-size:1.4rem;font-weight:700;color:var(--gold);">🪙 ${s.user.coins}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Coins</div>
              </div>
              <div style="width:1px;background:var(--glass-border);"></div>
              <div style="text-align:center;">
                <div style="font-size:1.4rem;font-weight:700;color:var(--cyan-400);">⚡ ${s.stats.totalXP}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Total XP</div>
              </div>
            </div>
          </div>

          <!-- Achievements -->
          <div class="card" style="margin-top:var(--space-5);">
            <h3 style="margin-bottom:var(--space-4);">Achievements</h3>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:var(--space-3);">
              ${s.achievements.map(a => `
                <div class="achievement ${a.unlocked ? '' : 'locked'}" title="${a.desc}">
                  <div class="achievement-icon" style="background:${a.unlocked ? 'rgba(124,58,237,0.18)' : 'rgba(255,255,255,0.04)'};">${a.icon}</div>
                  <div class="achievement-name">${a.name}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Right: Customization -->
        <div class="avatar-custom-col anim-fade-in-up delay-2">
          <div class="card">
            <h3 style="margin-bottom:var(--space-4);">Customize</h3>

            ${['hair','face','outfit','background','accessory'].map(slot => renderSlot(slot, eq, s)).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderSlot(slot, eq, s) {
    const slotParts = parts[slot];
    const equipped  = eq[slot];

    return `
      <div style="margin-bottom:var(--space-5);">
        <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:var(--space-3);">${slot}</div>
        <div style="display:flex;gap:var(--space-2);flex-wrap:wrap;">
          ${slot === 'accessory' ? `<div class="avatar-part-btn ${!equipped ? 'selected' : ''}" onclick="Avatar.equip('${slot}', null)" style="width:56px;height:56px;border-radius:var(--radius-md);background:var(--glass-bg);border:1px solid var(--glass-border);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.65rem;color:var(--text-muted);">None</div>` : ''}
          ${Object.entries(slotParts).map(([id, part]) => {
            const isOwned    = slot === 'hair' || slot === 'face' || slot === 'outfit' || slot === 'background' || (s.shop.owned.includes(id));
            const isEquipped = equipped === id;
            const preview    = slot === 'background'
              ? `<svg width="40" height="40" viewBox="0 0 120 150"><defs>${part.gradient}</defs><rect width="120" height="150" rx="12" fill="${part.fill}"/></svg>`
              : `<svg width="40" height="40" viewBox="0 0 120 150">${part.svg}</svg>`;
            return `
              <div
                class="avatar-part-btn"
                onclick="${isOwned ? `Avatar.equip('${slot}','${id}')` : `App.navigate('shop')`}"
                title="${part.name}"
                style="
                  width:56px;height:56px;
                  border-radius:var(--radius-md);
                  background:var(--bg-elevated);
                  border:2px solid ${isEquipped ? 'var(--purple-500)' : 'var(--glass-border)'};
                  display:flex;align-items:center;justify-content:center;
                  cursor:pointer;
                  transition:all 0.2s;
                  overflow:hidden;
                  position:relative;
                  box-shadow:${isEquipped ? 'var(--glow-purple)' : 'none'};
                  opacity:${isOwned ? 1 : 0.45};
                "
              >
                ${preview}
                ${!isOwned ? '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:1rem;">🔒</div>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function equip(slot, id) {
    const s = Store.get();
    s.shop.equipped[slot] = id;
    Store.save();
    // Re-render avatar preview
    const preview = document.getElementById('avatar-preview');
    if (preview) preview.innerHTML = renderFull(180);
    // Re-render sidebar mini avatar
    const miniEl = document.querySelector('.sidebar-avatar-mini');
    if (miniEl) miniEl.innerHTML = renderMini(40);
    // Re-render slots
    render();
    App.toast('✨ Avatar updated!', 'purple');
  }

  return { render, renderMini, renderFull, equip };
})();
