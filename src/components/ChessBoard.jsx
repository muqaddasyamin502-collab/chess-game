import { files, pieceGlyphs, ranks, squareName } from '../utils/chessUtils'

export default function ChessBoard({ chess, selected, legalMoves, hintMove, onSquareClick }) {
  const legal = new Set(legalMoves.map((move) => move.to))
  const last = chess.history({ verbose: true }).at(-1)
  const checkSquare = chess.inCheck() ? chess.board().flatMap((row, ri) => row.map((piece, fi) => piece?.type === 'k' && piece.color === chess.turn() ? squareName(fi, ri) : null)).find(Boolean) : null
  return <div className="board-wrap" aria-label="Chess board">
    <div className="chess-board">
      {ranks.map((rank, ri) => files.map((file, fi) => {
        const square = squareName(fi, ri); const piece = chess.get(square); const dark = (fi + ri) % 2 === 1
        const isLast = last && (last.from === square || last.to === square)
        const isHint = hintMove && (hintMove.from === square || hintMove.to === square)
        return <button key={square} onClick={() => onSquareClick(square)} className={`square ${dark ? 'square-dark' : 'square-light'} ${selected === square ? 'selected' : ''} ${isLast ? 'last-move' : ''} ${isHint ? 'hint-square' : ''} ${checkSquare === square ? 'in-check' : ''}`} aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`}>
          {fi === 0 && <span className="rank-label">{rank}</span>}{ri === 7 && <span className="file-label">{file}</span>}
          {piece && <span className={`piece piece-${piece.color}`}>{pieceGlyphs[piece.color][piece.type]}</span>}
          {legal.has(square) && <span className={`move-dot ${piece ? 'capture-dot' : ''}`} />}
        </button>
      }))}
    </div>
  </div>
}
