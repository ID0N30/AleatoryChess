import { useLanguage } from '../i18n/LanguageContext'

interface RulesModalProps {
  onClose: () => void
}

export function RulesModal({ onClose }: RulesModalProps) {
  const { t, locale, toggleLocale } = useLanguage()

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        zIndex: 200,
        padding: 16,
      }}
    >
      <div
        style={{
          backgroundColor: '#2b1f14',
          borderRadius: 12,
          border: '2px solid #8b7355',
          boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
          maxWidth: 560,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: 28,
          color: '#f0e6d3',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: '1.4rem' }}>{t('rules.title')}</h2>
          <button
            onClick={toggleLocale}
            style={{
              padding: '4px 10px',
              fontSize: '0.7rem',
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

        <div style={{ marginBottom: 20, padding: 12, backgroundColor: '#3d2a1a', borderRadius: 8, border: '1px solid #6b5540' }}>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem', color: '#e8c88a' }}>{t('rules.standard_title')}</h3>
          <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.5, color: '#c0b090' }}>
            {t('rules.standard_text')}
          </p>
        </div>

        <div style={{ marginBottom: 20, padding: 12, backgroundColor: '#1a2a1a', borderRadius: 8, border: '1px solid #3a6a3a' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#6bc86b' }}>{t('rules.reserve_title')}</h3>
          <p style={{ margin: '0 0 8px', fontSize: '0.85rem', lineHeight: 1.5, color: '#c0d0c0' }}>
            {t('rules.reserve_text')}
          </p>
          <p style={{ margin: '0 0 8px', fontSize: '0.85rem', lineHeight: 1.5, color: '#a0c0a0' }}>
            {t('rules.reserve_place')}
          </p>
          <div style={{
            padding: '8px 12px',
            backgroundColor: '#0d1f0d',
            borderRadius: 6,
            border: '1px dashed #4a8a4a',
            fontSize: '0.8rem',
            color: '#90b090',
            marginBottom: 6,
          }}>
            {t('rules.reserve_example')}
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#80a080' }}>
            {t('rules.reserve_constraint')}
          </p>
        </div>

        <div style={{ marginBottom: 24, padding: 12, backgroundColor: '#2a1a3a', borderRadius: 8, border: '1px solid #6a3a9a' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#b88be0' }}>{t('rules.transform_title')}</h3>
          <p style={{ margin: '0 0 8px', fontSize: '0.85rem', lineHeight: 1.5, color: '#d0c0e0' }}>
            {t('rules.transform_text')}
          </p>
          <p style={{ margin: '0 0 8px', fontSize: '0.85rem', lineHeight: 1.5, color: '#c0ffc0' }}>
            <strong>{t('rules.transform_free')}</strong>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: '0.85rem', lineHeight: 1.5, color: '#c0b0d0' }}>
            {t('rules.transform_effect')}
          </p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#a080b0' }}>
            {t('rules.transform_cannot')}
          </p>
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '12px 24px',
            fontSize: '1rem',
            cursor: 'pointer',
            backgroundColor: '#5a9e6f',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            fontWeight: 'bold',
            transition: 'background-color 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#4a8e5f' }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#5a9e6f' }}
        >
          {t('rules.start')}
        </button>
      </div>
    </div>
  )
}
