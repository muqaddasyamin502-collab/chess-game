import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { chooseAiMove } from '../utils/ai'
import { capturedPieces, describeMove, getGameStatus, resultLabel } from '../utils/chessUtils'
import { grandmasterNotes } from '../utils/gameNotes'

const SETTINGS_KEY = 'checkmate-studio-settings'
const HISTORY_KEY = 'checkmate-studio-history'
const STATS_KEY = 'checkmate-studio-stats'
const defaultSettings = {
  mode: 'pvp', difficulty: 'medium', minutes: 10, sound: true,
  whiteName: 'White', blackName: 'Black',
  whiteNote: 'Play with patience and control the center.',
  blackNote: 'Stay alert and look for the counterplay.',
}
const defaultStats = { games: 0, wins: 0, draws: 0 }

function loadSettings() { try { return { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') } } catch { return defaultSettings } }
function loadStats() { try { return { ...defaultStats, ...JSON.parse(localStorage.getItem(STATS_KEY) || '{}') } } catch { return defaultStats } }

export function useChessGame() {
  const [settings, setSettingsState] = useState(loadSettings)
  const [fen, setFen] = useState(() => new Chess().fen())
  const [history, setHistory] = useState([])
  const [past, setPast] = useState([])
  const [selected, setSelected] = useState(null)
  const [promotion, setPromotion] = useState(null)
  const [clocks, setClocks] = useState({ w: settings.minutes * 60, b: settings.minutes * 60 })
  const [started, setStarted] = useState(false)
  const [gameId, setGameId] = useState(0)
  const [stats, setStats] = useState(loadStats)
  const [commentary, setCommentary] = useState('The board is ready. White has the first move.')
  const [commentaryLog, setCommentaryLog] = useState([])
  const [hintMove, setHintMove] = useState(null)
  const audioRef = useRef(null)
  const recordedGameRef = useRef(false)
  const chess = useMemo(() => new Chess(fen), [fen])
  const gameNote = useMemo(() => grandmasterNotes[gameId % grandmasterNotes.length], [gameId])
  const status = getGameStatus(chess)
  const gameOver = chess.isGameOver() || clocks.w <= 0 || clocks.b <= 0
  const captured = capturedPieces(history)
  const legalMoves = selected ? chess.moves({ square: selected, verbose: true }) : []
  const isComputerTurn = settings.mode === 'pvc' && chess.turn() === 'b' && !gameOver

  const playSound = useCallback((kind = 'move') => {
    if (!settings.sound) return
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      const context = audioRef.current || new AudioContext(); audioRef.current = context
      const oscillator = context.createOscillator(); const gain = context.createGain()
      oscillator.frequency.value = kind === 'capture' ? 180 : kind === 'check' ? 520 : kind === 'finish' ? 260 : 360
      gain.gain.setValueAtTime(0.08, context.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16)
      oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.16)
    } catch { /* Audio is optional and can be unavailable in a browser. */ }
  }, [settings.sound])

  const commit = useCallback((move) => {
    const next = new Chess(fen)
    try {
      const result = next.move(move)
      const message = describeMove(result, next)
      setPast((items) => [...items, fen]); setFen(next.fen()); setHistory(next.history({ verbose: true })); setSelected(null); setPromotion(null); setStarted(true); setHintMove(null)
      setCommentary(message)
      setCommentaryLog((items) => [{ id: `${Date.now()}-${result.san}`, message, color: result.color }, ...items].slice(0, 8))
      playSound(result.captured ? 'capture' : next.inCheck() ? 'check' : 'move')
    } catch { setSelected(null); setPromotion(null) }
  }, [fen, playSound])

  const selectSquare = (square) => {
    if (gameOver || isComputerTurn) return
    const piece = chess.get(square)
    if (!selected) { if (piece && piece.color === chess.turn()) setSelected(square); return }
    const matching = legalMoves.find((move) => move.to === square)
    if (matching) {
      if (matching.promotion) setPromotion({ from: selected, to: square })
      else commit({ from: selected, to: square })
    } else if (piece && piece.color === chess.turn()) setSelected(square)
    else setSelected(null)
  }

  const restart = useCallback(() => { setFen(new Chess().fen()); setHistory([]); setPast([]); setSelected(null); setPromotion(null); setHintMove(null); setCommentary('The board is ready. White has the first move.'); setCommentaryLog([]); setClocks({ w: settings.minutes * 60, b: settings.minutes * 60 }); setStarted(false); recordedGameRef.current = false; setGameId((v) => v + 1) }, [settings.minutes])
  const undo = useCallback(() => { if (!past.length || gameOver) return; const previous = past[past.length - 1]; const restored = new Chess(previous); setFen(previous); setHistory(restored.history({ verbose: true })); setPast((items) => items.slice(0, -1)); setSelected(null); setPromotion(null) }, [past, gameOver])
  const setSettings = (patch) => { const next = { ...settings, ...patch }; setSettingsState(next); localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); if (patch.minutes && !started) setClocks({ w: patch.minutes * 60, b: patch.minutes * 60 }) }
  const requestHint = useCallback(() => {
    if (gameOver || isComputerTurn) return
    const move = chooseAiMove(fen, 'hard')
    if (!move) return
    setHintMove({ from: move.from, to: move.to })
    setCommentary(`Coach suggests ${move.san || `${move.from} → ${move.to}`} — look for the idea behind this move.`)
  }, [fen, gameOver, isComputerTurn])

  useEffect(() => {
    if (!started || gameOver) return undefined
    const timer = setInterval(() => setClocks((current) => ({ ...current, [chess.turn()]: Math.max(0, current[chess.turn()] - 1) })), 1000)
    return () => clearInterval(timer)
  }, [started, gameOver, chess.turn(), gameId])

  useEffect(() => {
    if (!isComputerTurn) return undefined
    const timer = setTimeout(() => { const move = chooseAiMove(fen, settings.difficulty); if (move) commit({ from: move.from, to: move.to, promotion: move.promotion }) }, settings.difficulty === 'hard' ? 500 : 300)
    return () => clearTimeout(timer)
  }, [isComputerTurn, fen, settings.difficulty, commit])

  useEffect(() => {
    if (!gameOver || !started || recordedGameRef.current) return
    recordedGameRef.current = true
    const record = { date: new Date().toISOString(), result: resultLabel(chess), pgn: chess.pgn(), mode: settings.mode, white: settings.whiteName, black: settings.blackName, notes: { white: settings.whiteNote, black: settings.blackNote } }
    try { const previous = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); localStorage.setItem(HISTORY_KEY, JSON.stringify([record, ...previous].slice(0, 20))) } catch { /* Storage is best effort. */ }
    const isWin = resultLabel(chess) === '1-0' || resultLabel(chess) === '0-1'
    const nextStats = { games: stats.games + 1, wins: stats.wins + (isWin ? 1 : 0), draws: stats.draws + (resultLabel(chess) === '1/2-1/2' ? 1 : 0) }
    setStats(nextStats)
    try { localStorage.setItem(STATS_KEY, JSON.stringify(nextStats)) } catch { /* Storage is best effort. */ }
  }, [gameOver, started]) // eslint-disable-line react-hooks/exhaustive-deps

  return { chess, fen, history, selected, legalMoves, promotion, clocks, settings, status, gameOver, captured, stats, commentary, commentaryLog, hintMove, gameNote, isComputerTurn, selectSquare, commit, restart, undo, setSettings, requestHint, playSound }
}
