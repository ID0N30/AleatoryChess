import { useEffect, useState } from 'react'
import type { Color } from '../types'
import { useLanguage } from '../i18n/LanguageContext'

interface TurnBannerProps {
  currentTurn: Color
  status: string
  visible: boolean
  actionMode: string
}

export function TurnBanner({ currentTurn, status, visible, actionMode }: TurnBannerProps) {
  const { t } = useLanguage()
  const [show, setShow] = useState(false)
  const [text, setText] = useState('')

  useEffect(() => {
    if (!visible) {
      setShow(false)
      return
    }

    if (status === 'checkmate') {
      setText(t('turn.checkmate'))
    } else if (status === 'stalemate') {
      setText(t('turn.stalemate'))
    } else if (status === 'check') {
      setText(t('turn.check'))
    } else if (actionMode === 'placing') {
      setText(t('turn.place'))
    } else if (actionMode === 'transforming') {
      setText(t('turn.transform'))
    } else {
      const name = currentTurn === 'white' ? t('game.white') : t('game.black')
      setText(t('game.turn_banner', { color: name }))
    }

    setShow(true)
    const timer = setTimeout(() => setShow(false), 1500)
    return () => clearTimeout(timer)
  }, [visible, currentTurn, status, actionMode, t])

  if (!show) return null

  const isWhite = currentTurn === 'white'
  const isCheck = status === 'check'
  const isEnd = status === 'checkmate' || status === 'stalemate'

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 150,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px 20px',
        backgroundColor: isEnd
          ? '#8b1a1a'
          : isCheck
            ? '#8b6a1a'
            : isWhite
              ? '#f5f0e8'
              : '#1a1a2e',
        color: isEnd
          ? '#fff'
          : isCheck
            ? '#ffd700'
            : isWhite
              ? '#1a1a1a'
              : '#f0e6d3',
        fontSize: '1.3rem',
        fontWeight: 'bold',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        borderBottom: `3px solid ${isEnd ? '#ff4444' : isCheck ? '#ffd700' : isWhite ? '#ddd' : '#444'}`,
        animation: 'slideDown 0.3s ease-out',
        transition: 'opacity 0.3s',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          width: 14,
          height: 14,
          borderRadius: '50%',
          backgroundColor: isEnd ? '#ff4444' : isCheck ? '#ffd700' : isWhite ? '#000' : '#fff',
          marginRight: 12,
          animation: 'pulse 0.8s ease-in-out infinite',
        }}
      />
      {text}
    </div>
  )
}
