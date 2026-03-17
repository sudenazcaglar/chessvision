import { memo, useMemo } from 'react';
import { Chessboard } from 'react-chessboard';

const SAFE_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const BOARD_STYLE = {
  borderRadius: '28px',
  boxShadow: '0 30px 60px rgba(13, 18, 30, 0.28)',
  overflow: 'hidden',
  width: '100%',
};
const DARK_SQUARE_STYLE = { backgroundColor: '#6f6c87' };
const LIGHT_SQUARE_STYLE = { backgroundColor: '#f3ebd9' };
const EMPTY_SQUARE_STYLES = {};

const LAST_MOVE_HIGHLIGHT = {
  background:
    'radial-gradient(circle at center, rgba(196, 214, 233, 0.34) 0%, rgba(196, 214, 233, 0.22) 48%, rgba(196, 214, 233, 0.12) 100%)',
  boxShadow:
    'inset 0 0 0 1px rgba(255, 255, 255, 0.18), inset 0 0 22px rgba(196, 214, 233, 0.16), 0 0 22px rgba(196, 214, 233, 0.14)',
};
const CAPTURE_TARGET_HIGHLIGHT = {
  background:
    'radial-gradient(circle at center, rgba(230, 196, 178, 0.42) 0%, rgba(214, 184, 167, 0.28) 44%, rgba(196, 214, 233, 0.14) 100%)',
  boxShadow:
    'inset 0 0 0 1px rgba(255, 245, 236, 0.26), inset 0 0 28px rgba(231, 193, 173, 0.24), 0 0 26px rgba(214, 184, 167, 0.16)',
};

function BoardPanel({
  animationDuration,
  animationsDisabled,
  boardOrientation,
  debugFen,
  lineFlashVersion,
  lastMove,
  showAnimations,
}) {
  const safeFen = debugFen || SAFE_START_FEN;
  const squareStyles = useMemo(
    () => {
      if (!lastMove) {
        return EMPTY_SQUARE_STYLES;
      }

      return {
        [lastMove.from]: LAST_MOVE_HIGHLIGHT,
        [lastMove.to]: lastMove.isCapture ? CAPTURE_TARGET_HIGHLIGHT : LAST_MOVE_HIGHLIGHT,
      };
    },
    [lastMove],
  );

  const options = useMemo(
    () => ({
      id: 'qgd-line-player',
      position: safeFen,
      boardOrientation,
      allowDragging: false,
      animationDurationInMs: animationDuration,
      showAnimations: !animationsDisabled && showAnimations,
      squareStyles,
      boardStyle: BOARD_STYLE,
      darkSquareStyle: DARK_SQUARE_STYLE,
      lightSquareStyle: LIGHT_SQUARE_STYLE,
    }),
    [animationDuration, animationsDisabled, boardOrientation, safeFen, showAnimations, squareStyles],
  );

  console.debug('[BoardPanel]', {
    fen: safeFen,
    lastMove: lastMove?.san ?? null,
    highlightedSquares: lastMove ? [lastMove.from, lastMove.to] : [],
    animationsDisabled,
    boardOrientation,
    showAnimations: !animationsDisabled && showAnimations,
  });

  return (
    <div className="board-shell">
      <div className="board-glow" />
      {lineFlashVersion > 0 ? <div className="line-flash-overlay" key={lineFlashVersion} /> : null}
      <Chessboard options={options} />
    </div>
  );
}

export default memo(BoardPanel);
