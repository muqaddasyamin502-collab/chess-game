import { useEffect, useMemo, useState } from 'react'
import { BrainCircuit, Crown, Gamepad2, Grid3X3, RotateCcw, Sparkles, X } from 'lucide-react'

const winningLines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
const memorySymbols = ['♞', '♜', '♛', '♝', '♟', '♚']

function getWinner(board) {
  for (const line of winningLines) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { winner: board[a], line }
  }
  return { winner: null, line: [] }
}

function bestComputerMove(board) {
  const open = board.map((value, index) => value ? null : index).filter((index) => index !== null)
  for (const mark of ['O', 'X']) {
    for (const index of open) {
      const test = [...board]; test[index] = mark
      if (getWinner(test).winner === mark) return index
    }
  }
  if (!board[4]) return 4
  return open[Math.floor(Math.random() * open.length)]
}

function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(''))
  const [turn, setTurn] = useState('X')
  const [mode, setMode] = useState('ai')
  const result = getWinner(board)
  const draw = !result.winner && board.every(Boolean)
  const finished = result.winner || draw

  useEffect(() => {
    if (mode !== 'ai' || turn !== 'O' || finished) return undefined
    const timer = setTimeout(() => {
      const index = bestComputerMove(board)
      if (index === undefined) return
      setBoard((current) => { const next = [...current]; next[index] = 'O'; return next })
      setTurn('X')
    }, 350)
    return () => clearTimeout(timer)
  }, [board, turn, mode, finished])

  const play = (index) => {
    if (board[index] || finished || (mode === 'ai' && turn === 'O')) return
    setBoard((current) => { const next = [...current]; next[index] = turn; return next })
    setTurn((current) => current === 'X' ? 'O' : 'X')
  }
  const reset = () => { setBoard(Array(9).fill('')); setTurn('X') }
  const status = result.winner ? `${result.winner === 'X' ? 'You' : mode === 'ai' ? 'Computer' : 'Player 2'} wins` : draw ? 'A perfect draw' : `${turn === 'X' ? 'Your' : mode === 'ai' ? 'Computer’s' : 'Player 2’s'} turn`

  return <div className="mini-game"><div className="mini-game-toolbar"><div><span className="eyebrow gold">QUICK MATCH</span><h3>Tic-Tac-Toe</h3></div><select value={mode} onChange={(event) => { setMode(event.target.value); reset() }} aria-label="Tic-Tac-Toe mode"><option value="ai">Play vs AI</option><option value="pvp">Two players</option></select></div><div className="mini-status"><span>{status}</span>{result.winner && <span className="winner-chip">Winner</span>}</div><div className="tic-board">{board.map((value, index) => <button key={index} className={`${value ? `mark-${value.toLowerCase()}` : ''} ${result.line.includes(index) ? 'winning-cell' : ''}`} onClick={() => play(index)} aria-label={`Cell ${index + 1}${value ? ` ${value}` : ''}`}>{value}</button>)}</div><button className="mini-reset" onClick={reset}><RotateCcw size={14} />New round</button></div>
}

function shuffleCards() {
  return [...memorySymbols, ...memorySymbols].sort(() => Math.random() - 0.5).map((symbol, index) => ({ id: index, symbol, flipped: false, matched: false }))
}

function MemoryMatch() {
  const [cards, setCards] = useState(shuffleCards)
  const [opened, setOpened] = useState([])
  const [moves, setMoves] = useState(0)

  useEffect(() => {
    if (opened.length !== 2) return undefined
    const timer = setTimeout(() => {
      setCards((current) => {
        const [first, second] = opened
        const match = current[first].symbol === current[second].symbol
        return current.map((card, index) => index === first || index === second ? { ...card, flipped: match, matched: match } : { ...card, flipped: card.matched })
      })
      setOpened([])
    }, 600)
    return () => clearTimeout(timer)
  }, [opened])

  const reveal = (index) => {
    if (opened.length === 2 || cards[index].flipped || cards[index].matched) return
    setCards((current) => current.map((card, cardIndex) => cardIndex === index ? { ...card, flipped: true } : card))
    setOpened((current) => [...current, index])
    setMoves((current) => current + 1)
  }
  const reset = () => { setCards(shuffleCards()); setOpened([]); setMoves(0) }
  const complete = cards.every((card) => card.matched)
  return <div className="mini-game"><div className="mini-game-toolbar"><div><span className="eyebrow gold">MEMORY LAB</span><h3>Memory Match</h3></div><span className="move-count">{moves} moves</span></div><div className="mini-status"><span>{complete ? 'Board mastered' : 'Find every matching pair'}</span>{complete && <span className="winner-chip">Complete</span>}</div><div className="memory-board">{cards.map((card, index) => <button key={card.id} className={`memory-card ${card.flipped || card.matched ? 'revealed' : ''}`} onClick={() => reveal(index)} aria-label={card.flipped || card.matched ? card.symbol : 'Hidden card'}><span>{card.flipped || card.matched ? card.symbol : '?'}</span></button>)}</div><button className="mini-reset" onClick={reset}><RotateCcw size={14} />Shuffle board</button></div>
}

export default function GameRoom({ onClose }) {
  const [activeGame, setActiveGame] = useState('tictactoe')
  const gameTitle = useMemo(() => activeGame === 'tictactoe' ? 'Tactical break' : 'Focus training', [activeGame])
  return <div className="game-room-backdrop"><section className="game-room" role="dialog" aria-modal="true" aria-label="Game room"><header className="game-room-header"><div className="game-room-title"><div className="game-room-icon"><Gamepad2 size={19} /></div><div><span className="eyebrow gold">CHECKMATE ARCADE</span><h2>{gameTitle}</h2></div></div><button className="close-button" onClick={onClose} aria-label="Close game room"><X size={22} /></button></header><div className="game-tabs"><button className={activeGame === 'tictactoe' ? 'active-game-tab' : ''} onClick={() => setActiveGame('tictactoe')}><Grid3X3 size={16} />Tic-Tac-Toe<span>AI or PvP</span></button><button className={activeGame === 'memory' ? 'active-game-tab' : ''} onClick={() => setActiveGame('memory')}><Sparkles size={16} />Memory Match<span>Focus challenge</span></button></div><div className="game-room-content">{activeGame === 'tictactoe' ? <TicTacToe /> : <MemoryMatch />}<aside className="arcade-aside"><div className="arcade-mark"><Crown size={25} /></div><span className="eyebrow">PLAY BEYOND THE BOARD</span><h3>Train the mind.<br /><em>Refresh the focus.</em></h3><p>Short strategic games designed for a quick mental reset between chess positions.</p><div className="arcade-feature"><BrainCircuit size={16} /><span>AI opponent included</span></div><div className="arcade-feature"><Sparkles size={16} /><span>Scores stay on this device</span></div></aside></div></section></div>
}
