import React, { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { avatarCatalog, renderAvatarSVG } from './AvatarCustomizer';
import { ShoppingBag, Star, Sparkles, Check, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

const shopCatalog = [
  // HairStyles
  { id: 'hair_02', name: 'Wavy Layered', cat: 'clothing', slot: 'hair', price: 80, rarity: 'common', emoji: '💇‍♀️', desc: 'Sleek layered styling for active days' },
  { id: 'hair_03', name: 'Solar Spikes', cat: 'clothing', slot: 'hair', price: 120, rarity: 'rare', emoji: '💇‍♂️', desc: 'Stylized glowing golden spiky hair' },
  { id: 'hair_04', name: 'Sleek Ponytail', cat: 'clothing', slot: 'hair', price: 100, rarity: 'common', emoji: '💇‍♀️', desc: 'Clean, practical high-tied hair style' },
  { id: 'hair_05', name: 'Cyber Fade', cat: 'clothing', slot: 'hair', price: 150, rarity: 'epic', emoji: '💇‍♂️', desc: 'Modern side shave crop undercut fade' },
  { id: 'hair_06', name: 'Afro Puffs', cat: 'clothing', slot: 'hair', price: 110, rarity: 'common', emoji: '👩‍🦱', desc: 'Double puff classic afro layers' },

  // Outfits
  { id: 'outfit_02', name: 'Techwear Jacket', cat: 'clothing', slot: 'outfit', price: 100, rarity: 'rare', emoji: '🧥', desc: 'Tactical cargo straps and steel clips' },
  { id: 'outfit_03', name: 'Puffer Coat', cat: 'clothing', slot: 'outfit', price: 160, rarity: 'epic', emoji: '🧥', desc: 'Arctic collection down puffer coat' },
  { id: 'outfit_04', name: 'Cyber Exosuit', cat: 'clothing', slot: 'outfit', price: 200, rarity: 'legendary', emoji: '🛡️', desc: 'Heavy armor plating with cyan grid lines' },
  { id: 'outfit_05', name: 'Cosmic Robe', cat: 'clothing', slot: 'outfit', price: 180, rarity: 'epic', emoji: '🌌', desc: 'Legendary robes carrying floating stars' },

  // Visors / Accessories
  { id: 'acc_01', name: 'Star Crown', cat: 'accessories', slot: 'accessory', price: 130, rarity: 'epic', emoji: '👑', desc: 'Starry gold crown carrying cosmic gemstones' },
  { id: 'acc_02', name: 'Cyber Visor', cat: 'accessories', slot: 'accessory', price: 150, rarity: 'rare', emoji: '🕶️', desc: 'Glowing glassmorphic VR tactical visor' },
  { id: 'acc_03', name: 'Neon Headset', cat: 'accessories', slot: 'accessory', price: 100, rarity: 'common', emoji: '🎧', desc: 'Bass boosted glowing music headset' },
  { id: 'acc_04', name: 'Glowing Halo', cat: 'accessories', slot: 'accessory', price: 160, rarity: 'epic', emoji: '👼', desc: 'Ethereal floating ring of pure gold light' },
  { id: 'acc_05', name: 'Visor Helmet', cat: 'accessories', slot: 'accessory', price: 250, rarity: 'legendary', emoji: '👨‍🚀', desc: 'Fully sealed high-tech astronaut dome visor' },

  // Background Cards
  { id: 'bg_02', name: 'Solaris Nova', cat: 'backgrounds', slot: 'background', price: 90, rarity: 'common', emoji: '🌅', desc: 'Warm solar flare gradient' },
  { id: 'bg_03', name: 'Aurora Core', cat: 'backgrounds', slot: 'background', price: 120, rarity: 'rare', emoji: '🌌', desc: 'Deep galactic green cosmic particles' },
  { id: 'bg_04', name: 'Deep Abyss', cat: 'backgrounds', slot: 'background', price: 80, rarity: 'common', emoji: '🌑', desc: 'Obsidian dark stellar space dust' },
  { id: 'bg_05', name: 'Void Matrix', cat: 'backgrounds', slot: 'background', price: 140, rarity: 'epic', emoji: '🏁', desc: 'Grid lines layered with violet stars' },

  // Utilities
  { id: 'streak_freeze', name: 'Streak Freeze', cat: 'utility', slot: null, price: 50, rarity: 'common', emoji: '❄️', desc: 'Protects active streak if you miss a day' }
];

const Shop = () => {
  const { state, buyItem, equipItem, addToast } = useStore();
  const [activeTab, setActiveTab] = useState('all');
  const [showConfirmModal, setShowConfirmModal] = useState(null);

  const coins = state.user.coins;
  const owned = state.shop.owned;
  const equipped = state.shop.equipped;

  const tabs = [
    { id: 'all', label: 'All Items' },
    { id: 'clothing', label: '👕 Clothes & Hair' },
    { id: 'accessories', label: '🕶️ Accessories' },
    { id: 'backgrounds', label: '🌌 Card Themes' },
    { id: 'utility', label: '❄️ Power-ups' }
  ];

  const rarityMeta = {
    common: { label: 'Common', border: 'rgba(255, 255, 255, 0.08)', bg: 'rgba(255,255,255,0.02)', shadow: 'none', color: 'var(--text-muted)' },
    rare: { label: 'Rare', border: 'rgba(34, 211, 238, 0.25)', bg: 'rgba(34,211,238,0.02)', shadow: '0 0 15px rgba(34,211,238,0.15)', color: 'var(--cyan-400)' },
    epic: { label: 'Epic', border: 'rgba(168, 85, 247, 0.25)', bg: 'rgba(168,85,247,0.02)', shadow: '0 0 15px rgba(168,85,247,0.15)', color: 'var(--purple-300)' },
    legendary: { label: 'Legendary', border: 'rgba(245, 158, 11, 0.3)', bg: 'rgba(245,158,11,0.02)', shadow: '0 0 25px rgba(245,158,11,0.25)', color: 'var(--gold)' }
  };

  const handlePurchaseClick = (item) => {
    setShowConfirmModal(item);
  };

  const handleConfirmPurchase = () => {
    if (!showConfirmModal) return;
    
    if (showConfirmModal.id === 'streak_freeze') {
      const success = buyItem(showConfirmModal.id, null, showConfirmModal.price);
      if (success) {
        state.user.streakFreezes = (state.user.streakFreezes || 0) + 1;
        confetti({ particleCount: 60, spread: 60 });
      }
    } else {
      const success = buyItem(showConfirmModal.id, showConfirmModal.slot, showConfirmModal.price);
      if (success) {
        equipItem(showConfirmModal.slot, showConfirmModal.id);
        confetti({ particleCount: 70, spread: 70 });
      }
    }
    setShowConfirmModal(null);
  };

  const filteredItems = activeTab === 'all' 
    ? shopCatalog 
    : shopCatalog.filter(i => i.cat === activeTab);

  return (
    <div className="anim-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Header Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Ruto Marketplace</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Spend coins to acquire space-wear cosmetics &amp; streak boosters</p>
        </div>

        <div className="badge badge-gold" style={{ padding: '8px 20px', fontSize: '0.94rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
          <span>🪙</span> {coins.toLocaleString()} Coins
        </div>
      </div>

      {/* Tabs list */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className="btn"
            style={{
              background: activeTab === t.id ? 'var(--grad-purple)' : 'transparent',
              color: activeTab === t.id ? '#fff' : 'var(--text-secondary)',
              fontSize: '0.82rem',
              padding: '6px 14px'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Limited Time Promotion Banner */}
      <div className="glass-panel" style={{ border: '1.5px solid rgba(245, 158, 11, 0.3)', background: 'linear-gradient(135deg, rgba(245,158,11,0.06), transparent)', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <div style={{ width: '40px', height: '40px', background: 'rgba(245,158,11,0.12)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>⭐</div>
        <div>
          <h4 style={{ color: 'var(--gold)', fontSize: '0.92rem' }}>Orbital Collections Available</h4>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>Check out high-tech Astronaut Space Visors and Cyber Exosuits in stock!</p>
        </div>
      </div>

      {/* Items Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '20px' }}>
        {filteredItems.map(item => {
          const isOwned = item.id === 'streak_freeze' ? false : owned.includes(item.id);
          const isEquipped = item.id === 'streak_freeze' ? false : equipped[item.slot] === item.id;
          const meta = rarityMeta[item.rarity];
          const canAfford = coins >= item.price;

          return (
            <div
              key={item.id}
              className="glass-panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: `1px solid ${meta.border}`,
                background: meta.bg,
                boxShadow: meta.shadow,
                padding: '16px',
                borderRadius: '18px',
                transition: 'transform 0.2s',
                cursor: 'pointer'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              onClick={() => !isOwned ? handlePurchaseClick(item) : (item.slot && equipItem(item.slot, item.id))}
            >
              <div>
                {/* Visual Icon */}
                <div style={{ display: 'flex', justifyContent: 'center', padding: '20px 0', fontSize: '2.5rem', filter: `drop-shadow(0 0 10px ${meta.color}50)` }}>
                  {item.emoji}
                </div>

                {/* Info */}
                <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                  <span className="badge" style={{ borderColor: meta.border, color: meta.color, background: 'rgba(255,255,255,0.02)', fontSize: '0.58rem' }}>
                    {meta.label}
                  </span>
                </div>

                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, textTransform: 'none', letterSpacing: 'normal' }}>{item.name}</h4>
                <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.4 }}>{item.desc}</p>
              </div>

              {/* Purchase button drawer */}
              <div style={{ marginTop: '16px', width: '100%' }}>
                {isOwned ? (
                  isEquipped ? (
                    <div style={{ width: '100%', textAlign: 'center', fontSize: '0.8rem', color: 'var(--purple-300)', fontWeight: 600, padding: '6px 0' }}>
                      ⚡ Equipped
                    </div>
                  ) : (
                    <button className="btn btn-ghost w-full" style={{ padding: '6px 0', fontSize: '0.78rem' }}>
                      ✓ Owned (Equip)
                    </button>
                  )
                ) : (
                  <button
                    className="btn w-full"
                    style={{
                      background: canAfford ? 'var(--grad-purple)' : 'rgba(255,255,255,0.03)',
                      color: canAfford ? '#fff' : 'var(--text-muted)',
                      padding: '8px 0',
                      fontSize: '0.78rem',
                      display: 'flex',
                      gap: '5px'
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePurchaseClick(item);
                    }}
                    disabled={!canAfford}
                  >
                    <span>🪙</span> {item.price} Coins
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 1100 }}>
          <div className="modal" style={{ maxWidth: '380px', textAlign: 'center' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>{showConfirmModal.emoji}</div>
            
            <span className="badge badge-purple" style={{ color: rarityMeta[showConfirmModal.rarity].color, borderColor: rarityMeta[showConfirmModal.rarity].border, background: 'none' }}>
              {showConfirmModal.rarity}
            </span>
            
            <h3 style={{ margin: '8px 0 4px', textTransform: 'none' }}>Acquire {showConfirmModal.name}?</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '16px' }}>{showConfirmModal.desc}</p>

            <div style={{ padding: '12px', background: 'rgba(245, 158, 11, 0.08)', border: '1px dashed rgba(245,158,11,0.2)', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '1.2rem' }}>🪙</span>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--gold-light)' }}>{showConfirmModal.price} Coins</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Wallet Balance: {coins} Coins</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowConfirmModal(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleConfirmPurchase}>Confirm Deal</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Shop;
