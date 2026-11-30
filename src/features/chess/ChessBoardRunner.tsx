import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { ChessPuzzle } from '../../types';
import {
  applyMoveUci,
  ChessPiece,
  coordsToSquare,
  getGameStatus,
  getLegalMoves,
  INITIAL_CHESS_FEN,
  parseFen,
  pickAiMove,
  squareToCoords,
} from './chessEngine';
import { CharacterAvatar } from '../../components/Characters';
import { useAppStore } from '../../store/useAppStore';
import { playCorrect, playPop, playTap, playVictory, playWrong } from '../../audio/soundEngine';

const PieceSvg: React.FC<{ piece: ChessPiece }> = ({ piece }) => {
  const isWhite = piece.color === 'w';
  const fill = isWhite ? '#B8CEE0' : '#334155';
  const stroke = isWhite ? '#334155' : '#0F172A';
  const glyphMap: Record<string, string> = {
    k: '♚',
    q: '♛',
    r: '♜',
    b: '♝',
    n: '♞',
    p: '♟',
  };
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8 sm:w-9 sm:h-9 select-none drop-shadow-sm">
      <text
        x="20"
        y="30"
        textAnchor="middle"
        fontSize="29"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.2"
      >
        {glyphMap[piece.type]}
      </text>
    </svg>
  );
};

interface ChessBoardRunnerProps {
  mode: 'puzzles' | 'vs_coach';
  unitTitleUz: string;
  puzzles?: ChessPuzzle[];
  aiDifficulty?: 1 | 2 | 3;
  onExit: () => void;
}

