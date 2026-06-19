import type { Board, GameState, Piece, Square } from '../types'
import { Color as ColorEnum, PieceType as PT } from '../types'
import {
  cloneBoard, opponent, squareEquals,
} from '../constants'
import { getLegalMoves, isInCheck, hasAnyLegalMove } from './moves'
import { getCastlingMoves, updateCastlingRights, getEnPassantTarget, applyCastling } from './specialMoves'
import { getValidReservePlacements, getValidTransformPieces, randomTransform } from './mechanics'

export interface AIMove {
  type: 'move_piece' | 'place_from_reserve' | 'transform'
  from?: Square
  to?: Square
  square?: Square
  pieceIndex?: number
  transformType?: string
}

const PIECE_VALS: Record<string, number> = {
  pawn: 100,
  knight: 320,
  bishop: 330,
  rook: 500,
  queen: 900,
  king: 20000,
}

const PAWN_TABLE: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 25, 25, 10, 5, 5],
  [0, 0, 0, 20, 20, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
]

const KNIGHT_TABLE: number[][] = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
]

const BISHOP_TABLE: number[][] = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
]

const ROOK_TABLE: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
]

const QUEEN_TABLE: number[][] = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
]

const KING_TABLE: number[][] = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
]

function getPositionBonus(type: string, color: string, row: number, col: number): number {
  const r = color === 'white' ? row : 7 - row
  const c = color === 'white' ? col : 7 - col
  switch (type) {
    case 'pawn': return PAWN_TABLE[r][c]
    case 'knight': return KNIGHT_TABLE[r][c]
    case 'bishop': return BISHOP_TABLE[r][c]
    case 'rook': return ROOK_TABLE[r][c]
    case 'queen': return QUEEN_TABLE[r][c]
    case 'king': return KING_TABLE[r][c]
    default: return 0
  }
}

function evaluateBoard(state: GameState): number {
  let score = 0
  const ai = ColorEnum.Black
  const human = ColorEnum.White

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c]
      if (!p) continue
      const val = PIECE_VALS[p.type] || 0
      const pos = getPositionBonus(p.type, p.color, r, c)
      if (p.color === ai) score += val + pos
      else score -= val + pos
    }
  }

  for (const p of state.reserve.black) score += (PIECE_VALS[p.type] || 0) * 0.7
  for (const p of state.reserve.white) score -= (PIECE_VALS[p.type] || 0) * 0.7

  if (!state.transformUsed.black) score += 50
  if (!state.transformUsed.white) score -= 50

  if (state.status === 'checkmate' && state.winner === ai) score += 100000
  if (state.status === 'checkmate' && state.winner === human) score -= 100000
  if (state.status === 'stalemate') score -= 500

  return score
}

function switchTurnAI(state: GameState): GameState {
  const newTurn = opponent(state.currentTurn)
  const opponentInCheck = isInCheck(state.board, newTurn)
  const hasLegal = hasAnyLegalMove(state.board, newTurn, state.enPassantTarget)
  let newStatus: 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw' = 'playing'
  let gameOver = false
  let winner: typeof state.winner = null

  if (opponentInCheck && !hasLegal) {
    newStatus = 'checkmate'
    gameOver = true
    winner = state.currentTurn
  } else if (!opponentInCheck && !hasLegal) {
    newStatus = 'stalemate'
    gameOver = true
  } else if (opponentInCheck) {
    newStatus = 'check'
  }

  return {
    ...state,
    currentTurn: newTurn,
    status: newStatus,
    gameOver,
    winner,
    selectedSquare: null,
    legalMoves: [],
  }
}

function simulateMovePiece(state: GameState, from: Square, to: Square): GameState {
  const piece = state.board[from.row][from.col]
  if (!piece) return state

  const captured = state.board[to.row][to.col]
  let capturedPiece: Piece | null = captured
  const isEnPassant = piece.type === PT.Pawn &&
    state.enPassantTarget !== null &&
    squareEquals(state.enPassantTarget, to) &&
    state.board[to.row][to.col] === null

  const newBoard = cloneBoard(state.board)
  if (isEnPassant) {
    capturedPiece = newBoard[from.row][to.col]
    newBoard[from.row][to.col] = null
    newBoard[to.row][to.col] = piece
    newBoard[from.row][from.col] = null
  } else if (piece.type === PT.King && Math.abs(to.col - from.col) === 2) {
    return simulateState(state, applyCastling(state.board, { from, to }), from, to, capturedPiece)
  } else {
    newBoard[to.row][to.col] = piece
    newBoard[from.row][from.col] = null
  }

  return simulateState(state, newBoard, from, to, capturedPiece)
}

