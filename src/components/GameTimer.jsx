import { Clock3, Feather } from 'lucide-react'
import { formatTime } from '../utils/chessUtils'

export default function GameTimer({ color, seconds, active, label, name, note }) {
  return <div className={`player-card ${active ? 'active-player' : ''}`}>
    <div className={`avatar avatar-${color}`}>{color === 'w' ? '♔' : '♚'}</div>
    <div className="player-identity"><p className="eyebrow">{label}</p><p className="player-name">{name || (color === 'w' ? 'White' : 'Black')}</p><p className="player-note"><Feather size={11} />{note}</p></div>
    <div className="timer"><Clock3 size={14} />{formatTime(seconds)}</div>
  </div>
}
