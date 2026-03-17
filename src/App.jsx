import { useEffect, useState } from 'react';
import BoardPanel from './components/BoardPanel';
import Controls from './components/Controls';
import ErrorBoundary from './components/ErrorBoundary';
import InfoPanel from './components/InfoPanel';
import { useLinePlayback } from './hooks/useLinePlayback';
import { loadLineCollection } from './lib/chessData';

export default function App() {
  const [boardOrientation, setBoardOrientation] = useState('white');
  const [loadState, setLoadState] = useState({
    status: 'loading',
    validLines: [],
    invalidLines: [],
    totalLines: 0,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    loadLineCollection()
      .then((result) => {
        if (!isMounted) {
          return;
        }

        setLoadState({
          status: 'ready',
          validLines: result.validLines,
          invalidLines: result.invalidLines,
          totalLines: result.totalLines,
          error: null,
        });
      })
      .catch((error) => {
        if (!isMounted) {
          return;
        }

        setLoadState({
          status: 'error',
          validLines: [],
          invalidLines: [],
          totalLines: 0,
          error: error instanceof Error ? error.message : 'Unknown loading error',
        });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const playback = useLinePlayback(loadState.validLines);

  function flipBoard() {
    setBoardOrientation((current) => (current === 'white' ? 'black' : 'white'));
  }

  return (
    <main className="app-shell">
      <div className="hero">
        <div>
          <p className="eyebrow">ChessVision</p>
          <h1>QGD Line Theater</h1>
          <p className="hero-copy">
            Every line in <code>qgd-turn8-compressed.txt</code> is parsed, validated, and replayed on the
            board in sequence. Invalid or empty lines are skipped safely.
          </p>
        </div>
        <div className="hero-badge">
          <span>Parsed</span>
          <strong>{loadState.totalLines}</strong>
          <small>raw lines from file</small>
        </div>
      </div>

      {loadState.status === 'loading' ? (
        <section className="loading-card">
          <div className="spinner" />
          <div>
            <h2>Loading lines</h2>
            <p>Reading the text file and validating SAN moves...</p>
          </div>
        </section>
      ) : null}

      {loadState.status === 'error' ? (
        <section className="loading-card error-state">
          <div>
            <h2>File could not be loaded</h2>
            <p>{loadState.error}</p>
          </div>
        </section>
      ) : null}

      {loadState.status === 'ready' ? (
        <ErrorBoundary>
          <section className="workspace-grid">
            <BoardPanel
              animationDuration={playback.pieceAnimationDuration}
              boardOrientation={boardOrientation}
              debugFen={playback.boardFen}
              lastMove={playback.activeMove}
              showAnimations={playback.boardAnimationEnabled}
            />
            <div className="side-column">
              <InfoPanel
                activeLine={playback.activeLine}
                invalidCount={loadState.invalidLines.length}
                lineIndex={playback.lineIndex}
                moveIndex={playback.moveIndex}
                rawTotalLines={loadState.totalLines}
                totalLines={playback.totalLines}
              />
              <Controls
                animationSpeedValue={playback.animationSpeedValue}
                boardOrientation={boardOrientation}
                flipBoard={flipBoard}
                isPlaying={playback.isPlaying}
                nextMove={playback.nextMove}
                nextLine={playback.nextLine}
                pieceAnimationDuration={playback.pieceAnimationDuration}
                playbackDelay={playback.playbackDelay}
                playbackDelayValue={playback.playbackDelayValue}
                previousMove={playback.previousMove}
                previousLine={playback.previousLine}
                restartLine={playback.restartLine}
                setAnimationSpeedValue={playback.setAnimationSpeedValue}
                setIsPlaying={playback.setIsPlaying}
                setPlaybackDelayValue={playback.setPlaybackDelayValue}
              />
            </div>
          </section>
        </ErrorBoundary>
      ) : null}
    </main>
  );
}
