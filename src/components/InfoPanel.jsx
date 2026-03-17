function renderMoves(line, moveIndex) {
  if (!line) {
    return <p className="empty-text">No playable line could be loaded.</p>;
  }

  return (
    <div className="move-stream">
      {line.moves.map((move, index) => {
        const isActive = index === Math.max(moveIndex - 1, 0) && moveIndex > 0;
        const isPlayed = index < moveIndex;

        return (
          <span
            className={`move-chip${isActive ? ' active' : ''}${isPlayed ? ' played' : ''}`}
            key={`${move.san}-${index}`}
          >
            {move.san}
          </span>
        );
      })}
    </div>
  );
}

export default function InfoPanel({
  activeLine,
  invalidCount,
  lineIndex,
  moveIndex,
  rawTotalLines,
  totalLines,
}) {
  return (
    <section className="panel info-panel">
      <div className="panel-heading">
        <p className="eyebrow">Overview</p>
        <h2>Line telemetry</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Active Line</span>
          <strong>{totalLines ? lineIndex + 1 : 0}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Lines</span>
          <strong>{rawTotalLines}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Playable Lines</span>
          <strong>{totalLines}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Move</span>
          <strong>{moveIndex}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Skipped Lines</span>
          <strong>{invalidCount}</strong>
        </div>
      </div>

      <div className="pgn-box">
        <div className="pgn-header">
          <span>Current PGN / Move List</span>
          {activeLine?.initialFen && activeLine.initialFen !== 'start' ? <code>Custom FEN</code> : null}
        </div>
        {renderMoves(activeLine, moveIndex)}
      </div>
    </section>
  );
}
