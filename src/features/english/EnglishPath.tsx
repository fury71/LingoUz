import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Check,
  Crown,
  Flame,
  Gift,
  Lock,
  Sparkles,
  Star,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { ENGLISH_SECTIONS, getFreeReviewExercises } from '../../data/english';
import { LessonNode, Section } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { Mascot } from '../../components/Mascot';
import { LessonRunner } from '../lessons/LessonRunner';
import { MiniStoryPlayer } from '../stories/MiniStoryPlayer';
import { playChest, playTap, speakText } from '../../audio/soundEngine';
import { calculateDecayedStrength, getEffectiveNow } from '../../utils/timeEngine';

export const EnglishPath: React.FC = () => {
  const { courseProgress, words, equippedOutfit, devDayOffset, claimChest } = useAppStore();
  const rawCp = courseProgress?.en;
  const cp = {
    xp: rawCp?.xp ?? 0,
    completedStages: rawCp?.completedStages ?? {},
    unlockedNodes: rawCp?.unlockedNodes ?? ['sec-01-n1'],
    claimedChests: rawCp?.claimedChests ?? [],
    completedStories: rawCp?.completedStories ?? [],
    crowns: rawCp?.crowns ?? 0,
  };

  const [guideSection, setGuideSection] = useState<Section | null>(null);
  const [activeLessonNode, setActiveLessonNode] = useState<{
    node: LessonNode;
    section: Section;
    nextNodeId?: string;
    isJumpAhead?: boolean;
  } | null>(null);
  const [activeStoryNode, setActiveStoryNode] = useState<{
    node: LessonNode;
    nextNodeId?: string;
  } | null>(null);
  const [freeReviewMode, setFreeReviewMode] = useState(false);

  const now = getEffectiveNow(devDayOffset);
  const weakWordsCount = (words ?? []).filter(
    (w) => w.courseId === 'en' && calculateDecayedStrength(w.strength, w.lastReviewedAt, now) < 60
  ).length;

  const allNodesFlat = ENGLISH_SECTIONS.flatMap((s) => s.nodes);
  const sec10Done = (cp.completedStages['sec-10-test'] || 0) > 0;

  if (freeReviewMode) {
    return (
      <LessonRunner
        titleUz="Erkin takrorlash"
        courseId="en"
        courseNameUz="Ingliz tili"
        speechLang="en-US"
        exercises={getFreeReviewExercises(8)}
        onExit={() => setFreeReviewMode(false)}
      />
    );
  }

  if (activeStoryNode && activeStoryNode.node.story) {
    return (
      <MiniStoryPlayer
        story={activeStoryNode.node.story}
        courseId="en"
        sectionId={activeStoryNode.node.sectionId}
        nodeId={activeStoryNode.node.id}
        nextNodeId={activeStoryNode.nextNodeId}
        speechLang="en-US"
        onExit={() => setActiveStoryNode(null)}
      />
    );
  }

  if (activeLessonNode) {
    const { node, section, nextNodeId } = activeLessonNode;
    const stagesDone = cp.completedStages[node.id] || 0;
    const stageIdx = Math.min(stagesDone, Math.max(0, node.stages.length - 1));
    const exercises = node.stages[stageIdx] || node.stages[0] || [];

    return (
      <LessonRunner
        titleUz={`${section.number}-bo‘lim · ${node.titleUz}`}
        courseId="en"
        courseNameUz="Ingliz tili"
        speechLang="en-US"
        exercises={exercises}
        sectionId={section.id}
        nodeId={node.id}
        nextNodeId={nextNodeId}
        onExit={() => setActiveLessonNode(null)}
      />
    );
  }

  const renderNodeIcon = (kind: LessonNode['kind'], done: boolean, locked: boolean) => {
    if (locked) return <Lock className="w-6 h-6" />;
    if (done) return <Check className="w-7 h-7 stroke-[3]" />;
    switch (kind) {
      case 'chest':
        return <Gift className="w-7 h-7" />;
      case 'story':
        return <BookOpen className="w-6 h-6" />;
      case 'quick':
        return <Zap className="w-6 h-6" />;
      case 'unit_test':
        return <Crown className="w-7 h-7" />;
      default:
        return <Star className="w-7 h-7 fill-current" />;
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {weakWordsCount > 0 && (
        <div className="rounded-2xl border-2 border-[#FF9600]/40 bg-[#FF9600]/10 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#FF9600] shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold">
              {weakWordsCount} ta o‘rganilgan so‘z kuchsizlanmoqda — takrorlash vaqti keldi!
            </span>
          </div>
          <button
            onClick={() => setFreeReviewMode(true)}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-[#FF9600] text-white font-black text-xs cursor-pointer"
          >
            Takrorlash
          </button>
        </div>
      )}

      {ENGLISH_SECTIONS.map((sec, sIdx) => {
        const prevSec = sIdx > 0 ? ENGLISH_SECTIONS[sIdx - 1] : null;
        const showStageHeader = !prevSec || prevSec.stage !== sec.stage;
        const testNode = sec.nodes.find((n) => n.kind === 'unit_test');
        const firstNodeId = sec.nodes[0]?.id;
        const sectionLocked =
          sIdx > 0 && !cp.unlockedNodes.includes(firstNodeId) && (cp.completedStages[firstNodeId] || 0) === 0;

        return (
          <div key={sec.id} className="flex flex-col gap-5">
            {showStageHeader && (
              <div className="flex items-center gap-2 px-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                  {sec.stageTitleUz}
                </span>
                <div className="h-0.5 flex-1 bg-slate-200 dark:bg-[#37464F]" />
              </div>
            )}

            {/* Section Header Card */}
            <div
              className="rounded-3xl p-4 sm:p-5 text-white flex items-center justify-between gap-4 border-b-4"
              style={{
                backgroundColor: sec.accentColor,
                borderColor: sec.lipColor,
              }}
            >
              <div className="min-w-0">
                <div className="text-xs font-black uppercase opacity-90">
                  {sec.number}-bo‘lim
                </div>
                <h2 className="text-lg sm:text-xl font-black leading-tight">{sec.titleUz}</h2>
                <p className="text-xs font-bold opacity-90 mt-0.5">{sec.subtitleUz}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {sectionLocked && testNode && (
                  <button
                    onClick={() =>
                      setActiveLessonNode({
                        node: testNode,
                        section: sec,
                        nextNodeId: sec.nodes[0]?.id,
                        isJumpAhead: true,
                      })
                    }
                    className="px-3 py-2 rounded-2xl bg-black/20 hover:bg-black/30 text-xs font-black border border-white/30 cursor-pointer"
                  >
                    O‘tib ketish
                  </button>
                )}
                <button
                  onClick={() => {
                    playTap();
                    setGuideSection(sec);
                  }}
                  aria-label="Qo'llanma"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 border-2 border-white/30 font-black text-xs cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Qo‘llanma</span>
                </button>
              </div>
            </div>

            {/* S-shaped Winding Path */}
            <div className="relative flex flex-col items-center gap-4 py-2">
              {sec.nodes.map((node, nIdx) => {
                const flatIdx = allNodesFlat.findIndex((n) => n.id === node.id);
                const nextNode = allNodesFlat[flatIdx + 1];

                const offsetPattern = [0, 42, 64, 42, 0, -42, -64];
                const offsetX = offsetPattern[nIdx % offsetPattern.length];

                const isChest = node.kind === 'chest';
                const chestClaimed = cp.claimedChests.includes(node.id);
                const stagesDone = cp.completedStages[node.id] || 0;
                const storyDone = node.story ? cp.completedStories.includes(node.story.id) : false;
                const totalStages = Math.max(1, node.stages.length);
                const isDone = isChest ? chestClaimed : node.kind === 'story' ? storyDone : stagesDone >= totalStages;

                const prevNodeInFlat = flatIdx > 0 ? allNodesFlat[flatIdx - 1] : null;
                const prevDone = prevNodeInFlat
                  ? (cp.completedStages[prevNodeInFlat.id] || 0) > 0 ||
                    cp.claimedChests.includes(prevNodeInFlat.id) ||
                    (prevNodeInFlat.story && cp.completedStories.includes(prevNodeInFlat.story.id))
                  : true;

                const isUnlocked =
                  flatIdx === 0 ||
                  cp.unlockedNodes.includes(node.id) ||
                  Boolean(prevDone) ||
                  isDone;

                return (
                  <div
                    key={node.id}
                    className="relative flex items-center justify-center"
                    style={{ transform: `translateX(${offsetX}px)` }}
                  >
                    {/* Lingoman mascot standing near active node */}
                    {nIdx === 2 && (
                      <div className="absolute -left-28 hidden sm:block pointer-events-none">
                        <Mascot mood="happy" size={86} outfit={equippedOutfit} />
                      </div>
                    )}

                    <div className="flex flex-col items-center gap-1.5">
                      <button
                        disabled={!isUnlocked}
                        onClick={() => {
                          if (!isUnlocked) return;
                          if (isChest) {
                            if (!chestClaimed) {
                              playChest();
                              confetti({ particleCount: 60, spread: 50, origin: { y: 0.65 } });
                              claimChest('en', node.id, node.chestGems || 20);
                            }
                            return;
                          }
                          if (node.kind === 'story' && node.story) {
                            playTap();
                            setActiveStoryNode({ node, nextNodeId: nextNode?.id });
                            return;
                          }
                          playTap();
                          setActiveLessonNode({
                            node,
                            section: sec,
                            nextNodeId: nextNode?.id,
                          });
                        }}
                        className={`w-20 h-20 rounded-full border-4 border-b-8 flex items-center justify-center transition ${
                          !isUnlocked
                            ? 'bg-slate-200 dark:bg-[#22343B] border-slate-300 dark:border-[#37464F] text-slate-400 cursor-not-allowed'
                            : isChest
                            ? chestClaimed
                              ? 'bg-[#FFC800]/25 border-[#FFC800] text-[#FFC800]'
                              : 'bg-[#FFC800] border-[#E5B400] text-white active:translate-y-[3px] cursor-pointer animate-bounce'
                            : isDone
                            ? 'bg-[#FFC800] border-[#E5B400] text-white active:translate-y-[3px] cursor-pointer'
                            : 'text-white active:translate-y-[3px] cursor-pointer ring-4 ring-white/20 dark:ring-[#131F24]'
                        }`}
                        style={
                          isUnlocked && !isChest && !isDone
                            ? { backgroundColor: sec.accentColor, borderColor: sec.lipColor }
                            : undefined
                        }
                      >
                        {renderNodeIcon(node.kind, isDone, !isUnlocked)}
                      </button>

                      <span className="text-xs font-extrabold text-center max-w-[130px] leading-tight">
                        {node.titleUz}
                      </span>
                      {!isChest && node.kind !== 'story' && isUnlocked && (
                        <span className="text-[10px] font-black text-slate-400">
                          {Math.min(stagesDone, totalStages)}/{totalStages} bosqich
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Post-Section-10 Free Review Card */}
      <div
        className={`rounded-3xl border-2 p-5 flex items-center justify-between gap-4 ${
          sec10Done
            ? 'border-[#FFC800] bg-[#FFC800]/10'
            : 'border-slate-200 dark:border-[#37464F] bg-slate-50 dark:bg-[#1A2C32]'
        }`}
      >
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#FFC800]">
            <Sparkles className="w-4 h-4" />
            <span>Erkin takrorlash</span>
          </div>
          <h3 className="text-lg font-black mt-0.5">Cheksiz mustahkamlash rejimi</h3>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {sec10Done
              ? '10-bo‘lim yakunlandi! Istalgan payt tasodifiy mashqlarni ishlang.'
              : '10-bo‘limni yakunlang yoki hoziroq qisqa takrorlashni sinab ko‘ring.'}
          </p>
        </div>
        <button
          onClick={() => setFreeReviewMode(true)}
          className="shrink-0 px-4 py-3 rounded-2xl bg-[#FFC800] border-2 border-[#E5B400] border-b-4 text-[#131F24] font-black text-xs cursor-pointer"
        >
          BOSHLASH
        </button>
      </div>

      {/* Guidebook Modal */}
      {guideSection && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-black uppercase text-[#22C55E]">
                  {guideSection.number}-bo‘lim qo‘llanmasi
                </div>
                <h3 className="text-xl font-black">{guideSection.titleUz}</h3>
              </div>
              <button
                onClick={() => setGuideSection(null)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#131F24] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
              {guideSection.guidebook.summaryUz}
            </p>

            <div>
              <h4 className="text-xs font-black uppercase text-[#1CB0F6] mb-2">Asosiy qoidalar</h4>
              <ul className="flex flex-col gap-2">
                {guideSection.guidebook.rulesUz.map((rule, i) => (
                  <li
                    key={i}
                    className="text-sm font-bold p-3 rounded-2xl bg-slate-50 dark:bg-[#131F24] border border-slate-200 dark:border-[#37464F]"
                  >
                    {rule}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-black uppercase text-[#FF9600] mb-2">Muhim iboralar</h4>
              <div className="flex flex-col gap-2">
                {guideSection.guidebook.examples.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => speakText(ex.target, 'en-US', 1)}
                    className="text-left p-3 rounded-2xl bg-slate-50 dark:bg-[#131F24] border border-slate-200 dark:border-[#37464F] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div>
                      <div className="font-black text-sm">{ex.target}</div>
                      <div className="text-xs font-bold text-slate-500">{ex.uz}</div>
                    </div>
                    <Volume2 className="w-4 h-4 text-[#1CB0F6] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
