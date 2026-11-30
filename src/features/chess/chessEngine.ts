export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface ChessPiece {
  color: PieceColor;
  type: PieceType;
}

export interface ChessMove {
  from: string; // e.g. 'e2'
  to: string;   // e.g. 'e4'
  promotion?: PieceType;
  uci: string;
}

export interface ChessState {
  board: (ChessPiece | null)[][]; // 8x8: row 0 = rank 8, row 7 = rank 1
  turn: PieceColor;
  castling: { wK: boolean; wQ: boolean; bK: boolean; bQ: boolean };
  enPassant: string | null;
  halfmove: number;
  fullmove: number;
}

const FILES = 'abcdefgh';

export function squareToCoords(sq: string): [number, number] {
  const col = FILES.indexOf(sq[0]);
  const rank = Number(sq[1]);
  return [8 - rank, col];
}

export function coordsToSquare(r: number, c: number): string {
  return `${FILES[c]}${8 - r}`;
}

export function parseFen(fen: string): ChessState {
  const parts = fen.trim().split(/\s+/);
  const rows = (parts[0] || '8/8/8/8/8/8/8/8').split('/');
  const board: (ChessPiece | null)[][] = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

  for (let r = 0; r < 8; r++) {
    let c = 0;
    const rowStr = rows[r] || '';
    for (const ch of rowStr) {
      if (ch >= '1' && ch <= '8') {
        c += Number(ch);
      } else if (c < 8) {
        const isWhite = ch === ch.toUpperCase();
        const type = ch.toLowerCase() as PieceType;
        if (['p', 'n', 'b', 'r', 'q', 'k'].includes(type)) {
          board[r][c] = { color: isWhite ? 'w' : 'b', type };
        }
        c++;
      }
    }
  }

  const turn: PieceColor = parts[1] === 'b' ? 'b' : 'w';
  const castlingStr = parts[2] || '-';
  const castling = {
    wK: castlingStr.includes('K'),
    wQ: castlingStr.includes('Q'),
    bK: castlingStr.includes('k'),
    bQ: castlingStr.includes('q'),
  };
  const enPassant = parts[3] && parts[3] !== '-' ? parts[3] : null;
  const halfmove = Number(parts[4] || 0);
  const fullmove = Number(parts[5] || 1);

  return { board, turn, castling, enPassant, halfmove, fullmove };
}

function cloneState(st: ChessState): ChessState {
  return {
    board: st.board.map((row) => row.map((cell) => (cell ? { ...cell } : null))),
    turn: st.turn,
    castling: { ...st.castling },
    enPassant: st.enPassant,
    halfmove: st.halfmove,
    fullmove: st.fullmove,
  };
}

export function isSquareAttacked(
  board: (ChessPiece | null)[][],
  r: number,
  c: number,
  byColor: PieceColor
): boolean {
  // Pawn attacks
  const pawnDir = byColor === 'w' ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pr = r + pawnDir;
    const pc = c + dc;
    if (pr >= 0 && pr < 8 && pc >= 0 && pc < 8) {
      const p = board[pr][pc];
      if (p && p.color === byColor && p.type === 'p') return true;
    }
  }

  // Knight attacks
  const knightDeltas = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightDeltas) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === 'n') return true;
    }
  }

  // King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const kr = r + dr;
      const kc = c + dc;
      if (kr >= 0 && kr < 8 && kc >= 0 && kc < 8) {
        const p = board[kr][kc];
        if (p && p.color === byColor && p.type === 'k') return true;
      }
    }
  }

  // Orthogonal rays (rook/queen)
  const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of ortho) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Diagonal rays (bishop/queen)
  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isKingInCheck(state: ChessState, color: PieceColor): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (p && p.color === color && p.type === 'k') {
        return isSquareAttacked(state.board, r, c, color === 'w' ? 'b' : 'w');
      }
    }
  }
  return false;
}

