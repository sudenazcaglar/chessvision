import { useMemo } from 'react';
import { Chessboard } from 'react-chessboard';

const SAFE_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

export default function BoardPanel({ animationDuration, debugFen, lastMove }) {
  const safeFen = debugFen || SAFE_START_FEN;

  const options = useMemo(
    () => ({
      id: 'qgd-line-player',
      position: safeFen,
      allowDragging: false,
      animationDurationInMs: animationDuration,
      showAnimations: true,
      arrows: lastMove
        ? [{ startSquare: lastMove.from, endSquare: lastMove.to, color: '#f3b36e' }]
        : [],
      boardStyle: {
        borderRadius: '28px',
        boxShadow: '0 30px 60px rgba(13, 18, 30, 0.28)',
        overflow: 'hidden',
      },
      darkSquareStyle: { backgroundColor: '#6f6c87' },
      lightSquareStyle: { backgroundColor: '#f3ebd9' },
    }),
    [animationDuration, lastMove, safeFen],
  );

  console.debug('[BoardPanel]', {
    fen: safeFen,
    lastMove: lastMove?.san ?? null,
  });

  return (
    <div className="board-shell">
      <div className="board-glow" />
      <Chessboard options={options} />
    </div>
  );
}
