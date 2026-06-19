import { LanguageProvider } from './i18n/LanguageContext'
import { Board } from './components/Board'
import { ReservePanel } from './components/ReservePanel'
import { GameInfo } from './components/GameInfo'
import { PromotionDialog } from './components/PromotionDialog'
import { RulesModal } from './components/RulesModal'
import { TurnBanner } from './components/TurnBanner'
import { AIControls } from './components/AIControls'
import { useGame } from './hooks/useGame'
import { Color } from './types'
import { isInCheck } from './engine/moves'
import { getValidTransformPieces } from './engine/gameState'
import './App.css'

function GameContent() {
  const {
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
  } = useGame()

  const currentColor = state.currentTurn
  const reserve = currentColor === Color.White ? state.reserve.white : state.reserve.black
  const opponentReserve = currentColor === Color.White ? state.reserve.black : state.reserve.white
  const opponentColor = currentColor === Color.White ? Color.Black : Color.White

  const isPlacing = phase === 'selecting_reserve_square'
  const isTransforming = phase === 'selecting_transform_piece'
  const checkStatus = isInCheck(state.board, currentColor)
  const isAiTurn = gameMode === 'ai' && currentColor === Color.Black && !state.gameOver

  const transformTargets = isTransforming
    ? getValidTransformPieces(state.board, currentColor)
    : []

  return (
    <div className="game-container">
      <TurnBanner
        currentTurn={currentColor}
        status={state.status}
        visible={bannerVisible}
        actionMode={phase === 'selecting_reserve_square' ? 'placing' : phase === 'selecting_transform_piece' ? 'transforming' : 'none'}
      />

      <div className="game-layout">
        <div className="sidebar sidebar-left">
          <AIControls
            gameMode={gameMode}
            difficulty={difficulty}
            onModeChange={handleModeChange}
            onDifficultyChange={handleDifficultyChange}
            disabled={state.moveHistory.length > 0}
          />
          <ReservePanel
            pieces={opponentReserve}
            color={opponentColor}
            onPlace={() => {}}
            isPlacing={false}
            disabled={true}
            selectedIndex={-1}
          />
        </div>

        <div className="board-wrapper">
          {aiThinking && (
            <div style={{
              textAlign: 'center',
              fontSize: '0.8rem',
              color: '#a78bfa',
              padding: '4px 0',
              animation: 'pulse 1s ease-in-out infinite',
            }}>
              🤖 AI Thinking...
            </div>
          )}
          {aiActionMsg && (
            <div style={{
              textAlign: 'center',
              fontSize: '0.85rem',
              color: '#facc15',
              padding: '6px 12px',
              marginBottom: 4,
              backgroundColor: 'rgba(250,204,21,0.1)',
              border: '1px solid rgba(250,204,21,0.3)',
              borderRadius: 6,
              fontWeight: 'bold',
              animation: 'slideDown 0.3s ease-out',
            }}>
              🤖 {aiActionMsg}
            </div>
          )}
          <Board
            board={state.board}
            currentTurn={currentColor}
            selectedSquare={state.selectedSquare}
            legalMoves={state.legalMoves}
            lastMove={lastMove}
            isInCheck={checkStatus}
            transformTargets={transformTargets}
            placementTargets={placementTargets}
            flipBoard={flipBoard}
            actionMode={isPlacing ? 'placing' : isTransforming ? 'transforming' : (isAiTurn ? 'waiting' : 'none')}
            onSquareClick={handleSquareClick}
          />
        </div>

        <div className="sidebar sidebar-right">
          <ReservePanel
            pieces={reserve}
            color={currentColor}
            onPlace={handlePlaceReserve}
            isPlacing={isPlacing}
            disabled={!canPlace || state.gameOver || isTransforming || isAiTurn || aiThinking}
            selectedIndex={selectedReserveIndex}
          />
          <GameInfo
            currentTurn={currentColor}
            status={state.status}
            gameOver={state.gameOver}
            winner={state.winner}
            moveCount={state.moveHistory.length}
            moveHistory={state.moveHistory}
            transformUsed={state.transformUsed[currentColor === Color.White ? 'white' : 'black']}
            canTransform={canTransform && !isAiTurn && !aiThinking}
            onNewGame={handleNewGame}
            onTransform={handleTransform}
            isTransformPhase={isTransforming}
            onCancelAction={handleCancelAction}
            onShowRules={handleShowRules}
            actionMode={isPlacing ? 'placing' : isTransforming ? 'transforming' : (aiThinking ? 'waiting' : 'none')}
          />
        </div>
      </div>

      {state.promoting && (
        <PromotionDialog
          color={currentColor}
          onSelect={handlePromotion}
        />
      )}

      {showRules && (
        <RulesModal onClose={handleCloseRules} />
      )}
    </div>
  )
}

function App() {
  return (
    <LanguageProvider>
      <GameContent />
    </LanguageProvider>
  )
}

export default App
