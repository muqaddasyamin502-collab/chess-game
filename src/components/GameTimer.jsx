import { Clock3 } from 'lucide-react'
import { formatTime } from '../utils/chessUtils'
export default function GameTimer({ color, seconds, active, label }) { return <div className={`player-card ${active ? 'active-player' : ''}`}><div className={`avatar avatar-${color}`}>{color === 'w' ? '♔' : '♚'}</div><div><p className="eyebrow">{label}</p><p className="player-name">{color === 'w' ? 'White' : 'Black'}</p></div><div className="timer"><Clock3 size={14} />{formatTime(seconds)}</div></div> }
