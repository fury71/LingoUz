import React, { useState } from 'react';
import { MessageSquare, Play, Sparkles } from 'lucide-react';
import { CONVERSATION_SCENES } from './scenesData';
import { ScenePlayer } from './ScenePlayer';
import { ConversationScene } from '../../types';
import { FlagSvg } from '../../components/FlagSvg';
import { playPop } from '../../audio/soundEngine';

export const ScenesHub: React.FC = () => {
  const [activeScene, setActiveScene] = useState<{
    scene: ConversationScene;
    mode: 'guided' | 'roleplay';
  } | null>(null);

  if (activeScene) {
    return (
      <ScenePlayer
        scene={activeScene.scene}
        initialMode={activeScene.mode}
        onExit={() => setActiveScene(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-8">
      <div className="rounded-3xl bg-[#FF4B4B] border-b-4 border-[#EA2B2B] p-5 text-white flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-black uppercase opacity-90">Jonli muloqot sahnalari</div>
          <h1 className="text-xl sm:text-2xl font-black">Hayotiy suhbatlar va AI Rol o‘yini</h1>
          <p className="text-xs font-bold opacity-90 mt-0.5">
            Kafe, aeroport, mehmonxona, bozor, shifoxona va sinfxonada real dialoglar
          </p>
        </div>
        <MessageSquare className="w-9 h-9 opacity-85 shrink-0" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CONVERSATION_SCENES.map((scene) => (
          <div
            key={scene.id}
            className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase text-[#1CB0F6]">
                  <FlagSvg code={scene.courseId} className="w-5 h-3.5" />
                  <span>{scene.targetLanguage}</span>
                </div>
                <h3 className="font-black text-base mt-1">{scene.titleUz}</h3>
                <p className="text-xs font-bold text-slate-500 mt-0.5">{scene.subtitleUz}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  playPop();
                  setActiveScene({ scene, mode: 'guided' });
                }}
                className="flex-1 py-2.5 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Dialog</span>
              </button>
              <button
                onClick={() => {
                  playPop();
                  setActiveScene({ scene, mode: 'roleplay' });
                }}
                className="flex-1 py-2.5 rounded-2xl bg-[#CE82FF] border-2 border-[#A568CC] border-b-4 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Rol o‘yini</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
