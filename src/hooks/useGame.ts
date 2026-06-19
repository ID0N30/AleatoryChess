import { useReducer, useCallback, useMemo, useRef, useState, useEffect } from 'react'
import type { Square, PieceType, GameState } from '../types'
import { Color } from '../types'
import { createInitialGameState } from '../constants'
import { gameReducer, type Phase, canPlaceReserve, getValidTransformPieces } from '../engine/gameState'
import { findBestMove, simulateTransform } from '../engine/ai'
import { hasAnyLegalMove, isInCheck } from '../engine/moves'
import { getPlacementInfo } from '../engine/mechanics'
import type { PlacementInfo } from '../engine/mechanics'
import type { GameMode, Difficulty } from '../components/AIControls'

export interface UseGameReturn {
  state: GameState
  phase: Phase
  handleSquareClick: (square: Square) => void
  handlePlaceReserve: (index: number) => void
  handleTransform: () => void
  handlePromotion: (type: PieceType) => void
  handleNewGame: () => void
  handleCancelAction: () => void
  handleShowRules: () => void
  handleCloseRules: () => void
  handleModeChange: (mode: GameMode) => void
  handleDifficultyChange: (diff: Difficulty) => void
  canPlace: boolean
  canTransform: boolean
  lastMove: { from: Square; to: Square } | null
  flipBoard: boolean
  showRules: boolean
  placementTargets: PlacementInfo[]
  bannerVisible: boolean
  gameMode: GameMode
  difficulty: Difficulty
  aiThinking: boolean
  aiActionMsg: string
  selectedReserveIndex: number
}

const initial = createInitialGameState() as unknown as GameState