function simulateState(
  state: GameState,
  newBoard: Board,
  from: Square,
  to: Square,
  capturedPiece: Piece | null
): GameState {
  const newRights = updateCastlingRights(state.castlingRights, state.board, { from, to })
  const enPassantTarget = getEnPassantTarget({ from, to }, state.board)

  const newCapturedPieces = {
    white: [...state.capturedPieces.white],
    black: [...state.capturedPieces.black],
  }
  const newReserve = {
    white: [...state.reserve.white],
    black: [...state.reserve.black],
  }

  if (capturedPiece) {
    const piece = state.board[from.row][from.col]
    if (piece) {
      if (piece.color === ColorEnum.White) {
        newReserve.white.push({ ...capturedPiece, color: ColorEnum.White })
        newCapturedPieces.white.push(capturedPiece)
      } else {
        newReserve.black.push({ ...capturedPiece, color: ColorEnum.Black })
        newCapturedPieces.black.push(capturedPiece)
      }
    }
  }

  const isPawnMove = state.board[from.row][from.col]?.type === PT.Pawn
  const isCapture = !!capturedPiece
  const newHalfMove = isPawnMove || isCapture ? 0 : state.halfMoveClock + 1

  const newState: GameState = {
    ...state,
    board: newBoard,
    moveHistory: [...state.moveHistory, { from, to, captured: capturedPiece || undefined }],
    capturedPieces: newCapturedPieces,
    reserve: newReserve,
    enPassantTarget,
    castlingRights: newRights,
    halfMoveClock: newHalfMove,
    selectedSquare: null,
    legalMoves: [],
    promoting: null,
  }

  const movedPiece = newBoard[to.row][to.col]
  if (movedPiece?.type === PT.Pawn && (to.row === 0 || to.row === 7)) {
    newState.promoting = { from, to }
  }

  const switched = switchTurnAI(newState)

  if (newState.promoting) {
    newState.board[to.row][to.col] = { type: PT.Queen, color: movedPiece!.color }
    newState.promoting = null
    return switchTurnAI(newState)
  }

  return switched
}

function simulatePlaceFromReserve(state: GameState, move: AIMove): GameState {
  const key = state.currentTurn === ColorEnum.White ? 'white' : 'black'
  const reserve = state.reserve[key]
  const pieceIndex = move.pieceIndex ?? 0
  if (reserve.length === 0 || pieceIndex >= reserve.length) return state

  const piece = reserve[pieceIndex]
  const placements = getValidReservePlacements(state.board, state.currentTurn, piece)
  if (!placements.some(s => squareEquals(s, move.square!))) return state

  const newBoard = cloneBoard(state.board)
  const captured = newBoard[move.square!.row][move.square!.col]
  newBoard[move.square!.row][move.square!.col] = { ...piece }

  const newReserve = {
    white: [...state.reserve.white],
    black: [...state.reserve.black],
  }
  newReserve[key].splice(pieceIndex, 1)

  const newCaptured = {
    white: [...state.capturedPieces.white],
    black: [...state.capturedPieces.black],
  }
  if (captured) {
    const capturedColor = captured.color === ColorEnum.White ? 'white' : 'black'
    newCaptured[capturedColor].push(captured)
  }

  return switchTurnAI({
    ...state,
    board: newBoard,
    reserve: newReserve,
    capturedPieces: newCaptured,
    selectedSquare: null,
    legalMoves: [],
  })
}

export function simulateTransform(state: GameState, square: Square): GameState {
  const key = state.currentTurn === ColorEnum.White ? 'white' : 'black'
  if (state.transformUsed[key]) return state

  const piece = state.board[square.row][square.col]
  if (!piece || piece.color !== state.currentTurn) return state
  if (piece.type === PT.King) return state

  const valid = getValidTransformPieces(state.board, state.currentTurn)
  if (!valid.some(s => squareEquals(s, square))) return state

  const newType = randomTransform(piece.type)
  const newBoard = cloneBoard(state.board)
  newBoard[square.row][square.col] = { type: newType, color: piece.color }

  return {
    ...state,
    board: newBoard,
    transformUsed: { ...state.transformUsed, [key]: true },
    selectedSquare: null,
    legalMoves: [],
  }
}

