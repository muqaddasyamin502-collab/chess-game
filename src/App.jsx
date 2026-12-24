import { useMemo, useState } from 'react'
import { ArrowUpRight, BrainCircuit, Copy, Gamepad2, Lightbulb, MessageCircle, Play, RotateCcw, Settings2, Sparkles, Trophy, Undo2, Volume2, VolumeX, X } from 'lucide-react'
import ChessBoard from './components/ChessBoard'
import GameTimer from './components/GameTimer'
import MoveHistory from './components/MoveHistory'
import PromotionModal from './components/PromotionModal'
import { pieceGlyphs, resultLabel } from './utils/chessUtils'
import { useChessGame } from './hooks/useChessGame'
import GameRoom from './components/GameRoom'

const materialValue = { p: 1, n: 3, b: 3, r: 5, q: 9 }

export default function App() {
  const game = useChessGame()
  const [showSettings, setShowSettings] = useState(false)
  const [showGameRoom, setShowGameRoom] = useState(false)
  const [copied, setCopied] = useState(false)
  const pgn = useMemo(() => game.chess.pgn(), [game.fen])
  const copyPgn = async () => {
    try { await navigator.clipboard.writeText(pgn || '*'); setCopied(true); setTimeout(() => setCopied(false), 1400) } catch { /* Clipboard permissions vary by browser. */ }
  }
  const choosePromotion = (type) => game.commit({ ...game.promotion, promotion: type })
  const statusText = game.gameOver
    ? (game.clocks.w <= 0 ? 'Black wins on time' : game.clocks.b <= 0 ? 'White wins on time' : resultLabel(game.chess) === '1/2-1/2' ? 'Game drawn' : game.status || 'Game complete')
    : game.status || `${game.chess.turn() === 'w' ? 'White' : 'Black'} to move`

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">♞</span><div><p className="brand-name">MATE <span>MODE</span></p><p className="brand-tagline">SMART MOVES · MAIN CHARACTER ENERGY</p></div></div>
      <div className="top-actions"><button className="arcade-button" onClick={() => setShowGameRoom(true)}><Gamepad2 size={15} /> GAME ROOM</button><div className="ai-badge"><BrainCircuit size={14} /> AI READY</div><div className="live-pill"><i /> LIVE BOARD</div><button className="icon-button" onClick={() => setShowSettings((v) => !v)} aria-label="Game settings"><Settings2 size={19} /></button></div>
    </header>
    <section className="hero"><div><p className="eyebrow gold">LOCK IN · PLAY SHARP</p><h1>Your next<br /><em>iconic move.</em></h1><p className="hero-copy">Chess, but make it iconic. Bold tactics, clean design, and just enough AI to keep your brain in its main-character era.</p><div className="creator-line"><span className="creator-dot" />BUILT BY <strong>MUQADDAS YAMIN</strong></div><div className="hero-actions"><button className="primary-button" onClick={() => { game.restart(); setShowSettings(false) }}><Play size={15} fill="currentColor" />Start a match</button><button className="hero-secondary" onClick={() => setShowGameRoom(true)}><Gamepad2 size={15} />Explore arcade<ArrowUpRight size={14} /></button></div><div className="hero-proof"><span><i />CHESS.JS RULES</span><span><i />LOCAL AI COACH</span><span><i />NO LOGIN NEEDED</span></div></div><div className="hero-stats"><div><span>MODE</span><strong>{game.settings.mode === 'pvc' ? 'VS COMPUTER' : 'LOCAL DUEL'}</strong></div><div><span>TIME CONTROL</span><strong>{game.settings.minutes} MIN</strong></div><div><span>STATUS</span><strong className="status-inline"><i />{game.gameOver ? 'FINISHED' : game.isComputerTurn ? 'AI THINKING' : 'IN PLAY'}</strong></div></div></section>
    <section className="insight-card"><div className="insight-mark">✦</div><div className="insight-content"><div className="insight-meta"><span className="eyebrow gold">GRANDMASTER'S INSIGHT</span><span className="insight-cycle">NEW INSIGHT · EACH GAME</span></div><blockquote>“{game.gameNote.quote}”</blockquote><div className="insight-footer"><strong>— {game.gameNote.author}</strong><span>{game.gameNote.lesson}</span></div></div></section>
    <div className="game-layout"><section className="board-column">
      <GameTimer color="w" seconds={game.clocks.w} active={!game.gameOver && game.chess.turn() === 'w'} label="PLAYER 01" name={game.settings.whiteName} note={game.settings.whiteNote} />
      <ChessBoard chess={game.chess} selected={game.selected} legalMoves={game.legalMoves} hintMove={game.hintMove} onSquareClick={game.selectSquare} />
      <GameTimer color="b" seconds={game.clocks.b} active={!game.gameOver && game.chess.turn() === 'b'} label={game.settings.mode === 'pvc' ? `COMPUTER · ${game.settings.difficulty.toUpperCase()}` : 'PLAYER 02'} name={game.settings.mode === 'pvc' && game.settings.blackName === 'Black' ? 'Checkmate AI' : game.settings.blackName} note={game.settings.mode === 'pvc' && game.settings.blackNote === 'Stay alert and look for the counterplay.' ? 'Adaptive engine · ready to respond.' : game.settings.blackNote} />
      <div className="board-actions"><button className="primary-button" onClick={game.restart}><RotateCcw size={16} />New game</button><button className="secondary-button" onClick={game.undo} disabled={!game.history.length}><Undo2 size={16} />Undo move</button><button className="hint-button" onClick={game.requestHint} disabled={game.gameOver || game.isComputerTurn}><Lightbulb size={16} />Hint</button></div>
      <p className="board-note"><Sparkles size={14} /> {game.hintMove ? 'Gold squares show the coach suggestion.' : 'Select a piece to reveal every legal move.'}</p>
    </section>
    <aside className="sidebar">
      <div className="panel status-panel"><div className="panel-heading"><div><p className="eyebrow">CURRENT POSITION</p><h2>{game.gameOver ? 'Game over' : 'In the flow'}</h2></div><Sparkles size={18} className="gold-icon" /></div><p className="status-message">{statusText}</p>{game.status && !game.gameOver && <div className="check-callout">King under pressure — find a response.</div>}</div>
      <div className="panel commentary-panel"><div className="panel-heading"><div><p className="eyebrow">LIVE COMMENTARY</p><h2>Game voice</h2></div><MessageCircle size={18} className="gold-icon" /></div><p className="commentary-main">{game.commentary}</p><div className="commentary-feed">{game.commentaryLog.slice(0, 4).map((item) => <div className="commentary-item" key={item.id}><span className={`commentary-dot ${item.color}`} />{item.message}</div>)}</div></div>
      <div className="panel"><div className="panel-heading"><div><p className="eyebrow">CAPTURED PIECES</p><h2>Material balance</h2></div></div><div className="captured-line"><span className="captured-pieces">{game.captured.w.map((type, i) => <span key={`${type}-${i}`} className="mini-piece piece-b">{pieceGlyphs.b[type]}</span>)}</span><strong>{game.captured.w.length ? `+${game.captured.w.reduce((a, p) => a + (materialValue[p] || 0), 0)}` : '0'}</strong></div><div className="captured-line"><span className="captured-pieces">{game.captured.b.map((type, i) => <span key={`${type}-${i}`} className="mini-piece piece-w">{pieceGlyphs.w[type]}</span>)}</span><strong>{game.captured.b.length ? `+${game.captured.b.reduce((a, p) => a + (materialValue[p] || 0), 0)}` : '0'}</strong></div></div>
      <div className="panel history-panel"><div className="panel-heading"><div><p className="eyebrow">NOTATION</p><h2>Move history</h2></div><button className="copy-button" onClick={copyPgn} aria-label="Copy PGN"><Copy size={15} />{copied ? 'Copied' : 'Copy PGN'}</button></div><MoveHistory history={game.history} /></div>
      <div className="panel stats-panel"><div className="panel-heading"><div><p className="eyebrow">PLAYER PROFILE</p><h2>Match record</h2></div><Trophy size={18} className="gold-icon" /></div><div className="stats-grid"><div><strong>{game.stats.games}</strong><span>GAMES</span></div><div><strong>{game.stats.wins}</strong><span>DECISIVE</span></div><div><strong>{game.stats.draws}</strong><span>DRAWS</span></div></div></div>
      <div className="quick-actions"><button onClick={() => game.setSettings({ sound: !game.settings.sound })}>{game.settings.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}Sounds {game.settings.sound ? 'on' : 'off'}</button><button onClick={() => setShowSettings((v) => !v)}><Settings2 size={16} />Preferences</button></div>
    </aside></div>
    {showSettings && <div className="settings-drawer"><div className="drawer-heading"><div><p className="eyebrow gold">GAME SETUP</p><h2>Choose your match</h2></div><button className="close-button" onClick={() => setShowSettings(false)} aria-label="Close settings"><X size={22} /></button></div><label>Game mode<select value={game.settings.mode} onChange={(e) => { game.setSettings({ mode: e.target.value }); game.restart() }}><option value="pvp">Player vs Player</option><option value="pvc">Player vs Computer</option></select></label>{game.settings.mode === 'pvc' && <label>Computer difficulty<select value={game.settings.difficulty} onChange={(e) => game.setSettings({ difficulty: e.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>}<div className="player-setup-heading">PLAYER IDENTITIES</div><label>White player<input value={game.settings.whiteName} onChange={(e) => game.setSettings({ whiteName: e.target.value })} placeholder="Enter white player name" /></label><label>White player note<textarea value={game.settings.whiteNote} onChange={(e) => game.setSettings({ whiteNote: e.target.value })} maxLength="90" placeholder="A short mindset or strategy note" /></label><label>Black player<input value={game.settings.blackName} onChange={(e) => game.setSettings({ blackName: e.target.value })} placeholder="Enter black player name" /></label><label>Black player note<textarea value={game.settings.blackNote} onChange={(e) => game.setSettings({ blackNote: e.target.value })} maxLength="90" placeholder="A short mindset or strategy note" /></label><label>Time control<select value={game.settings.minutes} onChange={(e) => game.setSettings({ minutes: Number(e.target.value) })}><option value="3">3 minutes</option><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option></select></label><button className="primary-button full-button" onClick={() => { game.restart(); setShowSettings(false) }}>Start fresh game</button></div>}
    {game.promotion && <PromotionModal color={game.chess.turn()} onChoose={choosePromotion} />}
    {showGameRoom && <GameRoom onClose={() => setShowGameRoom(false)} />}
    <footer><span>© 2026 MATE MODE</span><span>BUILT BY MUQADDAS YAMIN · CHESS.JS · AI COACH · SAVED LOCALLY</span></footer>
  </main>
}
