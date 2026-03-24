import { useEffect, useRef, useState } from 'react';

async function copyToClipboard(text) {
  if (!text) {
    return false;
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    console.debug('[Clipboard] navigator.clipboard failed', error);
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'absolute';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch (error) {
    console.debug('[Clipboard] fallback copy failed', error);
    return false;
  }
}

export default function InfoPanel({
  activeLine,
  isCollapsed,
  lineIndex,
  onJumpToLine,
  totalLines,
  onToggleCollapse,
}) {
  const [lineInputValue, setLineInputValue] = useState(
    totalLines ? String(lineIndex + 1) : '0',
  );
  const [copyState, setCopyState] = useState('idle');
  const copyResetRef = useRef(null);

  useEffect(() => {
    setLineInputValue(totalLines ? String(lineIndex + 1) : '0');
  }, [lineIndex, totalLines]);

  useEffect(() => () => window.clearTimeout(copyResetRef.current), []);

  function applyLineInput() {
    if (!totalLines) {
      setLineInputValue('0');
      return;
    }

    const parsed = Number.parseInt(lineInputValue, 10);

    if (!Number.isFinite(parsed) || parsed <= 0) {
      setLineInputValue(String(lineIndex + 1));
      return;
    }

    const clamped = Math.min(parsed, totalLines);
    setLineInputValue(String(clamped));
    onJumpToLine(clamped - 1);
  }

  async function handleCopyRawLine() {
    const copied = await copyToClipboard(activeLine?.raw?.trim() || '');

    setCopyState(copied ? 'copied' : 'failed');
    window.clearTimeout(copyResetRef.current);
    copyResetRef.current = window.setTimeout(() => setCopyState('idle'), 1400);
  }

  return (
    <section className="panel info-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Line telemetry</h2>
        </div>
        <button className="panel-toggle" onClick={onToggleCollapse} type="button">
          {isCollapsed ? 'Expand' : 'Collapse'}
        </button>
      </div>

      <div className={`panel-content${isCollapsed ? ' collapsed' : ''}`}>
        <div className="panel-content-inner">
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">Active Line</span>
              <input
                className="line-input"
                inputMode="numeric"
                onBlur={applyLineInput}
                onChange={(event) => setLineInputValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    applyLineInput();
                  }
                }}
                type="text"
                value={lineInputValue}
              />
            </div>
            <div className="stat-card">
              <span className="stat-label">Playable Lines</span>
              <strong>{totalLines}</strong>
            </div>
          </div>

          <div className="pgn-box">
            <div className="pgn-header">
              <span>Current Source Line</span>
              <button
                aria-label="Copy current source line"
                className={`copy-button${copyState === 'copied' ? ' copied' : ''}`}
                onClick={handleCopyRawLine}
                type="button"
              >
                <span aria-hidden="true">{copyState === 'copied' ? '✓' : '⧉'}</span>
                <span>{copyState === 'copied' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            {activeLine ? (
              <pre className="raw-notation">{activeLine.raw.trim()}</pre>
            ) : (
              <p className="empty-text">No playable line could be loaded.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
