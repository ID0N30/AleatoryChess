# AJEDRES ALEATOREO

> A chess variant where captured pieces return to their home squares and the board twists unpredictably.

## THE GAME

Standard chess with two additional mechanics that turn every match into a chaotic, tactical brawl.

### Reserve System

When you capture an opponent piece, it does not leave the game. It enters your **Reserve**, flipped to your color. Instead of moving a piece on your turn, you may deploy one of your reserved pieces onto its original starting square.

- A captured Queen goes to d1 (White) or d8 (Black)
- Rooks go to a1/h1 or a8/h8
- Knights go to b1/g1 or b8/g8
- Bishops go to c1/f1 or c8/f8
- Pawns deploy on your starting pawn row (rank 2 for White, rank 7 for Black)
- If the target square is occupied by an enemy piece, the enemy piece is captured and enters your Reserve
- You cannot place into check

### Random Transform

Once per game, you may invoke the **Random Transform** on any of your non-King pieces (excluding pawns on the promotion rank). The piece changes into a random different type: Queen, Rook, Bishop, Knight, or Pawn.

This is a **free action** -- you may still move a piece after transforming.

## HOW TO RUN

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (default http://localhost:5173).

### Build for production

```bash
npm run build
npm run preview
```

## PLAY

- **vs Human**: Two players alternate on the same device. The board auto-flips so each player sees their pieces at the bottom on their turn.
- **vs AI**: Play as White against the computer (Black). Choose Easy (depth 2) or Medium (depth 3) difficulty. The AI uses minimax search with alpha-beta pruning and piece-square table evaluation.

## TECH

| Layer | Stack |
|---|---|
| Language | TypeScript |
| Framework | React 19 |
| Bundler | Vite |
| AI Engine | Custom minimax + alpha-beta |
| Deployment | Vercel-ready |

## DEPLOY TO VERCEL

This project is ready for Vercel. The build command and output directory are auto-detected.

1. Push the repository to GitHub
2. Import the repository in Vercel
3. No configuration needed -- Vercel detects Vite projects automatically

## PROJECT STRUCTURE

```
src/
  engine/         -- Chess logic, AI, move generation, game state
  components/     -- React components (Board, Square, Piece, ReservePanel, etc.)
  hooks/          -- useGame -- central state management via useReducer
  i18n/           -- English/Spanish translations
  App.tsx         -- Root layout
  App.css         -- Animations and global styles
  types.ts        -- Shared TypeScript types
  constants.ts    -- Board setup, helper functions
```

## LICENSE

MIT
