import { useLanguage } from '../i18n/LanguageContext'

export type GameMode = 'human' | 'ai'
export type Difficulty = 'easy' | 'medium'

interface AIControlsProps {
  gameMode: GameMode
  difficulty: Difficulty
  onModeChange: (mode: GameMode) => void
  onDifficultyChange: (diff: Difficulty) => void
  disabled: boolean
}

export function AIControls({ gameMode, difficulty, onModeChange, onDifficultyChange, disabled }: AIControlsProps) {
  const { t } = useLanguage()

  return (
    <div
      style={{
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#1e1e1e',
        border: '1px solid #444',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div style={{ fontSize: '0.75rem', color: '#aaa', marginBottom: 2 }}>
        {t('ai.mode')}
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        <button
          onClick={() => onModeChange('human')}
          disabled={disabled}
          style={{
            flex: 1,
            padding: '5px 6px',
            fontSize: '0.7rem',
            cursor: disabled ? 'not-allowed' : 'pointer',
            backgroundColor: gameMode === 'human' ? '#5a9e6f' : '#3a3a3a',
            color: '#f0e6d3',
            border: `1px solid ${gameMode === 'human' ? '#5a9e6f' : '#555'}`,
            borderRadius: 4,
            transition: 'background-color 0.15s',
            fontWeight: gameMode === 'human' ? 'bold' : 'normal',
          }}
        >
          {t('ai.vs_human')}
        </button>
        <button
          onClick={() => onModeChange('ai')}
          disabled={disabled}
          style={{
            flex: 1,
            padding: '5px 6px',
            fontSize: '0.7rem',
            cursor: disabled ? 'not-allowed' : 'pointer',
            backgroundColor: gameMode === 'ai' ? '#6b4fa0' : '#3a3a3a',
            color: '#f0e6d3',
            border: `1px solid ${gameMode === 'ai' ? '#6b4fa0' : '#555'}`,
            borderRadius: 4,
            transition: 'background-color 0.15s',
            fontWeight: gameMode === 'ai' ? 'bold' : 'normal',
          }}
        >
          {t('ai.vs_ai')}
        </button>
      </div>

      {gameMode === 'ai' && (
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => onDifficultyChange('easy')}
            disabled={disabled}
            style={{
              flex: 1,
              padding: '4px 6px',
              fontSize: '0.65rem',
              cursor: disabled ? 'not-allowed' : 'pointer',
              backgroundColor: difficulty === 'easy' ? '#4a7a4a' : '#2a2a2a',
              color: '#f0e6d3',
              border: `1px solid ${difficulty === 'easy' ? '#4a7a4a' : '#444'}`,
              borderRadius: 4,
              fontWeight: difficulty === 'easy' ? 'bold' : 'normal',
            }}
          >
            {t('ai.easy')}
          </button>
          <button
            onClick={() => onDifficultyChange('medium')}
            disabled={disabled}
            style={{
              flex: 1,
              padding: '4px 6px',
              fontSize: '0.65rem',
              cursor: disabled ? 'not-allowed' : 'pointer',
              backgroundColor: difficulty === 'medium' ? '#6a4a8a' : '#2a2a2a',
              color: '#f0e6d3',
              border: `1px solid ${difficulty === 'medium' ? '#6a4a8a' : '#444'}`,
              borderRadius: 4,
              fontWeight: difficulty === 'medium' ? 'bold' : 'normal',
            }}
          >
            {t('ai.medium')}
          </button>
        </div>
      )}
    </div>
  )
}
