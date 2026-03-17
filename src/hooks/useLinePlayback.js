import { useEffect, useMemo, useRef, useState } from 'react';

const MIN_SPEED = 220;
const MAX_SPEED = 1800;
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

function sliderToDelay(value) {
  const numeric = Number(value);
  const ratio = (numeric - 1) / 99;
  return Math.round(MAX_SPEED - ratio * (MAX_SPEED - MIN_SPEED));
}

export function useLinePlayback(lines) {
  const [lineIndex, setLineIndex] = useState(0);
  const [moveIndex, setMoveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedValue, setSpeedValue] = useState(60);
  const advanceTimeoutRef = useRef(null);

  const activeLine = lines[lineIndex] || null;
  const delay = sliderToDelay(speedValue);
  const activeMove = moveIndex > 0 ? activeLine?.moves[moveIndex - 1] || null : null;
  const boardFen = useMemo(() => {
    if (!activeLine) {
      return START_FEN;
    }

    return activeLine.positions[moveIndex] || activeLine.positions[0] || activeLine.initialFen || START_FEN;
  }, [activeLine, moveIndex]);

  useEffect(() => {
    window.clearTimeout(advanceTimeoutRef.current);

    if (!isPlaying || !activeLine) {
      return undefined;
    }

    advanceTimeoutRef.current = window.setTimeout(() => {
      if (moveIndex < activeLine.moves.length) {
        setMoveIndex((current) => current + 1);
        return;
      }

      setLineIndex((current) => {
        if (current >= lines.length - 1) {
          setIsPlaying(false);
          return current;
        }

        return current + 1;
      });
      setMoveIndex(0);
    }, moveIndex < activeLine.moves.length ? delay : Math.max(500, delay * 0.75));

    return () => {
      window.clearTimeout(advanceTimeoutRef.current);
    };
  }, [activeLine, delay, isPlaying, lines.length, moveIndex]);

  useEffect(() => {
    if (!activeLine) {
      return;
    }

    console.debug('[Playback]', {
      lineIndex,
      moveIndex,
      fen: boardFen,
      lastMove: activeMove?.san ?? null,
    });
  }, [activeLine, activeMove, boardFen, lineIndex, moveIndex]);

  function goToLine(nextIndex) {
    if (!lines.length) {
      return;
    }

    const boundedIndex = Math.min(Math.max(nextIndex, 0), lines.length - 1);
    setLineIndex(boundedIndex);
    setMoveIndex(0);
  }

  function nextLine() {
    goToLine(lineIndex + 1);
  }

  function previousLine() {
    goToLine(lineIndex - 1);
  }

  function restartLine() {
    setMoveIndex(0);
  }

  function nextMove() {
    if (!activeLine) {
      return;
    }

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
    boardFen,
    delay,
    isPlaying,
    lineIndex,
    moveIndex,
    nextMove,
    nextLine,
    previousMove,
    previousLine,
    restartLine,
    setIsPlaying,
    setSpeedValue,
    speedValue,
    totalLines: lines.length,
  };
}
