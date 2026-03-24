import { useEffect, useMemo, useRef, useState } from 'react';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const LINE_END_DELAY = 3000;
const LINE_START_DELAY = 3000;

export function useLinePlayback(lines, datasetKey) {
  const [lineIndex, setLineIndex] = useState(0);
  const [moveIndex, setMoveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackDelay, setPlaybackDelay] = useState(900);
  const [pieceAnimationDuration, setPieceAnimationDuration] = useState(420);
  const [animationsDisabled, setAnimationsDisabled] = useState(true);
  const [phase, setPhase] = useState('line_start_pause');
  const [forcedInstantFen, setForcedInstantFen] = useState(null);
  const advanceTimeoutRef = useRef(null);

  const activeLine = lines[lineIndex] || null;
  const activeMove = moveIndex > 0 ? activeLine?.moves[moveIndex - 1] || null : null;
  const boardFen = useMemo(() => {
    if (!activeLine) {
      return START_FEN;
    }

    return activeLine.positions[moveIndex] || activeLine.positions[0] || activeLine.initialFen || START_FEN;
  }, [activeLine, moveIndex]);
  const isLineTransitioning = phase !== 'playing';
  const shouldForceInstant = forcedInstantFen === boardFen;
  const boardAnimationEnabled =
    !animationsDisabled && !isLineTransitioning && moveIndex > 0 && !shouldForceInstant;
  const effectiveAnimationDuration = animationsDisabled ? 0 : pieceAnimationDuration;

  useEffect(() => {
    setLineIndex(0);
    setMoveIndex(0);
    setIsPlaying(false);
    setPhase("line_start_pause");
    setForcedInstantFen(null);
    window.clearTimeout(advanceTimeoutRef.current);
  }, [datasetKey]);

  useEffect(() => {
    window.clearTimeout(advanceTimeoutRef.current);

    if (!isPlaying || !activeLine) {
      return undefined;
    }

    advanceTimeoutRef.current = window.setTimeout(() => {
      if (phase === 'line_start_pause') {
        setPhase('playing');
        return;
      }

      if (phase === 'line_end_pause') {
        if (lineIndex >= lines.length - 1) {
          setIsPlaying(false);
          return;
        }

        const nextIndex = lineIndex + 1;
        const nextLineFen = lines[nextIndex]?.positions[0] || lines[nextIndex]?.initialFen || START_FEN;

        setForcedInstantFen(nextLineFen);
        setLineIndex(nextIndex);
        setMoveIndex(0);
        setPhase('line_start_pause');
        return;
      }

      if (moveIndex < activeLine.moves.length) {
        setMoveIndex((current) => current + 1);
        return;
      }

      setPhase('line_end_pause');
    }, phase === 'line_start_pause'
      ? LINE_START_DELAY
      : phase === 'line_end_pause'
        ? LINE_END_DELAY
        : playbackDelay);

    return () => {
      window.clearTimeout(advanceTimeoutRef.current);
    };
  }, [activeLine, isPlaying, lines.length, moveIndex, phase, playbackDelay]);

  useEffect(() => {
    if (!activeLine) {
      return;
    }

    if (shouldForceInstant) {
      setForcedInstantFen(null);
    }
  }, [activeLine, shouldForceInstant]);

  useEffect(() => {
    if (!activeLine) {
      return;
    }

    console.debug('[Playback]', {
      lineIndex,
      moveIndex,
      fen: boardFen,
      lastMove: activeMove?.san ?? null,
      phase,
      boardAnimationEnabled,
      animationsDisabled,
      forcedInstantFen,
      playbackDelay,
      pieceAnimationDuration: effectiveAnimationDuration,
    });
  }, [
    activeLine,
    activeMove,
    animationsDisabled,
    boardAnimationEnabled,
    boardFen,
    effectiveAnimationDuration,
    forcedInstantFen,
    lineIndex,
    moveIndex,
    phase,
    playbackDelay,
  ]);

  function setInstantTarget(nextIndex, nextMoveIndex) {
    const targetLine = lines[nextIndex];
    const targetFen =
      targetLine?.positions[nextMoveIndex] ||
      targetLine?.positions[0] ||
      targetLine?.initialFen ||
      START_FEN;

    setForcedInstantFen(targetFen);
  }

  function goToLine(nextIndex) {
    if (!lines.length) {
      return;
    }

    const boundedIndex = Math.min(Math.max(nextIndex, 0), lines.length - 1);
    setInstantTarget(boundedIndex, 0);
    setLineIndex(boundedIndex);
    setMoveIndex(0);
    setPhase('line_start_pause');
  }

  function nextLine() {
    goToLine(lineIndex + 1);
  }

  function previousLine() {
    goToLine(lineIndex - 1);
  }

  function restartLine() {
    setMoveIndex(0);
    setPhase('line_start_pause');
  }

  function nextMove() {
    if (!activeLine) {
      return;
    }

    setPhase('playing');

    if (moveIndex < activeLine.moves.length) {
      setMoveIndex((current) => current + 1);
      return;
    }

    nextLine();
  }

  function previousMove() {
    if (!activeLine) {
      return;
    }

    setPhase('playing');

    if (moveIndex > 0) {
      setMoveIndex((current) => current - 1);
      return;
    }

    if (lineIndex > 0) {
      const previousLineIndex = lineIndex - 1;
      const previous = lines[previousLineIndex];
      const previousMoveIndex = previous?.moves.length || 0;

      setInstantTarget(previousLineIndex, previousMoveIndex);
      setLineIndex(previousLineIndex);
      setMoveIndex(previousMoveIndex);
    }
  }

  return {
    activeLine,
    activeMove,
    boardAnimationEnabled,
    boardFen,
    animationsDisabled,
    effectiveAnimationDuration,
    isLineTransitioning,
    isPlaying,
    lineIndex,
    moveIndex,
    nextMove,
    nextLine,
    previousMove,
    previousLine,
    goToLine,
    restartLine,
    pieceAnimationDuration,
    playbackDelay,
    setAnimationsDisabled,
    setIsPlaying,
    setPieceAnimationDuration,
    setPlaybackDelay,
    totalLines: lines.length,
  };
}
