import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, Crown, Gem, Sparkles } from 'lucide-react';
import { SHOP_ITEMS } from '../../data/shopAndAchievements';
import { Mascot, QanotOutfit } from '../../components/Mascot';
import { AppleEmoji } from '../../components/AppleEmoji';
import { useAppStore } from '../../store/useAppStore';
import { playChest, playPop, playWrong } from '../../audio/soundEngine';

export const ShopPage: React.FC = () => {
  const {
    gems,
    gemHistory,
    streakFreezes,
    ownedOutfits,
    equippedOutfit,
    user,
    buyStreakFreeze,
    activateXpBoost,
    refillResourceWithGems,
    buyOutfit,
    equipOutfit,
    addGems,
    activateSuper,
  } = useAppStore();

  const [toast, setToast] = useState('');
  const [showSuperModal, setShowSuperModal] = useState(false);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleBuy = (itemId: string) => {
    if (itemId === 'powerup-freeze') {
      if (streakFreezes >= 2) return flash('Sizda allaqachon maksimal 2 ta muzlatgich bor.');
      if (buyStreakFreeze()) {
        playChest();
        flash('Streak muzlatgich sotib olindi!');
      } else {
        playWrong();
        flash('Olmos yetarli emas (45 ta kerak).');
      }
      return;
    }
    if (itemId === 'powerup-boost') {
      if (activateXpBoost()) {
        playChest();
        flash('15 daqiqalik 2x XP kuchaytirgich yoqildi!');
      } else {
        playWrong();
        flash('Olmos yetarli emas (40 ta kerak).');
      }
      return;
    }
    if (itemId === 'powerup-refill') {
      if (refillResourceWithGems()) {
        playChest();
        flash('Energiya va jonlar to‘liq tiklandi!');
      } else {
        playWrong();
        flash('Olmos yetarli emas (50 ta kerak).');
      }
      return;
    }
    if (itemId === 'gems-small') {
      playChest();
      addGems(200, "Demo olmos to'plami");
      flash('+200 ta olmos qo‘shildi!');
      return;
    }
    if (itemId === 'gems-chest') {
      playChest();
      confetti({ particleCount: 60, spread: 55 });
      addGems(500, "Oltin sandiq demo to'plami");
      flash('+500 ta olmos qo‘shildi!');
      return;
    }

    const outfitItem = SHOP_ITEMS.find((i) => i.id === itemId);
    if (outfitItem?.outfitKey) {
      const ok = buyOutfit(
        outfitItem.outfitKey as QanotOutfit,
        outfitItem.priceGems,
        outfitItem.nameUz
      );
      if (ok) {
        playPop();
        flash(`${outfitItem.nameUz} Lingomanga kiydirildi!`);
      } else {
        playWrong();
        flash('Bu kiyim uchun olmos yetarli emas.');
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="rounded-3xl bg-gradient-to-r from-[#1CB0F6] to-[#22C55E] p-5 text-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Mascot mood="happy" size={82} outfit={equippedOutfit} />
          <div>
            <h1 className="text-2xl font-black">LingoUz Do‘koni</h1>
            <p className="text-xs font-bold opacity-95">
              Balansingiz: <span className="font-black text-base">{gems} 💎</span>
            </p>
          </div>
        </div>
        {!user.isSuper && (
          <button
            onClick={() => setShowSuperModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#FFC800] text-[#131F24] border-b-4 border-[#E5B400] font-black text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Crown className="w-4 h-4" />
            <span>Super LingoUz</span>
          </button>
        )}
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-2xl bg-[#22C55E]/20 border border-[#22C55E] text-[#16A34A] dark:text-[#4ADE80] font-black text-sm text-center">
          {toast}
        </div>
      )}

      {/* Outfits live preview + equip */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-black">Lingoman kiyimlari</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SHOP_ITEMS.filter((i) => i.category === 'outfit').map((item) => {
            const owned = item.outfitKey ? (ownedOutfits ?? []).includes(item.outfitKey) : false;
            const equipped = item.outfitKey === equippedOutfit;
            return (
              <div
                key={item.id}
                className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#131F24] flex items-center justify-center">
                    <AppleEmoji emoji={item.emoji} size={28} />
                  </div>
                  <div>
                    <div className="font-black text-sm">{item.nameUz}</div>
                    <div className="text-[11px] font-bold text-slate-500">{item.descriptionUz}</div>
                  </div>
                </div>
                {owned ? (
                  <button
                    onClick={() =>
                      equipOutfit((equipped ? 'none' : item.outfitKey!) as QanotOutfit)
                    }
                    className={`shrink-0 px-3 py-2 rounded-xl font-black text-xs border-b-4 cursor-pointer ${
                      equipped
                        ? 'bg-[#22C55E] border-[#16A34A] text-white'
                        : 'bg-[#1CB0F6] border-[#1899D6] text-white'
                    }`}
                  >
                    {equipped ? 'Kiyilgan ✓' : 'Kiyish'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleBuy(item.id)}
                    className="shrink-0 px-3 py-2 rounded-xl bg-[#FFC800] border-2 border-[#E5B400] border-b-4 text-[#131F24] font-black text-xs cursor-pointer"
                  >
                    {item.priceGems} 💎
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Powerups & Free Demo Gem Packs */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-black">Kuchaytirgichlar va olmos to‘plamlari</h2>
        <div className="flex flex-col gap-2.5">
          {SHOP_ITEMS.filter((i) => i.category !== 'outfit').map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#131F24] flex items-center justify-center shrink-0">
                  <AppleEmoji emoji={item.emoji} size={28} />
                </div>
                <div>
                  <div className="font-black text-sm">{item.nameUz}</div>
                  <div className="text-xs font-bold text-slate-500">{item.descriptionUz}</div>
                </div>
              </div>
              <button
                onClick={() => handleBuy(item.id)}
                className="shrink-0 px-4 py-2.5 rounded-2xl bg-[#1CB0F6] border-2 border-[#1899D6] border-b-4 text-white font-black text-xs cursor-pointer"
              >
                {item.priceGems === 0 ? 'Bepul olish' : `${item.priceGems} 💎`}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Gem Transaction History */}
      <section className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4">
        <h3 className="text-sm font-black uppercase text-slate-400 mb-2 flex items-center gap-1.5">
          <Gem className="w-4 h-4 text-[#1CB0F6]" />
          <span>Olmoslar tarixi</span>
        </h3>
        <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
          {(gemHistory ?? []).length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Hali boshlanmagan</p>
          ) : (
            (gemHistory ?? []).slice(0, 10).map((h) => (
              <div key={h.id} className="flex items-center justify-between text-xs font-bold">
                <span>{h.reasonUz}</span>
                <span className={h.amount >= 0 ? 'text-[#22C55E]' : 'text-[#FF4B4B]'}>
                  {h.amount >= 0 ? `+${h.amount}` : h.amount} 💎
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Super LingoUz Simulated Modal */}
      {showSuperModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#131F24] text-white border-2 border-[#CE82FF] p-6 flex flex-col items-center text-center gap-4">
            <Mascot mood="cheering" size={120} outfit="crown" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CE82FF]/20 text-[#CE82FF] text-xs font-black">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SUPER LINGOUZ</span>
            </div>
            <h3 className="text-2xl font-black">Cheksiz energiya va jonlar!</h3>
            <ul className="text-left text-xs font-bold text-slate-300 flex flex-col gap-2 w-full">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#22C55E]" /> Cheksiz xato qilish imkoniyati
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#22C55E]" /> Reklamasiz tez o‘rganish
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#22C55E]" /> Bepul 14 kunlik sinov (demo rejim)
              </li>
            </ul>
            <button
              onClick={() => {
                playChest();
                confetti({ particleCount: 75, spread: 65 });
                activateSuper();
                setShowSuperModal(false);
                flash('Super LingoUz faollashtirildi!');
              }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#CE82FF] to-[#1CB0F6] font-black cursor-pointer"
            >
              BEPUL SINAB KO‘RISH
            </button>
            <button
              onClick={() => setShowSuperModal(false)}
              className="text-xs font-extrabold text-slate-400 cursor-pointer"
            >
              Keyinroq
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
