import { Color, PieceType } from '../types'
import { Piece } from './Piece'
import { useLanguage } from '../i18n/LanguageContext'

interface PromotionDialogProps {
  color: Color
  onSelect: (type: PieceType) => void
}

const OPTIONS = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight]

export function PromotionDialog({ color, onSelect }: PromotionDialogProps) {
  const { t } = useLanguage()

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        zIndex: 100,
      }}
    >
      <div
        style={{
          backgroundColor: '#2b1f14',
          padding: 24,
          borderRadius: 12,
          textAlign: 'center',
          border: '2px solid #8b7355',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        <h3 style={{ margin: '0 0 16px', color: '#f0e6d3' }}>{t('promotion.title')}</h3>
        <p style={{ margin: '0 0 12px', color: '#c0b090', fontSize: '0.85rem' }}>
          {t('promotion.select')}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {OPTIONS.map(type => (
            <button
              key={type}
              onClick={() => onSelect(type)}
              style={{
                width: 60,
                height: 60,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#4a3728',
                border: '2px solid #8b7355',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: '2rem',
                transition: 'background-color 0.15s, transform 0.1s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#6b5540'
                e.currentTarget.style.transform = 'scale(1.1)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = '#4a3728'
                e.currentTarget.style.transform = 'scale(1)'
              }}
            >
              <Piece type={type} color={color} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
