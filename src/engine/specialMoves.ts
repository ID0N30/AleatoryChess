import type { Board, Square, GameState, Move } from '../types'
import { Color, PieceType } from '../types'
import { cloneBoard, opponent } from '../constants'
import { isSquareAttacked } from './moves'

export function getCastlingMoves(
  state: GameState,
  row: number,
  col: number
): Square[] {
  const { board, currentTurn, castlingRights } = state
  const moves: Square[] = []
  const color = currentTurn
  const homeRow = color === Color.White ? 7 : 0

  if (row !== homeRow || col !== 4) return moves
  const king = board[row][col]
  if (!king || king.type !== PieceType.King) return moves

  const rights = color === Color.White
    ? { k: castlingRights.whiteKingside, q: castlingRights.whiteQueenside }
    : { k: castlingRights.blackKingside, q: castlingRights.blackQueenside }

  if (rights.k) {
    const empty = !board[row][5] && !board[row][6]
    const rook = board[row][7]
    if (empty && rook?.type === PieceType.Rook && rook.color === color) {
      if (
        !isSquareAttacked(board, row, 4, opponent(color)) &&
        !isSquareAttacked(board, row, 5, opponent(color)) &&
        !isSquareAttacked(board, row, 6, opponent(color))
      ) {
        moves.push({ row, col: 6 })
      }
    }
  }

  if (rights.q) {
    const empty = !board[row][3] && !board[row][2] && !board[row][1]
    const rook = board[row][0]
    if (empty && rook?.type === PieceType.Rook && rook.color === color) {
      if (
        !isSquareAttacked(board, row, 4, opponent(color)) &&
        !isSquareAttacked(board, row, 3, opponent(color)) &&
        !isSquareAttacked(board, row, 2, opponent(color))
      ) {
        moves.push({ row, col: 2 })
      }
    }
  }

  return moves
}

export function applyCastling(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board)
  const { from, to } = move
  const row = from.row

  newBoard[to.row][to.col] = newBoard[from.row][from.col]
  newBoard[from.row][from.col] = null

  if (to.col === 6) {
    newBoard[row][5] = newBoard[row][7]
    newBoard[row][7] = null
  } else if (to.col === 2) {
    newBoard[row][3] = newBoard[row][0]
    newBoard[row][0] = null
  }

  return newBoard
}

export function updateCastlingRights(
  rights: GameState['castlingRights'],
  board: Board,
  move: Move
) {
  const newRights = { ...rights }

  const { from, to } = move
  const piece = board[from.row][from.col]

  if (piece?.type === PieceType.King) {
    if (piece.color === Color.White) {
      newRights.whiteKingside = false
      newRights.whiteQueenside = false
    } else {
      newRights.blackKingside = false
      newRights.blackQueenside = false
    }
  }

  if (piece?.type === PieceType.Rook) {
    if (from.row === 7 && from.col === 0) newRights.whiteQueenside = false
    if (from.row === 7 && from.col === 7) newRights.whiteKingside = false
    if (from.row === 0 && from.col === 0) newRights.blackQueenside = false
    if (from.row === 0 && from.col === 7) newRights.blackKingside = false
  }

  if (to.row === 7 && to.col === 0) newRights.whiteQueenside = false
  if (to.row === 7 && to.col === 7) newRights.whiteKingside = false
  if (to.row === 0 && to.col === 0) newRights.blackQueenside = false
  if (to.row === 0 && to.col === 7) newRights.blackKingside = false

  return newRights
}

export function getEnPassantTarget(move: Move, board: Board): Square | null {
  const piece = board[move.from.row][move.from.col]
  if (piece?.type === PieceType.Pawn && Math.abs(move.to.row - move.from.row) === 2) {
    return { row: (move.from.row + move.to.row) / 2, col: move.from.col }
  }
  return null
}
