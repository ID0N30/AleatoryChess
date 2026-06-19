import type { Color, PieceType } from '../types'

const PIECE_CHAR: Record<string, string> = {
  king: '\u265A',
  queen: '\u265B',
  rook: '\u265C',
  bishop: '\u265D',
  knight: '\u265E',
  pawn: '\u265F',
}

interface PieceProps {
  type: PieceType
  color: Color
  isSelected?: boolean
  onClick?: () => void
  isTransformTarget?: boolean
}

export function Piece({ type, color, isSelected, onClick, isTransformTarget }: PieceProps) {
  const char = PIECE_CHAR[type] || '?'
  const isWhite = color === 'white'

  return (
    <span
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        fontSize: '2.8rem',
        lineHeight: 1,
        userSelect: 'none',
        opacity: isTransformTarget ? 0.6 : 1,
        transition: 'filter 0.15s, opacity 0.15s',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        color: isWhite ? '#ffffff' : '#1a1a1a',
        WebkitTextStroke: isWhite ? '1px #1a1a1a' : '1px #cccccc',
        paintOrder: 'stroke fill',
        textShadow: isWhite
          ? '0 1px 2px rgba(0,0,0,0.6), 0 0 4px rgba(0,0,0,0.3)'
          : '0 1px 2px rgba(255,255,255,0.3)',
        filter: isSelected
          ? 'drop-shadow(0 0 6px gold) drop-shadow(0 0 10px #b8860b)'
          : undefined,
      }}
    >
      {char}
    </span>
  )
}
