import { useEffect, useRef, useState } from "react";
import BoardPanel from "./components/BoardPanel";
import Controls from "./components/Controls";
import ErrorBoundary from "./components/ErrorBoundary";
import InfoPanel from "./components/InfoPanel";
import { useLinePlayback } from "./hooks/useLinePlayback";
import { loadLineCollection, loadOpeningsManifest } from "./lib/chessData";

export default function App() {
  const [boardOrientation, setBoardOrientation] = useState("white");
  const [lineFlashVersion, setLineFlashVersion] = useState(0);
  const [isPlaybackCollapsed, setIsPlaybackCollapsed] = useState(false);
  const [isOverviewCollapsed, setIsOverviewCollapsed] = useState(false);
  const [availableFiles, setAvailableFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState("");
  const [loadState, setLoadState] = useState({
    status: "loading",
    validLines: [],
    invalidLines: [],
    totalLines: 0,
    error: null,
  });

  const previousLineIndexRef = useRef(null);
  const playback = useLinePlayback(loadState.validLines, selectedFile);

  useEffect(() => {
    let isMounted = true;

    loadOpeningsManifest()
      .then((files) => {
        if (!isMounted) {
          return;
        }

        setAvailableFiles(files);
        setSelectedFile(files[0]?.path || "");
      })
      .catch((error) => {
        if (!isMounted) {
          return;
        }

        setLoadState({
          status: "error",
          validLines: [],
          invalidLines: [],
          totalLines: 0,
          error:
            error instanceof Error ? error.message : "Unknown manifest error",
        });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      return;
    }

    let isMounted = true;
    previousLineIndexRef.current = null;

    setLoadState({
      status: "loading",
      validLines: [],
      invalidLines: [],
      totalLines: 0,
      error: null,
    });

    loadLineCollection(selectedFile)
      .then((result) => {
        if (!isMounted) {
          return;
        }

        setLoadState({
          status: "ready",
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
          status: "error",
          validLines: [],
          invalidLines: [],
          totalLines: 0,
          error:
            error instanceof Error ? error.message : "Unknown loading error",
        });
      });

    return () => {
      isMounted = false;
    };
  }, [selectedFile]);

  function flipBoard() {
    setBoardOrientation((current) => (current === "white" ? "black" : "white"));
  }

  const selectedFileName = selectedFile || "No file selected";
  const heroDescription =
    loadState.status === "ready"
      ? `Every playable line in ${selectedFileName} is validated and replayed on the board in sequence. Parsed ${loadState.totalLines} raw lines, and invalid or empty entries are skipped automatically.`
      : `Every playable line in ${selectedFileName} is validated and replayed on the board in sequence. Invalid or empty entries are skipped automatically.`;

  useEffect(() => {
    if (loadState.status !== "ready") {
      return;
    }

    if (previousLineIndexRef.current === null) {
      previousLineIndexRef.current = playback.lineIndex;
      return;
    }

    if (previousLineIndexRef.current !== playback.lineIndex) {
      previousLineIndexRef.current = playback.lineIndex;
      setLineFlashVersion((current) => current + 1);
    }
  }, [loadState.status, playback.lineIndex]);

  useEffect(() => {
    function isEditableTarget(target) {
      if (!(target instanceof HTMLElement)) {
        return false;
      }

      const tagName = target.tagName.toLowerCase();
      return (
        target.isContentEditable ||
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select"
      );
    }

    function handleKeyDown(event) {
      if (
        playback.isPlaying ||
        event.repeat ||
        isEditableTarget(event.target)
      ) {
        return;
      }

      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        playback.nextMove();
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        playback.previousMove();
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        playback.nextLine();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [playback]);

  return (
    <main className="app-shell">
      <div className="hero">
        <div>
          <p className="eyebrow">ChessVision</p>
          <h1>QGD Line Theater</h1>
          <p className="hero-copy">{heroDescription}</p>
          <div className="file-selector">
            <label className="file-selector-label" htmlFor="opening-file">
              Source File
            </label>
            <select
              className="file-selector-input"
              id="opening-file"
              onChange={(event) => setSelectedFile(event.target.value)}
              value={selectedFile}
            >
              {availableFiles.map((file) => (
                <option key={file.path} value={file.path}>
                  {file.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loadState.status === "loading" ? (
        <section className="loading-card">
          <div className="spinner" />
          <div>
            <h2>Loading lines</h2>
            <p>Reading the selected opening file and validating SAN moves...</p>
          </div>
        </section>
      ) : null}

      {loadState.status === "error" ? (
        <section className="loading-card error-state">
          <div>
            <h2>File could not be loaded</h2>
            <p>{loadState.error}</p>
          </div>
        </section>
      ) : null}

      {loadState.status === "ready" ? (
        <ErrorBoundary>
          <section className="workspace-grid">
            <BoardPanel
              animationDuration={playback.effectiveAnimationDuration}
              animationsDisabled={playback.animationsDisabled}
              boardOrientation={boardOrientation}
              debugFen={playback.boardFen}
              lineFlashVersion={lineFlashVersion}
              lastMove={playback.activeMove}
              showAnimations={playback.boardAnimationEnabled}
            />
            <div className="side-column">
              <Controls
                animationsDisabled={playback.animationsDisabled}
                flipBoard={flipBoard}
                isCollapsed={isPlaybackCollapsed}
                isPlaying={playback.isPlaying}
                nextMove={playback.nextMove}
                nextLine={playback.nextLine}
                pieceAnimationDuration={playback.pieceAnimationDuration}
                playbackDelay={playback.playbackDelay}
                previousMove={playback.previousMove}
                previousLine={playback.previousLine}
                restartLine={playback.restartLine}
                setAnimationsDisabled={playback.setAnimationsDisabled}
                setPieceAnimationDuration={playback.setPieceAnimationDuration}
                setIsPlaying={playback.setIsPlaying}
                setPlaybackDelay={playback.setPlaybackDelay}
                onToggleCollapse={() =>
                  setIsPlaybackCollapsed((current) => !current)
                }
              />
              <InfoPanel
                activeLine={playback.activeLine}
                isCollapsed={isOverviewCollapsed}
                lineIndex={playback.lineIndex}
                moveIndex={playback.moveIndex}
                onJumpToLine={playback.goToLine}
                onToggleCollapse={() =>
                  setIsOverviewCollapsed((current) => !current)
                }
                totalLines={playback.totalLines}
              />
            </div>
          </section>
        </ErrorBoundary>
      ) : null}
    </main>
  );
}
