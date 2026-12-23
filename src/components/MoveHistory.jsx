export default function MoveHistory({ history }) {
  const rows = []
  for (let i = 0; i < history.length; i += 2) rows.push({ number: i / 2 + 1, white: history[i], black: history[i + 1] })
  return <div className="history-list" aria-label="Move history">
    {rows.length ? rows.map((row) => <div className="move-row" key={row.number}><span>{row.number}.</span><strong>{row.white?.san}</strong><strong>{row.black?.san || '—'}</strong></div>) : <p className="empty-state">Your opening move will appear here.</p>}
  </div>
}
