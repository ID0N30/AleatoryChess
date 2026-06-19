import type { Board, Piece, Square } from './types'
import { Color, PieceType } from './types'

export const BOARD_SIZE = 8

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null))

  const backRank: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ]

  for (let c = 0; c < 8; c++) {
    board[0][c] = { type: backRank[c], color: Color.Black }
    board[1][c] = { type: PieceType.Pawn, color: Color.Black }
    board[6][c] = { type: PieceType.Pawn, color: Color.White }
    board[7][c] = { type: backRank[c], color: Color.White }
  }

  return board
}

export function createInitialGameState() {
  return {
    board: createInitialBoard(),
    currentTurn: Color.White,
    status: 'playing' as const,
    moveHistory: [] as Array<{ from: Square; to: Square }>,
    capturedPieces: { white: [] as Piece[], black: [] as Piece[] },
    reserve: { white: [] as Piece[], black: [] as Piece[] },
    transformUsed: { white: false, black: false },
    enPassantTarget: null as Square | null,
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    halfMoveClock: 0,
    fullMoveNumber: 1,
    selectedSquare: null as Square | null,
    legalMoves: [] as Square[],
    promoting: null as { from: Square; to: Square } | null,
    message: '',
    gameOver: false,
    winner: null as Color | null,
  }
}

export function squareEquals(a: Square, b: Square): boolean {
  return a.row === b.row && a.col === b.col
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8
}

export function opponent(color: Color): Color {
  return color === Color.White ? Color.Black : Color.White
}

export function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)))
}

export function squareName(sq: Square): string {
  const col = String.fromCharCode(97 + sq.col)
  const row = (8 - sq.row).toString()
  return `${col}${row}`
}
