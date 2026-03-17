import { useMemo } from 'react';
import { Chessboard } from 'react-chessboard';

const SAFE_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

const LAST_MOVE_HIGHLIGHT = {
  background:
    'radial-gradient(circle at center, rgba(196, 214, 233, 0.34) 0%, rgba(196, 214, 233, 0.22) 48%, rgba(196, 214, 233, 0.12) 100%)',
  boxShadow:
    'inset 0 0 0 1px rgba(255, 255, 255, 0.18), inset 0 0 22px rgba(196, 214, 233, 0.16), 0 0 22px rgba(196, 214, 233, 0.14)',
};

export default function BoardPanel({
  animationDuration,
  boardOrientation,
  debugFen,
  lastMove,
  showAnimations,
}) {
  const safeFen = debugFen || SAFE_START_FEN;

  const options = useMemo(
    () => ({
      id: 'qgd-line-player',
      position: safeFen,
      boardOrientation,
      allowDragging: false,
      animationDurationInMs: animationDuration,
      showAnimations,
      squareStyles: lastMove
        ? {
            [lastMove.from]: LAST_MOVE_HIGHLIGHT,
            [lastMove.to]: LAST_MOVE_HIGHLIGHT,
          }
        : {},
      boardStyle: {
        borderRadius: '28px',
        boxShadow: '0 30px 60px rgba(13, 18, 30, 0.28)',
        overflow: 'hidden',
      },
      darkSquareStyle: { backgroundColor: '#6f6c87' },
      lightSquareStyle: { backgroundColor: '#f3ebd9' },
    }),
    [animationDuration, boardOrientation, lastMove, safeFen, showAnimations],
  );

  console.debug('[BoardPanel]', {
    fen: safeFen,
    lastMove: lastMove?.san ?? null,
    highlightedSquares: lastMove ? [lastMove.from, lastMove.to] : [],
    boardOrientation,
    showAnimations,
  });

  return (
    <div className="board-shell">
      <div className="board-glow" />
      <Chessboard options={options} />
    </div>
  );
}
