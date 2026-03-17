import { useEffect, useMemo, useRef, useState } from 'react';

const MIN_PLAYBACK_DELAY = 220;
const MAX_PLAYBACK_DELAY = 1800;
const MIN_ANIMATION_DURATION = 120;
const MAX_ANIMATION_DURATION = 900;
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const LINE_END_DELAY = 3000;
const LINE_START_DELAY = 3000;

function sliderToPlaybackDelay(value) {
  const numeric = Number(value);
  const ratio = (numeric - 1) / 99;
  return Math.round(MAX_PLAYBACK_DELAY - ratio * (MAX_PLAYBACK_DELAY - MIN_PLAYBACK_DELAY));
}

function sliderToAnimationDuration(value) {
  const numeric = Number(value);
  const ratio = (numeric - 1) / 99;
  return Math.round(MIN_ANIMATION_DURATION + ratio * (MAX_ANIMATION_DURATION - MIN_ANIMATION_DURATION));
}

export function useLinePlayback(lines) {
  const [lineIndex, setLineIndex] = useState(0);
  const [moveIndex, setMoveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackDelayValue, setPlaybackDelayValue] = useState(60);
  const [animationSpeedValue, setAnimationSpeedValue] = useState(48);
  const [phase, setPhase] = useState('line_start_pause');
  const advanceTimeoutRef = useRef(null);

  const activeLine = lines[lineIndex] || null;
  const playbackDelay = sliderToPlaybackDelay(playbackDelayValue);
  const pieceAnimationDuration = sliderToAnimationDuration(animationSpeedValue);
  const activeMove = moveIndex > 0 ? activeLine?.moves[moveIndex - 1] || null : null;
  const boardFen = useMemo(() => {
    if (!activeLine) {
      return START_FEN;
    }

    return activeLine.positions[moveIndex] || activeLine.positions[0] || activeLine.initialFen || START_FEN;
  }, [activeLine, moveIndex]);
  const isLineTransitioning = phase !== 'playing';
  const boardAnimationEnabled = !isLineTransitioning && moveIndex > 0;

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
        setLineIndex((current) => {
          if (current >= lines.length - 1) {
            setIsPlaying(false);
            return current;
          }

          return current + 1;
        });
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

    console.debug('[Playback]', {
      lineIndex,
      moveIndex,
      fen: boardFen,
      lastMove: activeMove?.san ?? null,
      phase,
      boardAnimationEnabled,
      playbackDelay,
      pieceAnimationDuration,
    });
  }, [
    activeLine,
    activeMove,
    boardAnimationEnabled,
    boardFen,
    lineIndex,
    moveIndex,
    phase,
    pieceAnimationDuration,
    playbackDelay,
  ]);

  function goToLine(nextIndex) {
    if (!lines.length) {
      return;
    }

    const boundedIndex = Math.min(Math.max(nextIndex, 0), lines.length - 1);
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
      setLineIndex(previousLineIndex);
      setMoveIndex(previous?.moves.length || 0);
    }
  }

  return {
    activeLine,
    activeMove,
    boardAnimationEnabled,
    boardFen,
    isLineTransitioning,
    isPlaying,
    lineIndex,
    moveIndex,
    nextMove,
    nextLine,
    previousMove,
    previousLine,
    restartLine,
    pieceAnimationDuration,
    playbackDelay,
    setIsPlaying,
    setAnimationSpeedValue,
    setPlaybackDelayValue,
    animationSpeedValue,
    playbackDelayValue,
    totalLines: lines.length,
  };
}
