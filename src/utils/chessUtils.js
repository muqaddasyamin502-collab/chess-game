export const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
export const ranks = ['8', '7', '6', '5', '4', '3', '2', '1']

export const pieceGlyphs = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
}

export const pieceNames = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' }
export const pieceValues = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }

export function squareName(fileIndex, rankIndex) {
  return `${files[fileIndex]}${ranks[rankIndex]}`
}

export function getGameStatus(chess) {
  if (chess.isCheckmate()) return `${chess.turn() === 'w' ? 'Black' : 'White'} wins by checkmate`
  if (chess.isStalemate()) return 'Draw by stalemate'
  if (chess.isThreefoldRepetition()) return 'Draw by repetition'
  if (chess.isInsufficientMaterial()) return 'Draw by insufficient material'
  if (chess.isDraw()) return 'Draw by 50-move rule'
  return chess.inCheck() ? `${chess.turn() === 'w' ? 'White' : 'Black'} is in check` : null
}

export function capturedPieces(history) {
  const captured = { w: [], b: [] }
  history.forEach((move) => {
    if (!move.captured) return
    captured[move.color === 'w' ? 'b' : 'w'].push(move.captured)
  })
  return captured
}

export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
  const secs = Math.max(0, seconds % 60).toString().padStart(2, '0')
  return `${mins}:${secs}`
}

export function resultLabel(chess) {
  if (!chess.isGameOver()) return '*'
  if (chess.isCheckmate()) return chess.turn() === 'w' ? '0-1' : '1-0'
  return '1/2-1/2'
}

export function describeMove(move, nextChess) {
  const player = move.color === 'w' ? 'White' : 'Black'
  if (move.san?.includes('O-O-O')) return `${player} castles long — king safety secured.`
  if (move.san?.includes('O-O')) return `${player} castles — a smart defensive setup.`
  if (move.promotion) return `${player} promotes a pawn to a ${pieceNames[move.promotion]}.`
  if (nextChess.isCheckmate()) return `${player} delivers checkmate with ${move.san}.`
  if (nextChess.inCheck()) return `${player} plays ${move.san} — check! The king must respond.`
  if (move.captured) return `${player} captures on ${move.to} with ${move.san}.`
  if (move.san === '!!') return `${player} found a brilliant move.`
  return `${player} plays ${move.san}.`
}
