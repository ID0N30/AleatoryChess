import type { Board, GameState, Move, Piece, Square } from '../types'
import { Color, PieceType, GameStatus } from '../types'
import {
  createInitialGameState, cloneBoard, opponent, squareEquals,
} from '../constants'
import { getLegalMoves, hasAnyLegalMove, isInCheck } from './moves'
import {
  getCastlingMoves, applyCastling, updateCastlingRights, getEnPassantTarget,
} from './specialMoves'
import {
  getValidReservePlacements, getValidTransformPieces,
  randomTransform, canPlaceReserve,
} from './mechanics'

export type Action =
  | { type: 'select'; square: Square }
  | { type: 'move_piece'; from: Square; to: Square }
  | { type: 'place_from_reserve'; square: Square; pieceIndex: number }
  | { type: 'transform'; square: Square }
  | { type: 'promote'; pieceType: PieceType }
  | { type: 'clear_message' }
  | { type: 'force_end'; status: GameStatus; winner: Color | null }
  | { type: 'reset'; initialState: GameState }

export type Phase =
  | 'normal'
  | 'selecting_reserve_piece'
  | 'selecting_reserve_square'
  | 'selecting_transform_piece'
  | 'promoting'

function switchTurn(state: GameState): GameState {
  const newTurn = opponent(state.currentTurn)
  const opponentInCheck = isInCheck(state.board, newTurn)
  const hasLegal = hasAnyLegalMove(state.board, newTurn, state.enPassantTarget)

  let status: GameStatus = GameStatus.Playing
  let gameOver = false
  let winner: Color | null = null
  let message = ''

  if (opponentInCheck && !hasLegal) {
    status = GameStatus.Checkmate
    gameOver = true
    winner = state.currentTurn
    message = 'checkmate'
  } else if (!opponentInCheck && !hasLegal) {
    status = GameStatus.Stalemate
    gameOver = true
    message = 'stalemate'
  } else if (opponentInCheck) {
    status = GameStatus.Check
    message = 'check'
  }

  const newFullMove = newTurn === Color.White
    ? state.fullMoveNumber + 1
    : state.fullMoveNumber

  return {
    ...state,
    currentTurn: newTurn,
    status,
    gameOver,
    winner,
    message,
    fullMoveNumber: newFullMove,
    selectedSquare: null,
    legalMoves: [],
    promoting: null,
  }
}

function executeMove(state: GameState, from: Square, to: Square): GameState {
  const piece = state.board[from.row][from.col]
  if (!piece) return state

  const captured = state.board[to.row][to.col]
  const isEnPassant = piece.type === PieceType.Pawn &&
    state.enPassantTarget !== null &&
    squareEquals(state.enPassantTarget, to) &&
    state.board[to.row][to.col] === null

  let capturedPiece: Piece | null = captured

  const testBoard = cloneBoard(state.board)
  if (isEnPassant) {
    capturedPiece = testBoard[from.row][to.col]
    testBoard[from.row][to.col] = null
  }

  const castling = piece.type === PieceType.King && Math.abs(to.col - from.col) === 2
  let newBoard: Board
  if (castling) {
    newBoard = applyCastling(state.board, { from, to, castling: to.col === 6 ? 'kingside' : 'queenside' })
  } else {
    newBoard = testBoard
    newBoard[to.row][to.col] = piece
    newBoard[from.row][from.col] = null
  }

  const newRights = updateCastlingRights(state.castlingRights, state.board, { from, to })

  const enPassantTarget = getEnPassantTarget({ from, to }, state.board)

  const move: Move = {
    from, to,
    captured: capturedPiece || undefined,
    castling: castling ? (to.col === 6 ? 'kingside' : 'queenside') : undefined,
    enPassant: isEnPassant,
  }

  const newCapturedPieces = {
    white: [...state.capturedPieces.white],
    black: [...state.capturedPieces.black],
  }
  const newReserve = {
    white: [...state.reserve.white],
    black: [...state.reserve.black],
  }

  if (capturedPiece) {
    if (piece.color === Color.White) {
      newReserve.white.push({ ...capturedPiece, color: Color.White })
      newCapturedPieces.white.push(capturedPiece)
    } else {
      newReserve.black.push({ ...capturedPiece, color: Color.Black })
      newCapturedPieces.black.push(capturedPiece)
    }
  }

  const isPawnMove = piece.type === PieceType.Pawn
  const isCapture = !!capturedPiece || isEnPassant
  const newHalfMove = isPawnMove || isCapture ? 0 : state.halfMoveClock + 1

  let updatedState: GameState = {
    ...state,
    board: newBoard,
    moveHistory: [...state.moveHistory, move],
    capturedPieces: newCapturedPieces,
    reserve: newReserve,
    enPassantTarget,
    castlingRights: newRights,
    halfMoveClock: newHalfMove,
    selectedSquare: null,
    legalMoves: [],
    promoting: null,
  }

  const promotedPiece = newBoard[to.row][to.col]
  if (promotedPiece?.type === PieceType.Pawn && (to.row === 0 || to.row === 7)) {
    updatedState.promoting = { from, to }
    return updatedState
  }

  return switchTurn(updatedState)
}