function applyRawMove(state: ChessState, move: ChessMove): ChessState {
  const next = cloneState(state);
  const [fr, fc] = squareToCoords(move.from);
  const [tr, tc] = squareToCoords(move.to);
  const piece = next.board[fr][fc];
  if (!piece) return next;

  // En passant capture
  if (piece.type === 'p' && move.to === state.enPassant && fc !== tc) {
    const capRow = piece.color === 'w' ? tr + 1 : tr - 1;
    next.board[capRow][tc] = null;
  }

  next.board[tr][tc] = move.promotion
    ? { color: piece.color, type: move.promotion }
    : piece;
  next.board[fr][fc] = null;

  // Castling rook movement
  if (piece.type === 'k' && Math.abs(tc - fc) === 2) {
    if (tc === 6) {
      next.board[fr][5] = next.board[fr][7];
      next.board[fr][7] = null;
    } else if (tc === 2) {
      next.board[fr][3] = next.board[fr][0];
      next.board[fr][0] = null;
    }
  }

  // Update castling flags
  if (piece.type === 'k') {
    if (piece.color === 'w') {
      next.castling.wK = false;
      next.castling.wQ = false;
    } else {
      next.castling.bK = false;
      next.castling.bQ = false;
    }
  }
  if (move.from === 'h1' || move.to === 'h1') next.castling.wK = false;
  if (move.from === 'a1' || move.to === 'a1') next.castling.wQ = false;
  if (move.from === 'h8' || move.to === 'h8') next.castling.bK = false;
  if (move.from === 'a8' || move.to === 'a8') next.castling.bQ = false;

  // Update enPassant
  if (piece.type === 'p' && Math.abs(tr - fr) === 2) {
    next.enPassant = coordsToSquare((fr + tr) / 2, fc);
  } else {
    next.enPassant = null;
  }

  next.turn = state.turn === 'w' ? 'b' : 'w';
  if (state.turn === 'b') next.fullmove += 1;
  return next;
}

export function getLegalMoves(state: ChessState): ChessMove[] {
  const moves: ChessMove[] = [];
  const color = state.turn;
  const enemy: PieceColor = color === 'w' ? 'b' : 'w';

  const pushMove = (fr: number, fc: number, tr: number, tc: number, promo?: PieceType) => {
    const from = coordsToSquare(fr, fc);
    const to = coordsToSquare(tr, tc);
    const uci = `${from}${to}${promo || ''}`;
    const candidate: ChessMove = { from, to, promotion: promo, uci };
    const after = applyRawMove(state, candidate);
    if (!isKingInCheck(after, color)) {
      moves.push(candidate);
    }
  };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (!p || p.color !== color) continue;

      if (p.type === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const promoRow = color === 'w' ? 0 : 7;

        const r1 = r + dir;
        if (r1 >= 0 && r1 < 8 && !state.board[r1][c]) {
          if (r1 === promoRow) {
            (['q', 'r', 'b', 'n'] as PieceType[]).forEach((pr) => pushMove(r, c, r1, c, pr));
          } else {
            pushMove(r, c, r1, c);
            const r2 = r + 2 * dir;
            if (r === startRow && !state.board[r2][c]) {
              pushMove(r, c, r2, c);
            }
          }
        }
        for (const dc of [-1, 1]) {
          const tc = c + dc;
          if (r1 >= 0 && r1 < 8 && tc >= 0 && tc < 8) {
            const target = state.board[r1][tc];
            const sq = coordsToSquare(r1, tc);
            if ((target && target.color === enemy) || sq === state.enPassant) {
              if (r1 === promoRow) {
                (['q', 'r', 'b', 'n'] as PieceType[]).forEach((pr) => pushMove(r, c, r1, tc, pr));
              } else {
                pushMove(r, c, r1, tc);
              }
            }
          }
        }
      } else if (p.type === 'n') {
        const deltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
        for (const [dr, dc] of deltas) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const target = state.board[nr][nc];
            if (!target || target.color !== color) pushMove(r, c, nr, nc);
          }
        }
      } else if (p.type === 'b' || p.type === 'r' || p.type === 'q') {
        const dirs =
          p.type === 'b'
            ? [[-1,-1],[-1,1],[1,-1],[1,1]]
            : p.type === 'r'
            ? [[-1,0],[1,0],[0,-1],[0,1]]
            : [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const target = state.board[nr][nc];
            if (!target) {
              pushMove(r, c, nr, nc);
            } else {
              if (target.color !== color) pushMove(r, c, nr, nc);
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (p.type === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
              const target = state.board[nr][nc];
              if (!target || target.color !== color) pushMove(r, c, nr, nc);
            }
          }
        }
        // Castling
        if (!isKingInCheck(state, color)) {
          const homeRow = color === 'w' ? 7 : 0;
          const canK = color === 'w' ? state.castling.wK : state.castling.bK;
          const canQ = color === 'w' ? state.castling.wQ : state.castling.bQ;
          if (
            canK &&
            r === homeRow &&
            c === 4 &&
            !state.board[homeRow][5] &&
            !state.board[homeRow][6] &&
            !isSquareAttacked(state.board, homeRow, 5, enemy) &&
            !isSquareAttacked(state.board, homeRow, 6, enemy)
          ) {
            pushMove(homeRow, 4, homeRow, 6);
          }
          if (
            canQ &&
            r === homeRow &&
            c === 4 &&
            !state.board[homeRow][3] &&
            !state.board[homeRow][2] &&
            !state.board[homeRow][1] &&
            !isSquareAttacked(state.board, homeRow, 3, enemy) &&
            !isSquareAttacked(state.board, homeRow, 2, enemy)
          ) {
            pushMove(homeRow, 4, homeRow, 2);
          }
        }
      }
    }
  }
  return moves;
}

