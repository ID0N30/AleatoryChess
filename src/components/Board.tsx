import type { Board as BoardType, Color, Square } from '../types'
import { Square as SquareComponent } from './Square'
import { squareEquals } from '../constants'
import { findKing } from '../engine/moves'
import type { PlacementInfo } from '../engine/mechanics'

interface BoardProps {
  board: BoardType
  currentTurn: Color
  selectedSquare: Square | null
  legalMoves: Square[]
  lastMove: { from: Square; to: Square } | null
  isInCheck: boolean
  transformTargets: Square[]
  placementTargets: PlacementInfo[]
  flipBoard: boolean
  actionMode: 'none' | 'placing' | 'transforming' | 'waiting'
  onSquareClick: (square: Square) => void
}

export function Board({
  board,
  currentTurn,
  selectedSquare,
  legalMoves,
  lastMove,
  isInCheck: inCheck,
  transformTargets,
  placementTargets,
  flipBoard,
  actionMode,
  onSquareClick,
}: BoardProps) {
  const kingPos = inCheck ? findKing(board, currentTurn) : null
  const isWhite = currentTurn === 'white'

  const rows = flipBoard
    ? [7, 6, 5, 4, 3, 2, 1, 0]
    : [0, 1, 2, 3, 4, 5, 6, 7]

  const borderColor = actionMode === 'placing'
    ? '#22c55e'
    : actionMode === 'transforming'
      ? '#a78bfa'
      : inCheck
        ? '#ef4444'
        : isWhite
          ? '#d4d4d4'
          : '#404040'

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 1fr)',
        maxWidth: 480,
        width: '100%',
        aspectRatio: '1',
        border: '3px solid',
        borderColor,
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: actionMode !== 'none'
          ? `0 0 24px ${actionMode === 'placing' ? 'rgba(34,197,94,0.4)' : 'rgba(167,139,250,0.4)'}`
          : '0 8px 32px rgba(0,0,0,0.3)',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}
    >
      {rows.map(r => {
        const cols = flipBoard
          ? [7, 6, 5, 4, 3, 2, 1, 0]
          : [0, 1, 2, 3, 4, 5, 6, 7]
        return cols.map(c => {
          const sq: Square = { row: r, col: c }
          const p = board[r][c]
          const isLight = (r + c) % 2 === 0
          const isSelected = selectedSquare !== null && squareEquals(selectedSquare, sq)
          const isLegal = legalMoves.some(m => squareEquals(m, sq))
          const isLegalCapture = isLegal && p !== null && p.color !== currentTurn
          const isLastMove = lastMove !== null &&
            (squareEquals(lastMove.from, sq) || squareEquals(lastMove.to, sq))
          const isCheckSq = kingPos !== null && squareEquals(kingPos, sq)
          const isTransformTarget = transformTargets.some(t => squareEquals(t, sq))
          const pt = placementTargets.find(t => squareEquals(t.square, sq))
          const isPlacementTarget = pt !== undefined
          const isPlacementEnemy = pt?.isEnemy ?? false

          return (
            <SquareComponent
              key={`${r}-${c}`}
              square={sq}
              piece={p}
              isLight={isLight}
              isSelected={isSelected}
              isLegal={isLegal}
              isLegalCapture={isLegalCapture}
              isLastMove={isLastMove}
              isCheckSquare={isCheckSq}
              isTransformTarget={isTransformTarget}
              isPlacementTarget={isPlacementTarget}
              isPlacementEnemy={isPlacementEnemy}
              onClick={() => onSquareClick(sq)}
            />
          )
        })
      })}
    </div>
  )
}