export function gameReducer(state: GameState, action: Action): GameState {
  if (state.gameOver && action.type !== 'clear_message' && action.type !== 'reset' && action.type !== 'force_end') return state

  switch (action.type) {
    case 'reset':
      return action.initialState

    case 'clear_message': {
      return { ...state, message: '' }
    }

    case 'move_piece': {
      return executeMove(state, action.from, action.to)
    }

    case 'select': {
      if (state.promoting) return state
      const { square } = action
      const piece = state.board[square.row][square.col]

      if (state.selectedSquare) {
        const isLegal = state.legalMoves.some(m => squareEquals(m, square))
        if (isLegal) {
          return executeMove(state, state.selectedSquare, square)
        }
        if (
          piece &&
          piece.color === state.currentTurn
        ) {
          const moves = getLegalMoves(
            state.board, square.row, square.col,
            piece.color, piece.type, state.enPassantTarget
          )
          const castlingMoves = piece.type === PieceType.King
            ? getCastlingMoves(state, square.row, square.col)
            : []
          return {
            ...state,
            selectedSquare: square,
            legalMoves: [...moves, ...castlingMoves],
          }
        }
        return { ...state, selectedSquare: null, legalMoves: [] }
      }

      if (piece && piece.color === state.currentTurn) {
        const castlingMoves = piece.type === PieceType.King
          ? getCastlingMoves(state, square.row, square.col)
          : []
        const moves = getLegalMoves(
          state.board, square.row, square.col,
          piece.color, piece.type, state.enPassantTarget
        )
        return {
          ...state,
          selectedSquare: square,
          legalMoves: [...moves, ...castlingMoves],
        }
      }
      return state
    }

    case 'place_from_reserve': {
      const { square, pieceIndex } = action
      const rKey = state.currentTurn === Color.White ? 'white' : 'black'
      const reserve = state.reserve[rKey]
      if (reserve.length === 0 || pieceIndex >= reserve.length) return state
      const piece = reserve[pieceIndex]
      const valid = getValidReservePlacements(state.board, state.currentTurn, piece)
      if (!valid.some(s => squareEquals(s, square))) return state

      const newBoard = cloneBoard(state.board)
      const captured = newBoard[square.row][square.col]
      newBoard[square.row][square.col] = { ...piece }

      const newReserve = {
        white: [...state.reserve.white],
        black: [...state.reserve.black],
      }
      newReserve[rKey].splice(pieceIndex, 1)

      const newCaptured = {
        white: [...state.capturedPieces.white],
        black: [...state.capturedPieces.black],
      }
      if (captured) {
        const capturedColor = captured.color === Color.White ? 'white' : 'black'
        newCaptured[capturedColor].push(captured)
      }

      const updatedState: GameState = {
        ...state,
        board: newBoard,
        reserve: newReserve,
        capturedPieces: newCaptured,
        selectedSquare: null,
        legalMoves: [],
      }
      return switchTurn(updatedState)
    }

    case 'transform': {
      const { square } = action
      const transformKey = state.currentTurn === Color.White ? 'white' : 'black'
      if (state.transformUsed[transformKey]) return state

      const piece = state.board[square.row][square.col]
      if (!piece || piece.color !== state.currentTurn) return state
      if (piece.type === PieceType.King) return state

      const validSquares = getValidTransformPieces(state.board, state.currentTurn)
      if (!validSquares.some(s => squareEquals(s, square))) return state

      const newType = randomTransform(piece.type)
      const newBoard = cloneBoard(state.board)
      newBoard[square.row][square.col] = { type: newType, color: piece.color }

      if (isInCheck(newBoard, state.currentTurn)) return state

      return {
        ...state,
        board: newBoard,
        transformUsed: { ...state.transformUsed, [transformKey]: true },
        selectedSquare: null,
        legalMoves: [],
      }
    }

    case 'promote': {
      if (!state.promoting) return state
      const { from, to } = state.promoting
      const pawn = state.board[to.row][to.col]
      if (!pawn) return state

      const newBoard = cloneBoard(state.board)
      newBoard[to.row][to.col] = { type: action.pieceType, color: pawn.color }
      newBoard[from.row][from.col] = null

      const updatedState: GameState = {
        ...state,
        board: newBoard,
        promoting: null,
      }
      return switchTurn(updatedState)
    }

    case 'force_end': {
      const msg = action.status === GameStatus.Checkmate ? 'checkmate' : action.status === GameStatus.Stalemate ? 'stalemate' : ''
      return {
        ...state,
        status: action.status,
        gameOver: true,
        winner: action.winner,
        message: msg,
        selectedSquare: null,
        legalMoves: [],
        promoting: null,
      }
    }

    default:
      return state
  }
}

export {
  createInitialGameState,
  canPlaceReserve,
  getValidReservePlacements,
  getValidTransformPieces,
}
