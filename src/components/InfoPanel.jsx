import { useEffect, useState } from 'react';

function renderMoves(line, moveIndex) {
  if (!line) {
    return <p className="empty-text">No playable line could be loaded.</p>;
  }

  return (
    <div className="move-stream text-stream">
      {line.moves.map((move, index) => {
        const isActive = index === Math.max(moveIndex - 1, 0) && moveIndex > 0;
        const isPlayed = index < moveIndex;
        const moveNumber = Math.floor(index / 2) + 1;
        const prefix = index % 2 === 0 ? `${moveNumber}. ` : '';

        return (
          <span
            className={`move-text${isActive ? ' active' : ''}${isPlayed ? ' played' : ''}`}
            key={`${move.san}-${index}`}
          >
            {prefix}
            {move.san}
          </span>
        );
      })}
    </div>
  );
}

export default function InfoPanel({
  activeLine,
  isCollapsed,
  lineIndex,
  moveIndex,
  onJumpToLine,
  totalLines,
  onToggleCollapse,
}) {
  const [lineInputValue, setLineInputValue] = useState(totalLines ? String(lineIndex + 1) : '0');

  useEffect(() => {
    setLineInputValue(totalLines ? String(lineIndex + 1) : '0');
  }, [lineIndex, totalLines]);

  function applyLineInput() {
    if (!totalLines) {
      setLineInputValue('0');
      return;
    }

    const parsed = Number.parseInt(lineInputValue, 10);

    if (!Number.isFinite(parsed) || parsed <= 0) {
      setLineInputValue(String(lineIndex + 1));
      return;
    }

    const clamped = Math.min(parsed, totalLines);
    setLineInputValue(String(clamped));
    onJumpToLine(clamped - 1);
  }

  return (
    <section className="panel info-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Line telemetry</h2>
        </div>
        <button className="panel-toggle" onClick={onToggleCollapse} type="button">
          {isCollapsed ? 'Expand' : 'Collapse'}
        </button>
      </div>

      <div className={`panel-content${isCollapsed ? ' collapsed' : ''}`}>
        <div className="panel-content-inner">
          <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Active Line</span>
          <input
            className="line-input"
            inputMode="numeric"
            onBlur={applyLineInput}
            onChange={(event) => setLineInputValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                applyLineInput();
              }
            }}
            type="text"
            value={lineInputValue}
          />
        </div>
        <div className="stat-card">
          <span className="stat-label">Playable Lines</span>
          <strong>{totalLines}</strong>
        </div>
          </div>

          <div className="pgn-box">
        <div className="pgn-header">
          <span>Current PGN / Move List</span>
          {activeLine?.initialFen && activeLine.initialFen !== 'start' ? <code>Custom FEN</code> : null}
        </div>
        {renderMoves(activeLine, moveIndex)}
          </div>
        </div>
      </div>
    </section>
  );
}
