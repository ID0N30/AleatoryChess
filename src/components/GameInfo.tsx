import type { Color, GameStatus, Square } from '../types'
import { useLanguage } from '../i18n/LanguageContext'

interface GameInfoProps {
  currentTurn: Color
  status: GameStatus
  gameOver: boolean
  winner: Color | null
  moveCount: number
  moveHistory: { from: Square; to: Square }[]
  transformUsed: boolean
  canTransform: boolean
  onNewGame: () => void
  onTransform: () => void
  isTransformPhase: boolean
  onCancelAction: () => void
  onShowRules: () => void
  actionMode: 'none' | 'placing' | 'transforming' | 'waiting'
}

export function GameInfo({
  currentTurn,
  status,
  gameOver,
  winner,
  moveHistory,
  transformUsed,
  canTransform,
  onNewGame,
  onTransform,
  onCancelAction,
  onShowRules,
  actionMode,
}: GameInfoProps) {
  const { t, locale, toggleLocale } = useLanguage()
  const isWhite = currentTurn === 'white'

  const statusText = () => {
    if (status === 'check') return `\u26A0 ${t('game.status.check')}`
    if (status === 'checkmate') {
      const w = winner === 'white' ? t('game.white') : t('game.black')
      return `\u2654 ${t('game.status.checkmate', { winner: w })}`
    }
    if (status === 'stalemate') return `\u270B ${t('game.status.stalemate')}`
    return `\u25B6 ${t('game.status.playing')}`
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: '0 12px',
        minWidth: 180,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <h2 style={{ margin: 0, fontSize: '1rem', color: '#f0e6d3' }}>
            {t('game.title')}
          </h2>
          <button
            onClick={onShowRules}
            title="Rules / Reglas"
            style={{
              width: 24,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backgroundColor: '#4a3728',
              color: '#c0b090',
              border: '1px solid #8b7355',
              borderRadius: '50%',
              fontSize: '0.75rem',
              fontWeight: 'bold',
            }}
          >
            ?
          </button>
        </div>
        <button
          onClick={toggleLocale}
          style={{
            padding: '3px 6px',
            fontSize: '0.65rem',
            cursor: 'pointer',
            backgroundColor: '#4a3728',
            color: '#c0b090',
            border: '1px solid #8b7355',
            borderRadius: 4,
          }}
        >
          {locale === 'en' ? 'ES' : 'EN'}
        </button>
      </div>

      <div
        style={{
          padding: 10,
          borderRadius: 6,
          backgroundColor: gameOver ? '#3d1f1f' : '#2b2b2b',
          border: `1px solid ${status === 'check' ? '#e8a020' : status === 'checkmate' ? '#d04040' : '#555'}`,
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: isWhite ? '#fff' : '#1a1a1a',
              border: `1px solid ${isWhite ? '#999' : '#666'}`,
              animation: gameOver ? 'none' : 'pulse 1s ease-in-out infinite',
            }}
          />
          <span style={{ fontSize: '0.8rem', color: '#aaa' }}>
            {t('game.turn', {
              color: isWhite ? t('game.white') : t('game.black'),
            })}
          </span>
        </div>
        <div
          style={{
            fontSize: '0.9rem',
            fontWeight: 'bold',
            color: status === 'checkmate' ? '#ff6b6b' : status === 'check' ? '#ffd700' : '#f0e6d3',
          }}
        >
          {statusText()}
        </div>
      </div>

      {actionMode !== 'none' && (
        <div
          style={{
            padding: '6px 10px',
            borderRadius: 6,
            backgroundColor: actionMode === 'placing' ? '#0d2f0d' : '#1f0d3a',
            border: `1px solid ${actionMode === 'placing' ? '#22c55e' : '#a78bfa'}`,
            textAlign: 'center',
            fontSize: '0.75rem',
            color: actionMode === 'placing' ? '#4ade80' : '#c4b5fd',
          }}
        >
          {actionMode === 'placing' ? t('reserve.hint') : t('transform.hint')}
          <button
            onClick={onCancelAction}
            style={{
              display: 'block',
              margin: '6px auto 0',
              padding: '3px 10px',
              fontSize: '0.7rem',
              cursor: 'pointer',
              backgroundColor: '#8b3a3a',
              color: '#f0e6d3',
              border: 'none',
              borderRadius: 4,
            }}
          >
            {t('reserve.cancel')}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <button onClick={onNewGame} style={btnStyle}>
          {t('game.new_game')}
        </button>
      </div>

      {actionMode === 'none' && !gameOver && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {canTransform && !transformUsed && (
            <button
              onClick={onTransform}
              style={{
                ...btnStyle,
                backgroundColor: '#6b4fa0',
                width: '100%',
                animation: canTransform ? 'pulse 1.5s ease-in-out 3' : undefined,
              }}
            >
              {t('action.transform')} ({t('transform.title')})
            </button>
          )}
          {transformUsed && (
            <div style={{ fontSize: '0.65rem', color: '#666', textAlign: 'center' }}>
              {t('transform.used')}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          padding: 6,
          borderRadius: 6,
          backgroundColor: '#1e1e1e',
          border: '1px solid #444',
          flex: 1,
          minHeight: 80,
          maxHeight: 180,
          overflowY: 'auto',
        }}
      >
        <div style={{ fontSize: '0.75rem', color: '#aaa', marginBottom: 4 }}>
          {t('game.move_history')}
        </div>
        {moveHistory.length === 0 ? (
          <div style={{ fontSize: '0.7rem', color: '#666' }}>{t('game.no_moves')}</div>
        ) : (
          <div style={{ fontSize: '0.7rem', lineHeight: 1.6, color: '#c0c0c0' }}>
            {moveHistory.map((move, i) => {
              const colFrom = String.fromCharCode(97 + move.from.col) + (8 - move.from.row)
              const colTo = String.fromCharCode(97 + move.to.col) + (8 - move.to.row)
              return (
                <span key={i}>
                  {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                  {colFrom}\u2192{colTo}{' '}
                </span>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

const btnStyle: React.CSSProperties = {
  padding: '5px 10px',
  fontSize: '0.7rem',
  cursor: 'pointer',
  backgroundColor: '#4a3728',
  color: '#f0e6d3',
  border: '1px solid #8b7355',
  borderRadius: 4,
  transition: 'background-color 0.15s',
}
