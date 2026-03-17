function playbackLabel(delay) {
  if (delay < 400) {
    return 'Fast';
  }

  if (delay < 1200) {
    return 'Normal';
  }

  return 'Deliberate';
}

function animationLabel(duration) {
  if (duration < 220) {
    return 'Snappy';
  }

  if (duration < 650) {
    return 'Balanced';
  }

  return 'Smooth';
}

export default function Controls({
  animationsDisabled,
  flipBoard,
  isCollapsed,
  isPlaying,
  nextMove,
  nextLine,
  pieceAnimationDuration,
  playbackDelay,
  previousMove,
  previousLine,
  restartLine,
  setAnimationsDisabled,
  setIsPlaying,
  setPieceAnimationDuration,
  setPlaybackDelay,
  onToggleCollapse,
}) {
  return (
    <section className="panel control-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Playback</p>
          <h2>Auto line player</h2>
        </div>
        <button className="panel-toggle" onClick={onToggleCollapse} type="button">
          {isCollapsed ? 'Expand' : 'Collapse'}
        </button>
      </div>

      <div className={`panel-content${isCollapsed ? ' collapsed' : ''}`}>
        <div className="panel-content-inner">
          <div className="button-row">
        <button
          className={isPlaying ? 'primary-button' : 'secondary-button'}
          onClick={() => setIsPlaying(!isPlaying)}
          type="button"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button className="secondary-button" onClick={flipBoard} type="button">
          Flip Board
        </button>
        <button className="secondary-button" onClick={() => setAnimationsDisabled((current) => !current)} type="button">
          {animationsDisabled ? 'Enable Animations' : 'Disable Animations'}
        </button>
        <button className="secondary-button" onClick={previousMove} type="button">
          Previous Move
        </button>
        <button className="secondary-button" onClick={nextMove} type="button">
          Next Move
        </button>
        <button className="secondary-button" onClick={previousLine} type="button">
          Previous Line
        </button>
        <button className="secondary-button" onClick={nextLine} type="button">
          Next Line
        </button>
        <button className="secondary-button" onClick={restartLine} type="button">
          Restart
        </button>
          </div>

          <div className="speed-box">
        <div className="speed-header">
          <span>Playback Delay</span>
          <strong>{playbackLabel(playbackDelay)}</strong>
        </div>
        <input
          aria-label="Playback delay"
          className="speed-slider"
          max="3200"
          min="80"
          onChange={(event) => setPlaybackDelay(Number(event.target.value))}
          step="40"
          type="range"
          value={playbackDelay}
        />
        <div className="speed-meta">
          <span>80 ms</span>
          <span>{playbackDelay} ms between moves</span>
          <span>3200 ms</span>
        </div>
          </div>

          <div className="speed-box">
        <div className="speed-header">
          <span>Piece Animation</span>
          <strong>{animationLabel(pieceAnimationDuration)}</strong>
        </div>
        <input
          aria-label="Piece animation duration"
          className="speed-slider"
          max="1400"
          min="80"
          onChange={(event) => setPieceAnimationDuration(Number(event.target.value))}
          step="20"
          type="range"
          value={pieceAnimationDuration}
        />
        <div className="speed-meta">
          <span>80 ms</span>
          <span>{animationsDisabled ? 'Disabled' : `${pieceAnimationDuration} ms motion`}</span>
          <span>1400 ms</span>
        </div>
          </div>
        </div>
      </div>
    </section>
  );
}
