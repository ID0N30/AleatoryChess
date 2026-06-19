import type { Color, PieceType } from '../types'
import type { Square as SquareType } from '../types'
import { Piece } from './Piece'

interface SquareProps {
  square: SquareType
  piece: { type: PieceType; color: Color } | null
  isLight: boolean
  isSelected: boolean
  isLegal: boolean
  isLegalCapture: boolean
  isLastMove: boolean
  isCheckSquare: boolean
  isTransformTarget: boolean
  isPlacementTarget: boolean
  isPlacementEnemy: boolean
  onClick: () => void
}

export function Square({
  piece,
  isLight,
  isSelected,
  isLegal,
  isLegalCapture,
  isLastMove,
  isCheckSquare,
  isTransformTarget,
  isPlacementTarget,
  isPlacementEnemy,
  onClick,
}: SquareProps) {
  const bgColor = isCheckSquare
    ? '#e04040'
    : isSelected
    ? '#d4e04c'
    : isLastMove
    ? '#facc15'
    : isPlacementTarget
    ? (isPlacementEnemy ? '#ef4444' : '#4ade80')
    : isLight
    ? '#f0d9b5'
    : '#b58863'

  return (
    <div
      onClick={onClick}
      style={{
        width: '100%',
        height: 0,
        paddingBottom: '100%',
        backgroundColor: bgColor,
        position: 'relative',
        cursor: 'pointer',
        transition: 'background-color 0.12s',
        animation: isPlacementTarget
          ? 'pulse 0.8s ease-in-out infinite'
          : isCheckSquare
            ? 'pulseFast 0.6s ease-in-out infinite'
            : undefined,
        outline: isPlacementTarget ? `3px solid ${isPlacementEnemy ? '#ef4444' : '#22c55e'}` : undefined,
        outlineOffset: -3,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isLegal && (
          <div
            style={{
              position: 'absolute',
              width: isLegalCapture ? '100%' : '38%',
              height: isLegalCapture ? '100%' : '38%',
              borderRadius: '50%',
              backgroundColor: isLegalCapture ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.08)',
              border: isLegalCapture ? '5px solid rgba(239,68,68,0.5)' : 'none',
              boxSizing: 'border-box',
              pointerEvents: 'none',
              animation: 'pulse 1.2s ease-in-out infinite',
              boxShadow: isLegalCapture
                ? 'inset 0 0 12px rgba(239,68,68,0.25)'
                : '0 0 6px rgba(34,197,94,0.15)',
            }}
          />
        )}
        {piece && (
          <Piece
            type={piece.type}
            color={piece.color}
            isSelected={isSelected}
            onClick={onClick}
            isTransformTarget={isTransformTarget}
          />
        )}
      </div>
    </div>
  )
}