function simulateMove(state: GameState, move: AIMove): GameState {
  switch (move.type) {
    case 'move_piece':
      return simulateMovePiece(state, move.from!, move.to!)
    case 'place_from_reserve':
      return simulatePlaceFromReserve(state, move)
    case 'transform':
      return simulateTransform(state, move.square!)
  }
}

function orderMoves(state: GameState, moves: AIMove[]): AIMove[] {
  return moves.sort((a, b) => {
    let scoreA = 0, scoreB = 0

    if (a.type === 'move_piece' && a.to) {
      const captured = state.board[a.to.row][a.to.col]
      if (captured) scoreA += PIECE_VALS[captured.type] * 10
    }
    if (b.type === 'move_piece' && b.to) {
      const captured = state.board[b.to.row][b.to.col]
      if (captured) scoreB += PIECE_VALS[captured.type] * 10
    }

    if (a.type === 'transform') scoreA += 50
    if (b.type === 'transform') scoreB += 50

    if (a.type === 'place_from_reserve') scoreA += 200
    if (b.type === 'place_from_reserve') scoreB += 200

    return scoreB - scoreA
  })
}

function generateAllMoves(state: GameState): AIMove[] {
  const moves: AIMove[] = []
  const color = state.currentTurn

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = state.board[r][c]
      if (!piece || piece.color !== color) continue

      const legal = getLegalMoves(state.board, r, c, color, piece.type, state.enPassantTarget)
      let castling: Square[] = []
      if (piece.type === PT.King) castling = getCastlingMoves(state, r, c)

      for (const to of [...legal, ...castling]) {
        moves.push({ type: 'move_piece', from: { row: r, col: c }, to })
      }
    }
  }

  const rKey = color === ColorEnum.White ? 'white' : 'black'
  state.reserve[rKey].forEach((piece, idx) => {
    const placements = getValidReservePlacements(state.board, color, piece)
    for (const sq of placements) {
      moves.push({ type: 'place_from_reserve', square: sq, pieceIndex: idx })
    }
  })

  const tKey = color === ColorEnum.White ? 'white' : 'black'
  if (!state.transformUsed[tKey]) {
    const targets = getValidTransformPieces(state.board, color)
    for (const sq of targets) {
      moves.push({ type: 'transform', square: sq })
    }
  }

  return moves
}

let nodesSearched = 0
const NODE_CHECK_INTERVAL = 500

function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  startTime: number,
  timeLimit: number
): number {
  if (depth === 0 || state.gameOver) {
    return evaluateBoard(state)
  }

  nodesSearched++
  if (nodesSearched % NODE_CHECK_INTERVAL === 0) {
    if (Date.now() - startTime > timeLimit) {
      return evaluateBoard(state)
    }
  }

  const moves = orderMoves(state, generateAllMoves(state))
  if (moves.length === 0) return evaluateBoard(state)

  if (maximizing) {
    let maxEval = -Infinity
    for (const move of moves) {
      if (Date.now() - startTime > timeLimit) break
      const newState = simulateMove(state, move)
      const evalScore = minimax(newState, depth - 1, alpha, beta, false, startTime, timeLimit)
      maxEval = Math.max(maxEval, evalScore)
      alpha = Math.max(alpha, evalScore)
      if (beta <= alpha) break
    }
    return maxEval
  } else {
    let minEval = Infinity
    for (const move of moves) {
      if (Date.now() - startTime > timeLimit) break
      const newState = simulateMove(state, move)
      const evalScore = minimax(newState, depth - 1, alpha, beta, true, startTime, timeLimit)
      minEval = Math.min(minEval, evalScore)
      beta = Math.min(beta, evalScore)
      if (beta <= alpha) break
    }
    return minEval
  }
}

export function findBestMove(
  state: GameState,
  depth: number,
  timeLimitMs: number = 4000
): AIMove | null {
  nodesSearched = 0
  const startTime = Date.now()

  const moves = generateAllMoves(state)
  if (moves.length === 0) return null

  let bestMove: AIMove | null = null
  let bestScore = -Infinity
  const ordered = orderMoves(state, moves)

  for (const move of ordered) {
    if (Date.now() - startTime > timeLimitMs) break
    const newState = simulateMove(state, move)
    const score = minimax(newState, depth - 1, -Infinity, Infinity, false, startTime, timeLimitMs)
    if (score > bestScore) {
      bestScore = score
      bestMove = move
    }
  }

  if (!bestMove && moves.length > 0) {
    bestMove = ordered[0]
  }

  return bestMove
}