export function applyMoveUci(state: ChessState, uci: string): ChessState | null {
  const legal = getLegalMoves(state);
  const found = legal.find(
    (m) => m.uci === uci || (m.promotion === 'q' && m.uci.slice(0, 4) === uci)
  );
  if (!found) return null;
  return applyRawMove(state, found);
}

export function getGameStatus(state: ChessState): 'playing' | 'check' | 'checkmate' | 'stalemate' {
  const legal = getLegalMoves(state);
  const inCheck = isKingInCheck(state, state.turn);
  if (legal.length === 0) {
    return inCheck ? 'checkmate' : 'stalemate';
  }
  return inCheck ? 'check' : 'playing';
}

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function evaluateBoard(state: ChessState): number {
  const status = getGameStatus(state);
  if (status === 'checkmate') {
    return state.turn === 'w' ? -100000 : 100000;
  }
  if (status === 'stalemate') return 0;

  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (!p) continue;
      const centerBonus = (3.5 - Math.abs(3.5 - r)) * 4 + (3.5 - Math.abs(3.5 - c)) * 4;
      const val = PIECE_VALUES[p.type] + centerBonus;
      score += p.color === 'w' ? val : -val;
    }
  }
  return score;
}

function minimax(
  state: ChessState,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): number {
  if (depth === 0) return evaluateBoard(state);
  const moves = getLegalMoves(state);
  if (moves.length === 0) return evaluateBoard(state);

  if (maximizing) {
    let best = -Infinity;
    for (const mv of moves) {
      const next = applyRawMove(state, mv);
      best = Math.max(best, minimax(next, depth - 1, alpha, beta, false));
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const mv of moves) {
      const next = applyRawMove(state, mv);
      best = Math.min(best, minimax(next, depth - 1, alpha, beta, true));
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

export function pickAiMove(state: ChessState, level: 1 | 2 | 3): ChessMove | null {
  const moves = getLegalMoves(state);
  if (moves.length === 0) return null;
  if (level === 1 && Math.random() < 0.45) {
    return moves[Math.floor(Math.random() * moves.length)];
  }
  const depth = level === 1 ? 1 : level === 2 ? 2 : 3;
  const maximizing = state.turn === 'w';
  let bestMove = moves[0];
  let bestVal = maximizing ? -Infinity : Infinity;

  for (const mv of moves) {
    const next = applyRawMove(state, mv);
    const val = minimax(next, depth - 1, -Infinity, Infinity, !maximizing);
    if (maximizing ? val > bestVal : val < bestVal) {
      bestVal = val;
      bestMove = mv;
    }
  }
  return bestMove;
}

export const INITIAL_CHESS_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
