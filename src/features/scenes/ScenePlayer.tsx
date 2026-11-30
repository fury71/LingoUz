import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Eye, EyeOff, Mic, Send, Sparkles, Volume2, X } from 'lucide-react';
import { ConversationScene } from '../../types';
import { IsometricRoomSvg } from './IsometricRoomSvg';
import { useAppStore } from '../../store/useAppStore';
import { useAiAssistant } from '../../hooks/useAiAssistant';
import { playCorrect, playPop, playTap, playVictory, playWrong, speakText } from '../../audio/soundEngine';

interface ScenePlayerProps {
  scene: ConversationScene;
  initialMode?: 'guided' | 'roleplay';
  onExit: () => void;
}

export const ScenePlayer: React.FC<ScenePlayerProps> = ({
  scene,
  initialMode = 'guided',
  onExit,
}) => {
  const { recordLessonCompletion } = useAppStore();
  const { sendRoleplay, loading: aiLoading } = useAiAssistant();

  const [mode, setMode] = useState<'guided' | 'roleplay'>(initialMode);
  const [turnIdx, setTurnIdx] = useState(0);
  const [showUz, setShowUz] = useState(true);
  const [hintPop, setHintPop] = useState<string | null>(null);
  const [selectedEx, setSelectedEx] = useState<number | null>(null);
  const [exState, setExState] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [finished, setFinished] = useState(false);

  // AI Roleplay chat
  const [chatHistory, setChatHistory] = useState<
    { role: 'user' | 'model'; text: string; uz?: string; correctionUz?: string }[]
  >([
    {
      role: 'model',
      text: scene.turns[0]?.text || 'Hello! Welcome!',
      uz: scene.turns[0]?.translationUz || 'Salom! Xush kelibsiz!',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [roleplayScore, setRoleplayScore] = useState(0);

  const turn = scene.turns[turnIdx];

  const handleContinueGuided = () => {
    playTap();
    if (turn?.exercise && exState === 'idle') return;
    if (turnIdx + 1 >= scene.turns.length) {
      playVictory();
      confetti({ particleCount: 70, spread: 60 });
      recordLessonCompletion({
        courseId: scene.courseId,
        baseXp: 20,
        isPerfect: true,
        correctCount: scene.turns.length,
      });
      setFinished(true);
    } else {
      const nextTurn = scene.turns[turnIdx + 1];
      setTurnIdx(turnIdx + 1);
      setSelectedEx(null);
      setExState('idle');
      setHintPop(null);
      if (nextTurn) speakText(nextTurn.text, scene.speechLang, 1);
    }
  };

  const handleSendRoleplay = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const msg = chatInput.trim();
    if (!msg || aiLoading) return;
    playPop();
    setChatInput('');
    const updatedHistory = [...chatHistory, { role: 'user' as const, text: msg }];
    setChatHistory(updatedHistory);

    const res = await sendRoleplay({
      sceneTitle: scene.titleUz,
      characterName: scene.characters[0] || 'Ayiq',
      targetLanguage: scene.targetLanguage,
      history: updatedHistory.map((h) => ({ role: h.role, text: h.text })),
      userMessage: msg,
      turnCount: updatedHistory.length,
    });

    setRoleplayScore((s) => s + (res.scoreDelta || 7));
    speakText(res.reply, scene.speechLang, 1);
    setChatHistory((prev) => [
      ...prev,
      {
        role: 'model',
        text: res.reply,
        uz: res.replyUz,
        correctionUz: res.correctionUz,
      },
    ]);
  };

  const handleVoicePrompt = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setChatInput('Hello, how much is a cup of tea?');
      return;
    }
    const rec = new SpeechRec() as {
      lang: string;
      onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
      start: () => void;
    };
    rec.lang = scene.speechLang;
    rec.onresult = (ev) => {
      setChatInput(ev.results?.[0]?.[0]?.transcript || '');
    };
    rec.start();
  };

  if (finished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-[#131F24] text-center gap-5">
        <IsometricRoomSvg roomType={scene.roomType} characters={scene.characters} />
        <h2 className="text-3xl font-black text-[#FF4B4B]">Sahna muvaffaqiyatli tugadi!</h2>
        <p className="font-bold text-slate-500">+20 XP va +5 olmos oldingiz.</p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setFinished(false);
              setMode('roleplay');
            }}
            className="px-5 py-3.5 rounded-2xl bg-[#CE82FF] border-2 border-[#A568CC] border-b-4 text-white font-black cursor-pointer"
          >
            AI bilan erkin suhbat
          </button>
          <button
            onClick={onExit}
            className="px-5 py-3.5 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black cursor-pointer"
          >
            DAVOM ETISH
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#131F24] text-slate-900 dark:text-white">
      <header className="max-w-2xl w-full mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-2">
        <button onClick={onExit} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] cursor-pointer">
          <X className="w-6 h-6" />
        </button>
        <div className="flex rounded-xl bg-slate-100 dark:bg-[#1A2C32] p-1">
          <button
            onClick={() => setMode('guided')}
            className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
              mode === 'guided' ? 'bg-[#1CB0F6] text-white' : 'text-slate-400'
            }`}
          >
            Suhbat darsi
          </button>
          <button
            onClick={() => setMode('roleplay')}
            className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer ${
              mode === 'roleplay' ? 'bg-[#CE82FF] text-white' : 'text-slate-400'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>AI Rol o‘yini</span>
          </button>
        </div>
        <button
          onClick={() => setShowUz((v) => !v)}
          className="p-2 rounded-xl bg-slate-100 dark:bg-[#1A2C32] text-slate-500 cursor-pointer"
          title="O'zbekcha tarjimani ko'rsatish"
        >
          {showUz ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
        </button>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-3 flex flex-col gap-4">
        <IsometricRoomSvg
          roomType={scene.roomType}
          characters={scene.characters}
          activeCharacter={mode === 'guided' ? turn?.characterId : scene.characters[0]}
        />

        {mode === 'guided' && turn ? (
          <div className="flex flex-col gap-4 mt-1">
            {/* Blue Uppercase Name Tag + Speech Bubble + Round Continue Arrow */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-[#1CB0F6] px-2">
                {turn.speaker}
              </span>
              <div className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex-1">
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => speakText(turn.text, scene.speechLang, 1)}
                      className="shrink-0 p-2 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                    <div className="text-lg font-black flex flex-wrap gap-x-1.5">
                      {turn.text.split(' ').map((raw, i) => {
                        const clean = raw.replace(/[.,!?¡¿]/g, '');
                        const hint = turn.wordHints?.[clean];
                        return hint ? (
                          <button
                            key={i}
                            onClick={() => setHintPop(`${clean} → ${hint}`)}
                            className="underline decoration-dotted decoration-2 underline-offset-4 decoration-[#1CB0F6] cursor-pointer"
                          >
                            {raw}
                          </button>
                        ) : (
                          <span key={i}>{raw}</span>
                        );
                      })}
                    </div>
                  </div>
                  {showUz && (
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2 pl-11">
                      {turn.translationUz}
                    </div>
                  )}
                  {hintPop && (
                    <div className="mt-2 ml-11 px-2.5 py-1 rounded-lg bg-[#1CB0F6]/15 text-[#1CB0F6] text-xs font-black inline-block">
                      {hintPop}
                    </div>
                  )}
                </div>

                {/* Round white continue arrow button */}
                {(!turn.exercise || exState === 'ok') && (
                  <button
                    onClick={handleContinueGuided}
                    aria-label="Keyingi jumla"
                    className="w-12 h-12 shrink-0 rounded-full bg-white text-[#1CB0F6] border-2 border-slate-200 border-b-4 shadow flex items-center justify-center active:translate-y-[2px] cursor-pointer"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </button>
                )}
              </div>
            </div>

            {/* Embedded comprehension check on turn */}
            {turn.exercise && (
              <div className="rounded-3xl border-2 border-[#FF4B4B]/40 bg-[#FF4B4B]/5 p-4 flex flex-col gap-2.5">
                <div className="font-black text-sm">{turn.exercise.promptUz}</div>
                <div className="flex flex-col gap-2">
                  {turn.exercise.options.map((opt, idx) => (
                    <button
                      key={idx}
                      disabled={exState === 'ok'}
                      onClick={() => {
                        setSelectedEx(idx);
                        if (idx === turn.exercise!.correctIndex) {
                          playCorrect();
                          setExState('ok');
                        } else {
                          playWrong();
                          setExState('bad');
                        }
                      }}
                      className={`px-4 py-2.5 rounded-2xl border-2 border-b-4 text-left font-extrabold text-sm cursor-pointer ${
                        exState === 'ok' && idx === turn.exercise!.correctIndex
                          ? 'bg-[#22C55E]/20 border-[#22C55E]'
                          : exState === 'bad' && selectedEx === idx
                          ? 'bg-[#FF4B4B]/20 border-[#FF4B4B]'
                          : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="text-center text-xs font-black text-slate-400">
              {turnIdx + 1} / {scene.turns.length}
            </div>
          </div>
        ) : (
          /* AI ROLEPLAY MODE */
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-[#CE82FF]">AI Rol o‘yini ({scene.targetLanguage})</span>
              <span className="text-[#22C55E]">Ball: {roleplayScore}</span>
            </div>
            <div className="flex-1 max-h-56 overflow-y-auto flex flex-col gap-2.5 pr-1">
              {chatHistory.map((m, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl max-w-[88%] ${
                    m.role === 'user'
                      ? 'self-end bg-[#1CB0F6] text-white'
                      : 'self-start bg-slate-100 dark:bg-[#1A2C32] border border-slate-200 dark:border-[#37464F]'
                  }`}
                >
                  <div className="font-extrabold text-sm">{m.text}</div>
                  {showUz && m.uz && <div className="text-xs opacity-75 mt-1">{m.uz}</div>}
                  {m.correctionUz && (
                    <div className="text-[11px] font-bold text-[#22C55E] mt-1">
                      💡 {m.correctionUz}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendRoleplay} className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleVoicePrompt}
                className="p-3 rounded-2xl bg-[#1CB0F6]/15 text-[#1CB0F6] cursor-pointer"
              >
                <Mic className="w-5 h-5" />
              </button>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`${scene.targetLanguage} tilida javob yozing...`}
                className="flex-1 px-4 py-3 rounded-2xl bg-slate-100 dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] font-bold text-sm focus:outline-none focus:border-[#CE82FF]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="p-3 rounded-2xl bg-[#CE82FF] border-b-4 border-[#A568CC] text-white cursor-pointer"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
