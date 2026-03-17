function playbackLabel(value) {
  if (value < 35) {
    return 'Slow';
  }

  if (value < 70) {
    return 'Normal';
  }

  return 'Fast';
}

function animationLabel(value) {
  if (value < 35) {
    return 'Snappy';
  }

  if (value < 70) {
    return 'Balanced';
  }

  return 'Smooth';
}

export default function Controls({
  animationSpeedValue,
  boardOrientation,
  flipBoard,
  isPlaying,
  nextMove,
  nextLine,
  pieceAnimationDuration,
  playbackDelay,
  playbackDelayValue,
  previousMove,
  previousLine,
  restartLine,
  setAnimationSpeedValue,
  setIsPlaying,
  setPlaybackDelayValue,
}) {
  return (
    <section className="panel control-panel">
      <div className="panel-heading">
        <p className="eyebrow">Playback</p>
        <h2>Auto line player</h2>
      </div>

      <div className="button-row">
        <button className="primary-button" onClick={() => setIsPlaying(!isPlaying)} type="button">
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button className="secondary-button" onClick={flipBoard} type="button">
          Flip Board ({boardOrientation === 'white' ? 'White' : 'Black'})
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
          <strong>{playbackLabel(playbackDelayValue)}</strong>
        </div>
        <input
          aria-label="Playback delay"
          className="speed-slider"
          max="100"
          min="1"
          onChange={(event) => setPlaybackDelayValue(event.target.value)}
          type="range"
          value={playbackDelayValue}
        />
        <div className="speed-meta">
          <span>Slow</span>
          <span>{playbackDelay} ms between moves</span>
          <span>Fast</span>
        </div>
      </div>

      <div className="speed-box">
        <div className="speed-header">
          <span>Piece Animation</span>
          <strong>{animationLabel(animationSpeedValue)}</strong>
        </div>
        <input
          aria-label="Piece animation duration"
          className="speed-slider"
          max="100"
          min="1"
          onChange={(event) => setAnimationSpeedValue(event.target.value)}
          type="range"
          value={animationSpeedValue}
        />
        <div className="speed-meta">
          <span>Short</span>
          <span>{pieceAnimationDuration} ms motion</span>
          <span>Long</span>
        </div>
      </div>
    </section>
  );
}
