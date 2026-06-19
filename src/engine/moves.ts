import type { Board, Square } from '../types'
import { Color, PieceType } from '../types'
import { inBounds, opponent } from '../constants'

function slideMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  directions: [number, number][]
): Square[] {
  const moves: Square[] = []
  for (const [dr, dc] of directions) {
    let r = row + dr
    let c = col + dc
    while (inBounds(r, c)) {
      const target = board[r][c]
      if (!target) {
        moves.push({ row: r, col: c })
      } else {
        if (target.color !== color) moves.push({ row: r, col: c })
        break
      }
      r += dr
      c += dc
    }
  }
  return moves
}

function pawnMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  enPassantTarget: Square | null
): Square[] {
  const moves: Square[] = []
  const dir = color === Color.White ? -1 : 1
  const startRow = color === Color.White ? 6 : 1

  const oneForward = board[row + dir]?.[col]
  if (oneForward === null && inBounds(row + dir, col)) {
    moves.push({ row: row + dir, col })
    if (row === startRow && board[row + 2 * dir]?.[col] === null) {
      moves.push({ row: row + 2 * dir, col })
    }
  }

  for (const dc of [-1, 1]) {
    const nc = col + dc
    if (!inBounds(row + dir, nc)) continue
    const target = board[row + dir][nc]
    if (target && target.color !== color) {
      moves.push({ row: row + dir, col: nc })
    }
    if (
      enPassantTarget &&
      enPassantTarget.row === row + dir &&
      enPassantTarget.col === nc
    ) {
      moves.push({ row: row + dir, col: nc })
    }
  }

  return moves
}

function knightMoves(board: Board, row: number, col: number, color: Color): Square[] {
  const moves: Square[] = []
  const offsets: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ]
  for (const [dr, dc] of offsets) {
    const r = row + dr
    const c = col + dc
    if (!inBounds(r, c)) continue
    const target = board[r][c]
    if (!target || target.color !== color) {
      moves.push({ row: r, col: c })
    }
  }
  return moves
}

function kingMoves(board: Board, row: number, col: number, color: Color): Square[] {
  const moves: Square[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const r = row + dr
      const c = col + dc
      if (!inBounds(r, c)) continue
      const target = board[r][c]
      if (!target || target.color !== color) {
        moves.push({ row: r, col: c })
      }
    }
  }
  return moves
}

export function getPseudoLegalMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  type: PieceType,
  enPassantTarget: Square | null
): Square[] {
  switch (type) {
    case PieceType.Pawn:
      return pawnMoves(board, row, col, color, enPassantTarget)
    case PieceType.Knight:
      return knightMoves(board, row, col, color)
    case PieceType.Bishop:
      return slideMoves(board, row, col, color, [[1, 1], [1, -1], [-1, 1], [-1, -1]])
    case PieceType.Rook:
      return slideMoves(board, row, col, color, [[0, 1], [0, -1], [1, 0], [-1, 0]])
    case PieceType.Queen:
      return slideMoves(board, row, col, color, [
        [0, 1], [0, -1], [1, 0], [-1, 0],
        [1, 1], [1, -1], [-1, 1], [-1, -1],
      ])
    case PieceType.King:
      return kingMoves(board, row, col, color)
  }
}

export function isSquareAttacked(
  board: Board,
  row: number,
  col: number,
  byColor: Color
): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c]
      if (!piece || piece.color !== byColor) continue

      if (piece.type === PieceType.Pawn) {
        const dir = byColor === Color.White ? -1 : 1
        if (r + dir === row && (c - 1 === col || c + 1 === col)) return true
        continue
      }

      const attackMoves = getPseudoLegalMoves(board, r, c, byColor, piece.type, null)
      if (attackMoves.some(m => m.row === row && m.col === col)) return true
    }
  }
  return false
}

export function findKing(board: Board, color: Color): Square | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c]
      if (p && p.type === PieceType.King && p.color === color) {
        return { row: r, col: c }
      }
    }
  }
  return null
}

export function isInCheck(board: Board, color: Color): boolean {
  const kingPos = findKing(board, color)
  if (!kingPos) return false
  return isSquareAttacked(board, kingPos.row, kingPos.col, opponent(color))
}

export function getLegalMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  type: PieceType,
  enPassantTarget: Square | null
): Square[] {
  const pseudoMoves = getPseudoLegalMoves(board, row, col, color, type, enPassantTarget)
  return pseudoMoves.filter(to => {
    const newBoard = board.map(r => r.map(c => (c ? { ...c } : null)))
    newBoard[to.row][to.col] = newBoard[row][col]
    newBoard[row][col] = null

    if (type === PieceType.Pawn && enPassantTarget && to.row === enPassantTarget.row && to.col === enPassantTarget.col) {
      newBoard[row][to.col] = null
    }

    return !isInCheck(newBoard, color)
  })
}

export function getAllLegalMoves(
  board: Board,
  color: Color,
  enPassantTarget: Square | null
): Square[] {
  const allMoves: Square[] = []
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c]
      if (!piece || piece.color !== color) continue
      const moves = getLegalMoves(board, r, c, color, piece.type, enPassantTarget)
      allMoves.push(...moves)
    }
  }
  return allMoves
}

export function hasAnyLegalMove(
  board: Board,
  color: Color,
  enPassantTarget: Square | null
): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c]
      if (!piece || piece.color !== color) continue
      const moves = getLegalMoves(board, r, c, color, piece.type, enPassantTarget)
      if (moves.length > 0) return true
    }
  }
  return false
}
