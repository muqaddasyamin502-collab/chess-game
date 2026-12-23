import { Chess } from 'chess.js'
import { pieceValues } from './chessUtils'

function evaluate(chess) {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? -999999 : 999999
  if (chess.isDraw()) return 0
  let score = 0
  chess.board().flat().forEach((piece) => { if (piece) score += (piece.color === 'w' ? 1 : -1) * pieceValues[piece.type] })
  return score
}

function minimax(chess, depth, alpha, beta, maximizing) {
  if (depth === 0 || chess.isGameOver()) return evaluate(chess)
  const moves = chess.moves({ verbose: true })
  if (maximizing) {
    let best = -Infinity
    for (const move of moves) {
      chess.move(move); best = Math.max(best, minimax(chess, depth - 1, alpha, beta, false)); chess.undo()
      alpha = Math.max(alpha, best); if (beta <= alpha) break
    }
    return best
  }
  let best = Infinity
  for (const move of moves) {
    chess.move(move); best = Math.min(best, minimax(chess, depth - 1, alpha, beta, true)); chess.undo()
    beta = Math.min(beta, best); if (beta <= alpha) break
  }
  return best
}

export function chooseAiMove(fen, difficulty) {
  const chess = new Chess(fen)
  const moves = chess.moves({ verbose: true })
  if (!moves.length) return null
  if (difficulty === 'easy') return moves[Math.floor(Math.random() * moves.length)]
  const depth = difficulty === 'hard' ? 3 : 2
  const aiIsWhite = chess.turn() === 'w'
  let bestMove = moves[0]
  let bestScore = aiIsWhite ? -Infinity : Infinity
  for (const move of moves) {
    chess.move(move)
    const score = minimax(chess, depth - 1, -Infinity, Infinity, aiIsWhite ? false : true)
    chess.undo()
    const isBetter = aiIsWhite ? score > bestScore : score < bestScore
    if (isBetter || (score === bestScore && Math.random() > 0.5)) { bestScore = score; bestMove = move }
  }
  return bestMove
}
