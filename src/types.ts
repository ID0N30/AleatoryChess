export const PieceType = {
  King: 'king',
  Queen: 'queen',
  Rook: 'rook',
  Bishop: 'bishop',
  Knight: 'knight',
  Pawn: 'pawn',
} as const
export type PieceType = (typeof PieceType)[keyof typeof PieceType]

export const Color = {
  White: 'white',
  Black: 'black',
} as const
export type Color = (typeof Color)[keyof typeof Color]

export interface Piece {
  type: PieceType
  color: Color
}

export interface Square {
  row: number
  col: number
}

export type Board = (Piece | null)[][]

export const GameStatus = {
  Playing: 'playing',
  Check: 'check',
  Checkmate: 'checkmate',
  Stalemate: 'stalemate',
  Draw: 'draw',
} as const
export type GameStatus = (typeof GameStatus)[keyof typeof GameStatus]

export interface Move {
  from: Square
  to: Square
  captured?: Piece
  promotion?: PieceType
  castling?: 'kingside' | 'queenside'
  enPassant?: boolean
}

export interface GameState {
  board: Board
  currentTurn: Color
  status: GameStatus
  moveHistory: Move[]
  capturedPieces: { white: Piece[]; black: Piece[] }
  reserve: { white: Piece[]; black: Piece[] }
  transformUsed: { white: boolean; black: boolean }
  enPassantTarget: Square | null
  castlingRights: {
    whiteKingside: boolean
    whiteQueenside: boolean
    blackKingside: boolean
    blackQueenside: boolean
  }
  halfMoveClock: number
  fullMoveNumber: number
  selectedSquare: Square | null
  legalMoves: Square[]
  promoting: { from: Square; to: Square } | null
  message: string
  gameOver: boolean
  winner: Color | null
}
