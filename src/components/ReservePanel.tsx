import type { Piece as PieceType } from '../types'
import { Color } from '../types'
import { Piece } from './Piece'
import { useLanguage } from '../i18n/LanguageContext'

interface ReservePanelProps {
  pieces: PieceType[]
  color: Color
  onPlace: (index: number) => void
  isPlacing: boolean
  disabled: boolean
  selectedIndex: number
}

export function ReservePanel({ pieces, color, onPlace, isPlacing, disabled, selectedIndex }: ReservePanelProps) {
  const { t } = useLanguage()
  const canPlace = pieces.length > 0 && !disabled

  return (
    <div
      style={{
        padding: 8,
        borderRadius: 8,
        backgroundColor: color === Color.White ? '#f5f0e8' : '#2d2d2d',
        color: color === Color.White ? '#1a1a1a' : '#f0e6d3',
        border: '1px solid #8b7355',
        minWidth: 120,
        boxShadow: isPlacing
          ? '0 0 16px rgba(34,197,94,0.5), inset 0 0 12px rgba(34,197,94,0.1)'
          : canPlace
            ? '0 0 8px rgba(90,158,111,0.3)'
            : undefined,
        transition: 'box-shadow 0.3s',
      }}
    >
      <h4 style={{ margin: '0 0 6px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4 }}>
        {color === Color.White ? '\u26AA' : '\u26AB'} {t('reserve.title')}
        {canPlace && !isPlacing && (
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#4ade80',
              animation: 'pulse 1s ease-in-out infinite',
            }}
          />
        )}
      </h4>

      {pieces.length === 0 ? (
        <p style={{ fontSize: '0.75rem', opacity: 0.6, margin: 0 }}>
          {t('reserve.empty')}
        </p>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, marginBottom: 6 }}>
            {pieces.map((piece, i) => (
              <div
                key={i}
                onClick={() => { if (!disabled) onPlace(i) }}
                style={{
                  width: 30,
                  height: 30,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: disabled ? 'default' : 'pointer',
                  borderRadius: 4,
                  backgroundColor: selectedIndex === i && isPlacing ? 'rgba(34,197,94,0.25)' : undefined,
                  transition: 'background-color 0.15s',
                }}
              >
                <Piece type={piece.type} color={piece.color} />
              </div>
            ))}
          </div>
          <div style={{ fontSize: '0.65rem', opacity: 0.7, textAlign: 'center', marginBottom: 4 }}>
            {isPlacing ? t('reserve.select_square') : t('reserve.click_piece')}
          </div>
        </>
      )}
    </div>
  )
}
