import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, X } from 'lucide-react';
import { MusicUnit } from '../../types';
import { NOTE_COLORS } from './musicCurriculum';
import { Mascot } from '../../components/Mascot';
import { useAppStore } from '../../store/useAppStore';
import { playCorrect, playMusicNote, playPop, playVictory, playWrong } from '../../audio/soundEngine';

const PIANO_KEYS = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];

const STAFF_Y: Record<string, number> = {
  C4: 76,
  D4: 69,
  E4: 62,
  F4: 55,
  G4: 48,
  A4: 41,
  B4: 34,
  C5: 27,
};

interface MusicLessonRunnerProps {
  unit: MusicUnit;
  onExit: () => void;
}

const RHYTHM_TILES = [
  { id: 'quarter', labelUz: 'Chorak nota (♩)', beats: 1, symbol: '♩' },
  { id: 'eighth', labelUz: 'Sakkizlik (♪)', beats: 0.5, symbol: '♪' },
  { id: 'half', labelUz: 'Yarim nota (𝅗𝅥)', beats: 2, symbol: '𝅗𝅥' },
  { id: 'rest', labelUz: 'Pauza (𝄽)', beats: 1, symbol: '𝄽' },
];

export const MusicLessonRunner: React.FC<MusicLessonRunnerProps> = ({ unit, onExit }) => {
  const { recordLessonCompletion, equippedOutfit } = useAppStore();

  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Falling notes game state
  const [fallingIdx, setFallingIdx] = useState(0);
  const [noteX, setNoteX] = useState(88); // % from left, slides down to hitZone ~18%
  const [judgment, setJudgment] = useState<'Mukammal!' | "Zo'r!" | "O'tkazdingiz" | null>(null);
  const rafRef = useRef<number | null>(null);

  // Rhythm fill state (2 dashed ? slots to complete 4/4 or 3/4)
  const [rhythmSlots, setRhythmSlots] = useState<(typeof RHYTHM_TILES[number] | null)[]>([null, null]);
  const [rhythmStatus, setRhythmStatus] = useState<'idle' | 'ok' | 'bad'>('idle');

  // Staff ID & Sound Match
  const [stepIdx, setStepIdx] = useState(0);
  const [staffStatus, setStaffStatus] = useState<'idle' | 'ok' | 'bad'>('idle');

  // Tap rhythm
  const [tapsDone, setTapsDone] = useState(0);

  // Scale build & Melody echo
  const [sequenceInput, setSequenceInput] = useState<string[]>([]);
  const [seqStatus, setSeqStatus] = useState<'idle' | 'ok' | 'bad'>('idle');

  const finishMusicUnit = (earnedScore = score) => {
    playVictory();
    confetti({ particleCount: 80, spread: 70 });
    recordLessonCompletion({
      courseId: 'music',
      musicUnitId: unit.id,
      baseXp: 20 + earnedScore * 2,
      isPerfect: true,
      correctCount: Math.max(3, earnedScore),
    });
    setFinished(true);
  };

  // Falling notes animation loop
  useEffect(() => {
    if (unit.kind !== 'falling_notes' || finished) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setNoteX((prev) => {
        const next = prev - dt * 28;
        if (next <= 6) {
          setJudgment("O'tkazdingiz");
          if (fallingIdx + 1 >= unit.notes.length) {
            finishMusicUnit();
            return 88;
          }
          setFallingIdx((i) => i + 1);
          return 88;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit.kind, fallingIdx, finished]);

  const handlePianoPress = (note: string) => {
    playMusicNote(note, 0.45);

    if (unit.kind === 'falling_notes') {
      const target = unit.notes[fallingIdx];
      if (note === target && noteX <= 36) {
        const isPerfect = noteX >= 12 && noteX <= 26;
        setJudgment(isPerfect ? 'Mukammal!' : "Zo'r!");
        setScore((s) => s + (isPerfect ? 2 : 1));
        if (fallingIdx + 1 >= unit.notes.length) {
          finishMusicUnit(score + 2);
        } else {
          setFallingIdx((i) => i + 1);
          setNoteX(88);
        }
      } else if (note !== target) {
        setJudgment("O'tkazdingiz");
      }
      return;
    }

    if (unit.kind === 'staff_id' || unit.kind === 'sound_match') {
      if (staffStatus !== 'idle') return;
      const target = unit.notes[stepIdx];
      if (note === target) {
        playCorrect();
        setStaffStatus('ok');
        setScore((s) => s + 2);
        setTimeout(() => {
          setStaffStatus('idle');
          if (stepIdx + 1 >= unit.notes.length) {
            finishMusicUnit(score + 2);
          } else {
            setStepIdx((i) => i + 1);
          }
        }, 650);
      } else {
        playWrong();
        setStaffStatus('bad');
        setTimeout(() => setStaffStatus('idle'), 500);
      }
      return;
    }

    if (unit.kind === 'scale_build' || unit.kind === 'melody_echo') {
      if (seqStatus !== 'idle') return;
      const targetSeq = unit.notes;
      const next = [...sequenceInput, note];
      setSequenceInput(next);
      const pos = next.length - 1;
      if (note !== targetSeq[pos]) {
        playWrong();
        setSeqStatus('bad');
        setTimeout(() => {
          setSequenceInput([]);
          setSeqStatus('idle');
        }, 650);
      } else if (next.length === targetSeq.length) {
        playCorrect();
        setSeqStatus('ok');
        setTimeout(() => finishMusicUnit(score + 5), 600);
      }
    }
  };

  const playTargetPrompt = () => {
    if (unit.kind === 'sound_match') {
      playMusicNote(unit.notes[stepIdx], 0.6);
    } else if (unit.kind === 'melody_echo' || unit.kind === 'scale_build') {
      unit.notes.forEach((n, i) => playMusicNote(n, 0.38, i * 0.42));
    } else if (unit.kind === 'rhythm_fill') {
      [0, 0.45, 0.9, 1.35].forEach((d) => playMusicNote('C4', 0.25, d));
    }
  };

  if (finished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-[#131F24] text-center gap-5">
        <Mascot mood="music" size={150} outfit={equippedOutfit} />
        <h2 className="text-3xl font-black text-[#CE82FF]">Mukammal! Musiqa darsi tugadi!</h2>
        <p className="font-bold text-slate-500 dark:text-slate-300">
          {unit.titleUz} · +{20 + score * 2} XP
        </p>
        <button
          onClick={onExit}
          className="w-full max-w-xs py-3.5 rounded-2xl bg-[#CE82FF] border-2 border-[#A568CC] border-b-4 text-white font-black cursor-pointer"
        >
          DAVOM ETISH
        </button>
      </div>
    );
  }

  const activeFallingNote = unit.notes[fallingIdx] || 'C4';
  const fallingColor = NOTE_COLORS[activeFallingNote] || NOTE_COLORS.C4;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#131F24] text-slate-900 dark:text-white">
      <header className="max-w-2xl w-full mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <button onClick={onExit} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] cursor-pointer">
          <X className="w-6 h-6" />
        </button>
        <div className="text-center">
          <div className="text-xs font-black uppercase text-[#CE82FF]">{unit.number}-bo‘lim</div>
          <div className="font-black text-sm">{unit.titleUz}</div>
        </div>
        <div className="text-xs font-black text-[#CE82FF]">{score} ball</div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 flex flex-col justify-between gap-4">
        {/* FALLING NOTES RHYTHM GAME */}
        {unit.kind === 'falling_notes' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl bg-[#F3E8FF] border-2 border-[#CE82FF] p-4 relative h-52 overflow-hidden flex items-center">
              <div className="z-10 flex items-center gap-2">
                <Mascot mood="music" size={90} outfit={equippedOutfit} />
              </div>
              {/* Hit line */}
              <div className="absolute left-[22%] inset-y-3 w-1.5 rounded-full bg-[#CE82FF]/60" />

              {/* Sliding note circle */}
              <div
                className="absolute w-14 h-14 rounded-full border-4 border-white shadow-lg flex items-center justify-center font-black text-white text-sm"
                style={{
                  left: `${noteX}%`,
                  backgroundColor: fallingColor.bg,
                  transform: 'translate(-50%, 0)',
                }}
              >
                {activeFallingNote.replace(/[0-9]/g, '')}
              </div>

              {judgment && (
                <div
                  className={`absolute top-3 right-4 px-3 py-1 rounded-xl font-black text-xs text-white ${
                    judgment === 'Mukammal!'
                      ? 'bg-[#22C55E]'
                      : judgment === "Zo'r!"
                      ? 'bg-[#1CB0F6]'
                      : 'bg-[#FF4B4B]'
                  }`}
                >
                  {judgment}
                </div>
              )}
            </div>
            <p className="text-center text-xs font-extrabold text-slate-400">
              Nota chiziqqa yetganda pastdagi mos pianino tugmasini bosing! ({fallingIdx + 1}/{unit.notes.length})
            </p>
          </div>
        )}

        {/* RHYTHM FILL ("Bo'sh joylarni to'ldiring") */}
        {unit.kind === 'rhythm_fill' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black">Bo‘sh joylarni to‘ldiring</h2>
              <button
                onClick={playTargetPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#CE82FF] text-white font-black text-xs cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Ritmni eshitish</span>
              </button>
            </div>

            {/* Music staff SVG with Treble Clef & Time Signature */}
            <div className="rounded-3xl bg-[#F3E8FF] border-2 border-[#CE82FF] p-4">
              <svg viewBox="0 0 320 90" className="w-full h-28">
                {[22, 34, 46, 58, 70].map((y) => (
                  <line key={y} x1="10" y1={y} x2="310" y2={y} stroke="#A855F7" strokeWidth="1.5" />
                ))}
                <text x="16" y="64" fontSize="48" fill="#6B21A8">𝄞</text>
                <text x="58" y="42" fontSize="20" fontWeight="900" fill="#6B21A8">4</text>
                <text x="58" y="66" fontSize="20" fontWeight="900" fill="#6B21A8">4</text>
                <text x="102" y="54" fontSize="34" fill="#1E293B">♩</text>
                <text x="148" y="54" fontSize="34" fill="#1E293B">♩</text>
              </svg>

              {/* Dashed ? slots */}
              <div className="flex items-center justify-center gap-3 mt-2">
                {rhythmSlots.map((slot, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() =>
                      setRhythmSlots((prev) => prev.map((x, i) => (i === sIdx ? null : x)))
                    }
                    className={`min-w-[110px] h-14 px-3 rounded-2xl border-2 font-black text-sm flex items-center justify-center cursor-pointer ${
                      slot
                        ? 'bg-white text-[#6B21A8] border-[#CE82FF] border-b-4'
                        : 'border-dashed border-[#A855F7] text-[#A855F7]'
                    }`}
                  >
                    {slot ? `${slot.symbol} ${slot.labelUz}` : '?'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {RHYTHM_TILES.map((tile) => (
                <button
                  key={tile.id}
                  onClick={() => {
                    playMusicNote('E4', 0.25);
                    const emptyIdx = rhythmSlots.findIndex((s) => s === null);
                    if (emptyIdx !== -1) {
                      setRhythmSlots((prev) =>
                        prev.map((x, i) => (i === emptyIdx ? tile : x))
                      );
                    }
                  }}
                  className="py-3.5 px-3 rounded-2xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] border-b-4 font-black text-sm cursor-pointer"
                >
                  {tile.symbol} {tile.labelUz}
                </button>
              ))}
            </div>

            {rhythmStatus !== 'idle' && (
              <div className={`text-center font-black ${rhythmStatus === 'ok' ? 'text-[#22C55E]' : 'text-[#FF4B4B]'}`}>
                {rhythmStatus === 'ok' ? 'Barakalla! Takt to‘g‘ri to‘ldi (4/4 = 4 zarba)!' : 'Jami 2 zarba bo‘lishi kerak (masalan, 2 ta chorak nota).'}
              </div>
            )}

            <button
              disabled={rhythmSlots.some((s) => s === null)}
              onClick={() => {
                const sum = (rhythmSlots[0]?.beats || 0) + (rhythmSlots[1]?.beats || 0);
                if (Math.abs(sum - 2) < 0.01) {
                  playCorrect();
                  setRhythmStatus('ok');
                  setTimeout(() => finishMusicUnit(5), 700);
                } else {
                  playWrong();
                  setRhythmStatus('bad');
                }
              }}
              className={`w-full py-3.5 rounded-2xl font-black border-2 border-b-4 ${
                rhythmSlots.every(Boolean)
                  ? 'bg-[#CE82FF] border-[#A568CC] text-white cursor-pointer'
                  : 'bg-slate-200 dark:bg-[#37464F] text-slate-400 border-transparent'
              }`}
            >
              TEKSHIRISH
            </button>
          </div>
        )}

        {/* STAFF ID / SOUND MATCH / SCALE BUILD / MELODY ECHO */}
        {['staff_id', 'sound_match', 'scale_build', 'melody_echo'].includes(unit.kind) && (
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl bg-[#F3E8FF] border-2 border-[#CE82FF] p-5 text-center text-[#581C87]">
              <h2 className="font-black text-lg mb-2">{unit.subtitleUz}</h2>
              {unit.kind === 'staff_id' ? (
                <svg viewBox="0 0 260 95" className="w-full h-28">
                  {[24, 38, 52, 66, 80].map((y) => (
                    <line key={y} x1="15" y1={y} x2="245" y2={y} stroke="#A855F7" strokeWidth="1.8" />
                  ))}
                  <text x="20" y="72" fontSize="54" fill="#6B21A8">𝄞</text>
                  <ellipse
                    cx="150"
                    cy={STAFF_Y[unit.notes[stepIdx]] || 55}
                    rx="11"
                    ry="8"
                    fill={NOTE_COLORS[unit.notes[stepIdx]]?.bg || '#CE82FF'}
                  />
                  <line
                    x1="160"
                    y1={STAFF_Y[unit.notes[stepIdx]] || 55}
                    x2="160"
                    y2={(STAFF_Y[unit.notes[stepIdx]] || 55) - 32}
                    stroke="#1E293B"
                    strokeWidth="2.5"
                  />
                </svg>
              ) : (
                <button
                  onClick={playTargetPrompt}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#CE82FF] text-white font-black border-b-4 border-[#A568CC] cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Kuyni / Notani eshitish</span>
                </button>
              )}

              {(unit.kind === 'scale_build' || unit.kind === 'melody_echo') && (
                <div className="mt-3 flex justify-center gap-1.5 flex-wrap">
                  {unit.notes.map((n, i) => (
                    <span
                      key={i}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        i < sequenceInput.length
                          ? 'bg-[#22C55E] text-white'
                          : 'bg-white/70 text-slate-500'
                      }`}
                    >
                      {i < sequenceInput.length ? n.replace(/[0-9]/g, '') : '?'}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAP RHYTHM */}
        {unit.kind === 'tap_rhythm' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-5">
            <Mascot mood="music" size={120} outfit={equippedOutfit} />
            <h2 className="text-xl font-black text-center">
              3/4 Vals ritmida tugmani 6 marta bosing ({tapsDone}/6)
            </h2>
            <button
              onClick={() => {
                playMusicNote(tapsDone % 3 === 0 ? 'G4' : 'C4', 0.35);
                const next = tapsDone + 1;
                setTapsDone(next);
                if (next >= 6) finishMusicUnit(6);
              }}
              className="w-40 h-40 rounded-full bg-[#CE82FF] border-4 border-[#A568CC] border-b-8 text-white font-black text-xl active:translate-y-1 cursor-pointer shadow-xl"
            >
              URISH 🥁
            </button>
          </div>
        )}

        {/* Interactive Piano Keyboard (C4..C5) */}
        {unit.kind !== 'rhythm_fill' && unit.kind !== 'tap_rhythm' && (
          <div className="grid grid-cols-8 gap-1.5 pt-2">
            {PIANO_KEYS.map((note) => {
              const c = NOTE_COLORS[note];
              return (
                <button
                  key={note}
                  type="button"
                  onClick={() => handlePianoPress(note)}
                  className="h-28 sm:h-32 rounded-2xl border-2 border-b-[6px] text-white font-black text-xs sm:text-sm flex flex-col items-center justify-end pb-3 active:translate-y-[3px] active:border-b-2 transition cursor-pointer"
                  style={{ backgroundColor: c.bg, borderColor: c.lip }}
                >
                  <span>{note.replace(/[0-9]/g, '')}</span>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