export const ChessBoardRunner: React.FC<ChessBoardRunnerProps> = ({
  mode,
  unitTitleUz,
  puzzles = [],
  aiDifficulty = 2,
  onExit,
}) => {
  const { recordLessonCompletion } = useAppStore();

  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const currentPuzzle = puzzles[puzzleIdx];

  const [state, setState] = useState(() =>
    parseFen(mode === 'puzzles' && currentPuzzle ? currentPuzzle.fen : INITIAL_CHESS_FEN)
  );
  const [selectedSq, setSelectedSq] = useState<string | null>(null);
  const [showHintArrow, setShowHintArrow] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'solved' | 'wrong' | 'ai_over'>('idle');
  const [coachBanner, setCoachBanner] = useState('');
  const [solvedCount, setSolvedCount] = useState(0);

  const legalMoves = useMemo(() => getLegalMoves(state), [state]);
  const targetSquaresForSelected = useMemo(
    () => (selectedSq ? legalMoves.filter((m) => m.from === selectedSq).map((m) => m.to) : []),
    [legalMoves, selectedSq]
  );

  const loadPuzzleAt = (idx: number) => {
    const p = puzzles[idx];
    if (!p) return;
    setPuzzleIdx(idx);
    setState(parseFen(p.fen));
    setSelectedSq(null);
    setShowHintArrow(false);
    setFeedback('idle');
    setCoachBanner('');
  };

  const handleSquareTap = (sq: string) => {
    if (feedback === 'solved' || feedback === 'ai_over') return;
    const [r, c] = squareToCoords(sq);
    const clickedPiece = state.board[r][c];

    if (selectedSq && targetSquaresForSelected.includes(sq)) {
      const candidateUci = `${selectedSq}${sq}`;
      const matchMove = legalMoves.find(
        (m) => m.from === selectedSq && m.to === sq && (!m.promotion || m.promotion === 'q')
      );
      const uci = matchMove ? matchMove.uci : candidateUci;

      if (mode === 'puzzles' && currentPuzzle) {
        const expected = currentPuzzle.solutionUci;
        if (uci === expected || uci.slice(0, 4) === expected.slice(0, 4)) {
          const next = applyMoveUci(state, uci);
          if (next) setState(next);
          playCorrect();
          setSolvedCount((s) => s + 1);
          setFeedback('solved');
          setShowHintArrow(false);
          setCoachBanner("Ajoyib yurish! To'liq to'g'ri!");
          recordLessonCompletion({
            courseId: 'chess',
            chessPuzzleId: currentPuzzle.id,
            baseXp: 15,
            isPerfect: !showHintArrow,
            correctCount: 1,
          });
        } else {
          playWrong();
          setShowHintArrow(true);
          setFeedback('wrong');
          setCoachBanner("Yana bir bor urinib ko'ring — kulrang strelkaga e'tibor bering.");
        }
        setSelectedSq(null);
        return;
      }

      // vs Coach mode
      const afterPlayer = applyMoveUci(state, uci);
      if (!afterPlayer) return;
      playPop();
      setState(afterPlayer);
      setSelectedSq(null);

      const st = getGameStatus(afterPlayer);
      if (st === 'checkmate') {
        playVictory();
        confetti({ particleCount: 70, spread: 60 });
        setFeedback('ai_over');
        setCoachBanner('Tabriklayman! Siz Professor Sherga mat qo‘ydingiz!');
        return;
      }
      if (st === 'stalemate') {
        setFeedback('ai_over');
        setCoachBanner('Durang (Pat)! Qiziqarli o‘yin bo‘ldi.');
        return;
      }

      // AI response
      setTimeout(() => {
        const aiMv = pickAiMove(afterPlayer, aiDifficulty);
        if (!aiMv) return;
        const afterAi = applyMoveUci(afterPlayer, aiMv.uci);
        if (!afterAi) return;
        setState(afterAi);
        const st2 = getGameStatus(afterAi);
        if (st2 === 'checkmate') {
          setFeedback('ai_over');
          setCoachBanner('Professor Sher g‘alaba qozondi! Yana urinib ko‘ring.');
        } else if (st2 === 'check') {
          setCoachBanner('Shox! Shohingizni himoya qiling.');
        }
      }, 320);
      return;
    }

    if (clickedPiece && clickedPiece.color === state.turn) {
      playTap();
      setSelectedSq(sq);
      if (feedback === 'wrong') setFeedback('idle');
    } else {
      setSelectedSq(null);
    }
  };

  // Highlighted instruction sentence with purple word
  const renderInstruction = () => {
    if (mode === 'vs_coach') {
      return coachBanner || 'Professor Sher bilan shaxmat o‘ynang! Oq donalarda boshlang.';
    }
    if (!currentPuzzle) return '';
    const text = currentPuzzle.instructionUz;
    const hw = currentPuzzle.highlightWordUz;
    if (!hw || !text.includes(hw)) return text;
    const idx = text.indexOf(hw);
    return (
      <>
        {text.slice(0, idx)}
        <span className="text-[#CE82FF] font-black">{hw}</span>
        {text.slice(idx + hw.length)}
      </>
    );
  };

  // Arrow coordinates for hint overlay
  const arrowCoords = useMemo(() => {
    if (!showHintArrow || !currentPuzzle) return null;
    const [fr, fc] = squareToCoords(currentPuzzle.hintFrom);
    const [tr, tc] = squareToCoords(currentPuzzle.hintTo);
    return {
      x1: fc * 12.5 + 6.25,
      y1: fr * 12.5 + 6.25,
      x2: tc * 12.5 + 6.25,
      y2: tr * 12.5 + 6.25,
    };
  }, [showHintArrow, currentPuzzle]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#131F24] text-slate-900 dark:text-white">
      <header className="max-w-xl w-full mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <button onClick={onExit} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] cursor-pointer">
          <X className="w-6 h-6" />
        </button>
        <div className="flex-1 text-center">
          <div className="text-xs font-black uppercase text-[#00CD9C]">
            {mode === 'puzzles'
              ? `Jumboq ${puzzleIdx + 1} / ${puzzles.length}`
              : 'Murabbiyga qarshi o‘yin'}
          </div>
          <div className="font-black text-sm">{unitTitleUz}</div>
        </div>
        {mode === 'vs_coach' ? (
          <button
            onClick={() => {
              setState(parseFen(INITIAL_CHESS_FEN));
              setFeedback('idle');
              setCoachBanner('');
              setSelectedSq(null);
            }}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#1A2C32] cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        ) : (
          <div className="text-xs font-black text-[#00CD9C]">{solvedCount}✓</div>
        )}
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-3 flex flex-col items-center justify-center gap-4">
        {/* Coach Professor Sher speech bubble */}
        <div className="w-full flex items-center gap-3">
          <CharacterAvatar id="sher" size={62} />
          <div className="flex-1 rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-3.5 text-sm sm:text-base font-extrabold">
            {renderInstruction()}
          </div>
        </div>

        {/* Pale Gray 8x8 Chessboard */}
        <div className="relative w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden border-4 border-[#94A3B8] dark:border-[#37464F] shadow-xl">
          <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
            {state.board.map((row, r) =>
              row.map((piece, c) => {
                const sq = coordsToSquare(r, c);
                const isLight = (r + c) % 2 === 0;
                const isSelected = selectedSq === sq;
                const isLegalTarget = targetSquaresForSelected.includes(sq);
                const isPulsePiece =
                  mode === 'puzzles' &&
                  feedback !== 'solved' &&
                  currentPuzzle?.hintFrom === sq;

                return (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => handleSquareTap(sq)}
                    className={`relative flex items-center justify-center cursor-pointer transition ${
                      isSelected
                        ? 'bg-[#86EFAC]'
                        : isLegalTarget
                        ? isLight
                          ? 'bg-[#BAE6FD]'
                          : 'bg-[#7DD3FC]'
                        : isLight
                        ? 'bg-[#F1F5F9]'
                        : 'bg-[#CBD5E1]'
                    }`}
                  >
                    {isPulsePiece && (
                      <span className="absolute inset-1 rounded-full border-4 border-[#22C55E] animate-ping opacity-60 pointer-events-none" />
                    )}
                    {isPulsePiece && (
                      <span className="absolute inset-1 rounded-full border-2 border-[#22C55E] pointer-events-none" />
                    )}
                    {isLegalTarget && !piece && (
                      <span className="w-3 h-3 rounded-full bg-[#0284C7]/60" />
                    )}
                    {piece && <PieceSvg piece={piece} />}
                  </button>
                );
              })
            )}
          </div>

          {/* Gray Hint Arrow after wrong attempt */}
          {arrowCoords && (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <defs>
                <marker
                  id="chessHintHead"
                  markerWidth="4"
                  markerHeight="4"
                  refX="2.2"
                  refY="2"
                  orient="auto"
                >
                  <polygon points="0 0, 4 2, 0 4" fill="#64748B" />
                </marker>
              </defs>
              <line
                x1={arrowCoords.x1}
                y1={arrowCoords.y1}
                x2={arrowCoords.x2}
                y2={arrowCoords.y2}
                stroke="#64748B"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.85"
                markerEnd="url(#chessHintHead)"
              />
            </svg>
          )}
        </div>

        {coachBanner && mode === 'puzzles' && (
          <div
            className={`w-full rounded-2xl p-3 text-sm font-black text-center ${
              feedback === 'solved'
                ? 'bg-[#22C55E]/20 text-[#16A34A] dark:text-[#4ADE80]'
                : 'bg-[#FF4B4B]/20 text-[#FF4B4B]'
            }`}
          >
            {coachBanner}
          </div>
        )}
      </main>

      <footer className="max-w-xl w-full mx-auto px-4 py-4">
        {mode === 'puzzles' && feedback === 'solved' && (
          <button
            onClick={() => {
              if (puzzleIdx + 1 < puzzles.length) {
                loadPuzzleAt(puzzleIdx + 1);
              } else {
                playVictory();
                confetti({ particleCount: 80, spread: 70 });
                onExit();
              }
            }}
            className="w-full py-3.5 rounded-2xl bg-[#00CD9C] border-2 border-[#059669] border-b-4 text-white font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            <span>{puzzleIdx + 1 < puzzles.length ? 'KEYINGI JUMBOQ' : 'BO‘LIMNI YAKUNLASH'}</span>
          </button>
        )}
      </footer>
    </div>
  );
};