export function useGame(): UseGameReturn {
  const initialRef = useRef(initial)
  const [state, dispatch] = useReducer(gameReducer, initialRef.current)
  const [phase, setPhase] = useState<Phase>('normal')
  const [flipBoard, setFlipBoard] = useState(false)
  const [showRules, setShowRules] = useState(() => {
    return !localStorage.getItem('aleatory-chess-rules-seen')
  })
  const [prevTurn, setPrevTurn] = useState(state.currentTurn)
  const [bannerVisible, setBannerVisible] = useState(false)
  const [gameMode, setGameMode] = useState<GameMode>('human')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [aiThinking, setAiThinking] = useState(false)
  const [aiActionMsg, setAiActionMsg] = useState('')
  const [selectedReserveIndex, setSelectedReserveIndex] = useState(0)

  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    if (state.currentTurn !== prevTurn) {
      setPrevTurn(state.currentTurn)
      setBannerVisible(true)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setBannerVisible(true)
        })
      })
    }
  }, [state.currentTurn, prevTurn])

  useEffect(() => {
    if (gameMode === 'human') {
      setFlipBoard(state.currentTurn === Color.Black)
    }
  }, [state.currentTurn, gameMode])

  useEffect(() => {
    if (gameMode !== 'ai') return
    if (stateRef.current.gameOver) return
    if (stateRef.current.currentTurn !== Color.Black) return
    if (stateRef.current.promoting) return

    setAiThinking(true)
    const depth = difficulty === 'easy' ? 2 : 3

    const timer = setTimeout(() => {
      const s = stateRef.current
      console.log(`[AI] start, currentTurn=${s.currentTurn}, gameOver=${s.gameOver}, promoting=${s.promoting}, reserve=${s.reserve.black.length}, transformUsed=${s.transformUsed.black}, status=${s.status}`)
      try {
        const move = findBestMove(s, depth)
        if (move) {
          console.log(`[AI] found move: type=${move.type}`, JSON.stringify(move))
          if (move.type === 'move_piece') {
            dispatch({ type: 'move_piece', from: move.from!, to: move.to! })
          } else if (move.type === 'place_from_reserve') {
            const idx = move.pieceIndex ?? 0
            const piece = s.reserve.black[idx]
            setAiActionMsg(`AI deploys a ${piece?.type || 'piece'} from reserve!`)
            dispatch({ type: 'place_from_reserve', square: move.square!, pieceIndex: idx })
          } else if (move.type === 'transform') {
            setAiActionMsg('AI uses Random Transform!')
            dispatch({ type: 'transform', square: move.square! })
            const transformedState = simulateTransform(s, move.square!)
            const followUp = findBestMove(transformedState, depth)
            if (followUp) {
              console.log(`[AI] follow-up after transform: type=${followUp.type}`, JSON.stringify(followUp))
              if (followUp.type === 'move_piece') {
                dispatch({ type: 'move_piece', from: followUp.from!, to: followUp.to! })
              } else if (followUp.type === 'place_from_reserve') {
                const idx2 = followUp.pieceIndex ?? 0
                dispatch({ type: 'place_from_reserve', square: followUp.square!, pieceIndex: idx2 })
              }
            }
          }
        } else {
          console.warn(`[AI] findBestMove returned null! gameOver=${s.gameOver}, currentTurn=${s.currentTurn}`)
          if (s.currentTurn === Color.Black && !s.gameOver) {
            const hasLegal = hasAnyLegalMove(s.board, Color.Black, s.enPassantTarget)
            const inCheck = isInCheck(s.board, Color.Black)
            console.warn(`[AI] Black hasLegal=${hasLegal}, inCheck=${inCheck}`)
            if (!hasLegal) {
              if (inCheck) {
                dispatch({ type: 'force_end', status: 'checkmate', winner: Color.White })
              } else {
                dispatch({ type: 'force_end', status: 'stalemate', winner: null })
              }
            }
          }
        }
      } catch (e) {
        console.error('[AI] error:', e)
      }
      setAiThinking(false)
    }, 400)

    return () => clearTimeout(timer)
  }, [gameMode, difficulty, state.currentTurn, state.gameOver, state.promoting])

  useEffect(() => {
    if (!aiActionMsg) return
    const timer = setTimeout(() => setAiActionMsg(''), 3000)
    return () => clearTimeout(timer)
  }, [aiActionMsg])

  const placementTargets = useMemo(() => {
    if (phase !== 'selecting_reserve_square') return []
    const reserve = state.currentTurn === Color.White ? state.reserve.white : state.reserve.black
    if (reserve.length === 0 || selectedReserveIndex >= reserve.length) return []
    return getPlacementInfo(state.board, state.currentTurn, reserve[selectedReserveIndex])
  }, [state.board, state.currentTurn, state.reserve, phase, selectedReserveIndex])

  const canPlace = useMemo(() => {
    const reserve = state.currentTurn === Color.White ? state.reserve.white : state.reserve.black
    return canPlaceReserve(state.board, state.currentTurn, reserve)
  }, [state.board, state.currentTurn, state.reserve])

  const canTransform = useMemo(() => {
    const key = state.currentTurn === Color.White ? 'white' : 'black'
    if (state.transformUsed[key] || state.gameOver) return false
    return getValidTransformPieces(state.board, state.currentTurn).length > 0
  }, [state.board, state.currentTurn, state.transformUsed, state.gameOver])

  const lastMove = useMemo(() => {
    if (state.moveHistory.length === 0) return null
    const last = state.moveHistory[state.moveHistory.length - 1]
    return { from: last.from, to: last.to }
  }, [state.moveHistory])

  const handleSquareClick = useCallback((square: Square) => {
    if (stateRef.current.gameOver || stateRef.current.promoting) return
    if (gameMode === 'ai' && stateRef.current.currentTurn === Color.Black) return

    if (phase === 'selecting_reserve_square') {
      const reserve = stateRef.current.currentTurn === Color.White
        ? stateRef.current.reserve.white
        : stateRef.current.reserve.black
      if (reserve.length === 0 || selectedReserveIndex >= reserve.length) {
        setPhase('normal')
        return
      }
      const piece = reserve[selectedReserveIndex]
      const valid = getPlacementInfo(stateRef.current.board, stateRef.current.currentTurn, piece)
      if (valid.some(s => s.square.row === square.row && s.square.col === square.col)) {
        dispatch({ type: 'place_from_reserve', square, pieceIndex: selectedReserveIndex })
        setPhase('normal')
      }
      return
    }

    if (phase === 'selecting_transform_piece') {
      const valid = getValidTransformPieces(stateRef.current.board, stateRef.current.currentTurn)
      if (valid.some(s => s.row === square.row && s.col === square.col)) {
        dispatch({ type: 'transform', square })
        setPhase('normal')
      }
      return
    }

    dispatch({ type: 'select', square })
  }, [phase, gameMode, selectedReserveIndex])

  const handlePlaceReserve = useCallback((index: number) => {
    if (!canPlace || stateRef.current.gameOver) return
    if (gameMode === 'ai' && stateRef.current.currentTurn === Color.Black) return
    setSelectedReserveIndex(index)
    setPhase('selecting_reserve_square')
  }, [canPlace, gameMode])

  const handleTransform = useCallback(() => {
    if (!canTransform || stateRef.current.gameOver) return
    if (gameMode === 'ai' && stateRef.current.currentTurn === Color.Black) return
    setPhase('selecting_transform_piece')
  }, [canTransform, gameMode])

  const handlePromotion = useCallback((type: PieceType) => {
    dispatch({ type: 'promote', pieceType: type })
  }, [])

  const handleNewGame = useCallback(() => {
    const fresh = createInitialGameState() as unknown as GameState
    initialRef.current = fresh
    dispatch({ type: 'reset', initialState: fresh })
    setPhase('normal')
    setFlipBoard(false)
    setAiThinking(false)
  }, [])

  const handleCancelAction = useCallback(() => {
    setPhase('normal')
    setSelectedReserveIndex(0)
  }, [])

  const handleShowRules = useCallback(() => {
    setShowRules(true)
  }, [])

  const handleCloseRules = useCallback(() => {
    localStorage.setItem('aleatory-chess-rules-seen', 'true')
    setShowRules(false)
  }, [])

  const handleModeChange = useCallback((mode: GameMode) => {
    setGameMode(mode)
  }, [])

  const handleDifficultyChange = useCallback((diff: Difficulty) => {
    setDifficulty(diff)
  }, [])

  return {
    state,
    phase,
    handleSquareClick,
    handlePlaceReserve,
    handleTransform,
    handlePromotion,
    handleNewGame,
    handleCancelAction,
    handleShowRules,
    handleCloseRules,
    handleModeChange,
    handleDifficultyChange,
    canPlace,
    canTransform,
    lastMove,
    flipBoard,
    showRules,
    placementTargets,
    bannerVisible,
    gameMode,
    difficulty,
    aiThinking,
    aiActionMsg,
    selectedReserveIndex,
  }
}
