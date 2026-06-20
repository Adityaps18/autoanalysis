/**
 * shop.js — Ruto Coin Shop with rarity tiers and purchase system
 */

const Shop = (() => {
  let activeTab = 'all';

  const ITEMS = [
    // Clothing
    { id: 'outfit_02', name: 'Pink T-Shirt', cat: 'clothing', slot: 'outfit', price: 80,  rarity: 'common',    emoji: '👕', desc: 'A vibrant pink tee for casual days' },
    { id: 'outfit_03', name: 'Night Jacket', cat: 'clothing', slot: 'outfit', price: 200, rarity: 'rare',      emoji: '🧥', desc: 'Dark tactical jacket with blue accents' },
    { id: 'hair_02',   name: 'Purple Waves', cat: 'clothing', slot: 'hair',   price: 60,  rarity: 'common',    emoji: '💜', desc: 'Flowing purple waves' },
    { id: 'hair_03',   name: 'Golden Spikes',cat: 'clothing', slot: 'hair',   price: 120, rarity: 'rare',      emoji: '✨', desc: 'Spiky golden hair — stand out' },

    // Accessories
    { id: 'acc_01', name: 'Royal Crown',    cat: 'accessories', slot: 'accessory', price: 350,  rarity: 'epic',      emoji: '👑', desc: 'Show your status with a golden crown' },
    { id: 'acc_02', name: 'Cyber Glasses',  cat: 'accessories', slot: 'accessory', price: 150,  rarity: 'rare',      emoji: '🕶️', desc: 'Neon cyan glasses for hackers' },
    { id: 'acc_03', name: 'Headphones',     cat: 'accessories', slot: 'accessory', price: 180,  rarity: 'rare',      emoji: '🎧', desc: 'Purple over-ear headphones' },

    // Backgrounds
    { id: 'bg_02', name: 'Cyber Blue',      cat: 'backgrounds', slot: 'background', price: 100, rarity: 'common',   emoji: '🌊', desc: 'Deep ocean cyber aesthetic' },
    { id: 'bg_03', name: 'Sunset Crimson',  cat: 'backgrounds', slot: 'background', price: 140, rarity: 'rare',     emoji: '🌅', desc: 'Burning crimson and purple dusk' },

    // Special / Seasonal
    { id: 'face_02',   name: 'Cool Vibes',  cat: 'special', slot: 'face',   price: 500,  rarity: 'epic',      emoji: '😎', desc: 'A cooler face expression', limited: false },
    { id: 'outfit_s1', name: 'Galaxy Robe', cat: 'special', slot: 'outfit', price: 999,  rarity: 'legendary', emoji: '🌌', desc: 'Legendary cosmic robe — extremely rare', limited: true },
    { id: 'acc_s1',    name: 'Angel Wings', cat: 'special', slot: 'accessory', price: 1200, rarity: 'legendary', emoji: '🪽', desc: 'Ethereal wings of legend', limited: true },

    // Utility
    { id: 'streak_freeze', name: 'Streak Freeze', cat: 'utility', slot: null, price: 50, rarity: 'common', emoji: '❄️', desc: 'Protects your streak for 1 missed day' },
  ];

  const rarityConfig = {
    common:    { label: 'Common',    color: '#9CA3AF', glow: 'none' },
    rare:      { label: 'Rare',      color: '#3B82F6', glow: '0 0 16px rgba(59,130,246,0.4)' },
    epic:      { label: 'Epic',      color: '#A855F7', glow: '0 0 20px rgba(168,85,247,0.5)' },
    legendary: { label: 'Legendary', color: '#F59E0B', glow: '0 0 30px rgba(245,158,11,0.6), 0 0 60px rgba(245,158,11,0.2)' },
  };

  function render() {
    const el = document.getElementById('view-shop');
    const s  = Store.get();

    el.innerHTML = `
      <div>
        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-6);">
          <div>
            <h2 class="anim-fade-in">Ruto Shop</h2>
            <p class="anim-fade-in delay-1">Spend your Ruto Coins to customize your avatar</p>
          </div>
          <div class="coin-display" style="font-size:1rem;padding:var(--space-2) var(--space-5);">
            <span>🪙</span> <span id="shop-coin-bal">${s.user.coins.toLocaleString()}</span> Coins
          </div>
        </div>

        <!-- Limited time banner -->
        ${renderLimitedBanner(s)}

        <!-- Tabs -->
        <div class="tabs anim-fade-in delay-1" style="margin-bottom:var(--space-5);">
          ${['all','clothing','accessories','backgrounds','special','utility'].map(t => `
            <button class="tab-btn ${activeTab === t ? 'active' : ''}" onclick="Shop.setTab('${t}')">${t.charAt(0).toUpperCase() + t.slice(1)}</button>
          `).join('')}
        </div>

        <!-- Items grid -->
        <div id="shop-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:var(--space-4);"></div>
      </div>
    `;

    renderGrid(s);
  }

  function renderLimitedBanner(s) {
    const limited = ITEMS.filter(i => i.limited);
    if (!limited.length) return '';
    return `
      <div class="card anim-fade-in" style="margin-bottom:var(--space-5);background:linear-gradient(135deg,rgba(245,158,11,0.08),rgba(236,72,153,0.06));border-color:rgba(245,158,11,0.3);padding:var(--space-4) var(--space-5);">
        <div style="display:flex;align-items:center;gap:var(--space-3);">
          <div style="font-size:1.5rem;">⏰</div>
          <div style="flex:1;">
            <div style="font-size:0.88rem;font-weight:700;color:var(--gold);">Limited Time Drops</div>
            <div style="font-size:0.78rem;color:var(--text-muted);">Seasonal exclusive items — available for a limited time only!</div>
          </div>
          <div style="font-size:0.85rem;font-weight:700;color:var(--red-400);background:rgba(239,68,68,0.1);padding:4px 12px;border-radius:var(--radius-full);border:1px solid rgba(239,68,68,0.3);">
            ⚡ ${limited.length} items
          </div>
        </div>
      </div>
    `;
  }

  function renderGrid(s) {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;

    let items = activeTab === 'all' ? ITEMS : ITEMS.filter(i => i.cat === activeTab);

    grid.innerHTML = items.map(item => renderItem(item, s)).join('');
  }

  function renderItem(item, s) {
    const owned    = s.shop.owned.includes(item.id) || isDefaultOwned(item);
    const equipped = Object.values(s.shop.equipped).includes(item.id);
    const rarity   = rarityConfig[item.rarity];
    const canAfford = s.user.coins >= item.price;

    const rarityBorder = item.rarity === 'legendary'
      ? 'border:1px solid transparent;background:linear-gradient(var(--bg-card),var(--bg-card)) padding-box, linear-gradient(135deg,#F59E0B,#EF4444,#EC4899) border-box;'
      : `border:1px solid ${rarity.color}44;`;

    return `
      <div class="shop-item ${owned ? (equipped ? 'equipped' : 'owned') : ''}"
           style="${rarityBorder}box-shadow:${rarity.glow};"
           onclick="Shop.selectItem('${item.id}')">
        ${item.limited ? '<div class="limited-tag">LIMITED</div>' : ''}
        <div class="shop-item-preview">
          <span style="font-size:3rem;filter:drop-shadow(0 0 12px ${rarity.color}66);">${item.emoji}</span>
        </div>
        <div class="shop-item-info">
          <div style="display:flex;align-items:center;gap:var(--space-2);margin-bottom:4px;">
            <span class="badge" style="border-color:${rarity.color};color:${rarity.color};background:${rarity.color}15;">
              <span class="${item.rarity === 'legendary' ? 'rarity-legendary' : ''}">${rarity.label}</span>
            </span>
          </div>
          <div class="shop-item-name">${item.name}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin:2px 0 var(--space-2);">${item.desc}</div>
          ${owned
            ? `<div style="font-size:0.78rem;color:var(--emerald);font-weight:600;">${equipped ? '⚡ Equipped' : '✓ Owned'}</div>`
            : `<div class="shop-item-price"><span>🪙</span> ${item.price.toLocaleString()} <span style="font-size:0.65rem;color:${canAfford ? 'var(--emerald)' : 'var(--red-400)'};margin-left:4px;">${canAfford ? '' : '(insufficient)'}</span></div>`
          }
        </div>
      </div>
    `;
  }

  function isDefaultOwned(item) {
    return ['hair_01','face_01','outfit_01','bg_01'].includes(item.id);
  }

  function selectItem(id) {
    const s = Store.get();
    const item = ITEMS.find(i => i.id === id);
    if (!item) return;

    const owned    = s.shop.owned.includes(id) || isDefaultOwned(item);
    const equipped = item.slot && Object.values(s.shop.equipped).includes(id);

    if (owned) {
      if (item.slot) {
        s.shop.equipped[item.slot] = id;
        Store.save();
        App.toast(`✨ ${item.name} equipped!`, 'purple');
        render();
        // Update sidebar avatar
        const miniEl = document.querySelector('.sidebar-avatar-mini');
        if (miniEl) miniEl.innerHTML = Avatar.renderMini(40);
      } else if (id === 'streak_freeze') {
        s.user.streakFreezes += 1;
        Store.save();
        App.toast('❄️ Streak Freeze applied!', 'cyan');
      }
      return;
    }

    // Not owned — purchase
    openPurchaseModal(item);
  }

  function openPurchaseModal(item) {
    const existing = document.getElementById('purchase-modal-overlay');
    if (existing) existing.remove();

    const s = Store.get();
    const rarity = rarityConfig[item.rarity];
    const canAfford = s.user.coins >= item.price;

    const div = document.createElement('div');
    div.className = 'modal-overlay';
    div.id = 'purchase-modal-overlay';
    div.innerHTML = `
      <div class="modal" style="max-width:400px;text-align:center;">
        <button class="modal-close btn btn-ghost btn-icon" onclick="document.getElementById('purchase-modal-overlay').remove()" style="position:absolute;top:var(--space-4);right:var(--space-4);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>

        <div style="font-size:4rem;margin-bottom:var(--space-4);">${item.emoji}</div>
        <div class="badge" style="border-color:${rarity.color};color:${rarity.color};margin-bottom:var(--space-3);">${rarity.label}</div>
        <h3 style="margin-bottom:var(--space-2);">${item.name}</h3>
        <p style="font-size:0.85rem;margin-bottom:var(--space-5);">${item.desc}</p>

        <div style="display:flex;align-items:center;justify-content:center;gap:var(--space-3);padding:var(--space-4);background:rgba(245,158,11,0.08);border-radius:var(--radius-xl);border:1px solid rgba(245,158,11,0.2);margin-bottom:var(--space-5);">
          <span style="font-size:1.5rem;">🪙</span>
          <div>
            <div style="font-size:1.6rem;font-weight:700;color:var(--gold-light);">${item.price.toLocaleString()}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);">Your balance: ${s.user.coins.toLocaleString()} coins</div>
          </div>
        </div>

        <div style="display:flex;gap:var(--space-3);">
          <button class="btn btn-ghost" style="flex:1;" onclick="document.getElementById('purchase-modal-overlay').remove()">Cancel</button>
          <button class="btn ${canAfford ? 'btn-gold' : 'btn-ghost'}" style="flex:2;" onclick="Shop.purchase('${item.id}')" ${!canAfford ? 'disabled' : ''}>
            ${canAfford ? '🛒 Purchase' : '💸 Not enough coins'}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    div.addEventListener('click', e => { if (e.target === div) div.remove(); });
  }

  function purchase(id) {
    const s = Store.get();
    const item = ITEMS.find(i => i.id === id);
    if (!item) return;

    if (s.user.coins < item.price) { App.toast('💸 Not enough coins!', 'red'); return; }

    const spent = Gamification.spendCoins(item.price);
    if (!spent) return;

    if (!s.shop.owned.includes(id)) s.shop.owned.push(id);

    // Handle utility items
    if (id === 'streak_freeze') {
      s.user.streakFreezes = (s.user.streakFreezes || 0) + 1;
    } else if (item.slot) {
      s.shop.equipped[item.slot] = id;
    }

    Store.save();
    document.getElementById('purchase-modal-overlay').remove();

    // Celebration particles
    Particles.burst(window.innerWidth / 2, window.innerHeight / 2, 40);
    Particles.confetti(60);
    App.toast(`🎉 ${item.name} purchased &amp; equipped!`, 'gold');

    render();
    // Update sidebar avatar
    const miniEl = document.querySelector('.sidebar-avatar-mini');
    if (miniEl) miniEl.innerHTML = Avatar.renderMini(40);
  }

  function setTab(tab) {
    activeTab = tab;
    render();
  }

  return { render, setTab, selectItem, purchase };
})();
