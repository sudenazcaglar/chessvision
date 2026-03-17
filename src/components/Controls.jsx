function speedLabel(speedValue) {
  if (speedValue < 35) {
    return 'Slow';
  }

  if (speedValue < 70) {
    return 'Normal';
  }

  return 'Fast';
}

export default function Controls({
  boardOrientation,
  delay,
  flipBoard,
  isPlaying,
  nextMove,
  nextLine,
  previousMove,
  previousLine,
  restartLine,
  setIsPlaying,
  setSpeedValue,
  speedValue,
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
          <span>Move Speed</span>
          <strong>{speedLabel(speedValue)}</strong>
        </div>
        <input
          aria-label="Move speed"
          className="speed-slider"
          max="100"
          min="1"
          onChange={(event) => setSpeedValue(event.target.value)}
          type="range"
          value={speedValue}
        />
        <div className="speed-meta">
          <span>Slow</span>
          <span>{delay} ms / move</span>
          <span>Fast</span>
        </div>
      </div>
    </section>
  );
}
