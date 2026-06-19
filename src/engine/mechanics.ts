import type { Board, Piece, Square } from '../types'
import { Color, PieceType } from '../types'
import { opponent } from '../constants'
import { isSquareAttacked } from './moves'

export function getHomeSquares(piece: Piece): Square[] {
  const { type, color } = piece
  const backRow = color === Color.White ? 7 : 0
  const pawnRow = color === Color.White ? 6 : 1

  switch (type) {
    case PieceType.Queen:
      return [{ row: backRow, col: 3 }]
    case PieceType.Rook:
      return [{ row: backRow, col: 0 }, { row: backRow, col: 7 }]
    case PieceType.Knight:
      return [{ row: backRow, col: 1 }, { row: backRow, col: 6 }]
    case PieceType.Bishop:
      return [{ row: backRow, col: 2 }, { row: backRow, col: 5 }]
    case PieceType.Pawn:
      return Array.from({ length: 8 }, (_, i) => ({ row: pawnRow, col: i }))
    case PieceType.King:
      return []
  }
}

export function getTransformableTypes(): PieceType[] {
  return [
    PieceType.Queen,
    PieceType.Rook,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Pawn,
  ]
}

export function randomTransform(currentType: PieceType): PieceType {
  const options = getTransformableTypes()
  const filtered = options.filter(t => t !== currentType)
  return filtered[Math.floor(Math.random() * filtered.length)]
}

export function getValidReservePlacements(
  board: Board,
  color: Color,
  piece: Piece
): Square[] {
  const homeSquares = getHomeSquares(piece)
  const squares: Square[] = []
  for (const sq of homeSquares) {
    const occupant = board[sq.row][sq.col]
    const testBoard = board.map(row => row.map(cell => (cell ? { ...cell } : null)))
    testBoard[sq.row][sq.col] = { ...piece }
    if (isSquareAttacked(testBoard, sq.row, sq.col, opponent(color))) continue
    if (occupant === null || occupant.color !== color) {
      squares.push(sq)
    }
  }
  return squares
}

export type PlacementInfo = { square: Square; isEnemy: boolean }

export function getPlacementInfo(
  board: Board,
  color: Color,
  piece: Piece
): PlacementInfo[] {
  const homeSquares = getHomeSquares(piece)
  const result: PlacementInfo[] = []
  for (const sq of homeSquares) {
    const occupant = board[sq.row][sq.col]
    if (occupant && occupant.color === color) continue
    const testBoard = board.map(row => row.map(cell => (cell ? { ...cell } : null)))
    testBoard[sq.row][sq.col] = { ...piece }
    if (isSquareAttacked(testBoard, sq.row, sq.col, opponent(color))) continue
    result.push({ square: sq, isEnemy: occupant !== null })
  }
  return result
}

export function canPlaceReserve(
  board: Board,
  color: Color,
  reserve: Piece[]
): boolean {
  if (reserve.length === 0) return false
  for (const piece of reserve) {
    const placements = getValidReservePlacements(board, color, piece)
    if (placements.length > 0) return true
  }
  return false
}

export function getValidTransformPieces(
  board: Board,
  color: Color
): Square[] {
  const squares: Square[] = []
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c]
      if (!piece || piece.color !== color) continue
      if (piece.type === PieceType.King) continue
      if (piece.type === PieceType.Pawn && (r === 0 || r === 7)) continue
      squares.push({ row: r, col: c })
    }
  }
  return squares
}
