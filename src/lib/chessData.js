import { Chess } from "chess.js";

const FEN_TAG_PATTERN = /^\s*\[FEN\s+"([^"]+)"\]\s*(.*)$/i;
const MOVE_NUMBER_PATTERN = /^\d+\.(\.\.)?$/;
const RESULT_PATTERN = /^(1-0|0-1|1\/2-1\/2|\*)$/;

function sanitizeToken(token) {
  return token
    .trim()
    .replace(/[!?+#]+$/g, "")
    .replace(/^\.+|\.+$/g, "");
}

function tokenizeMoveSection(moveSection) {
  return moveSection
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\$\d+/g, " ")
    .split(/\s+/)
    .map(sanitizeToken)
    .filter(Boolean)
    .filter((token) => !MOVE_NUMBER_PATTERN.test(token))
    .filter((token) => !RESULT_PATTERN.test(token));
}

function parseSingleLine(rawLine, index) {
  const line = rawLine.trim();

  if (!line) {
    return {
      id: index,
      raw: rawLine,
      isValid: false,
      error: "Blank line",
    };
  }

  let fen = undefined;
  let moveSection = line;
  const fenMatch = line.match(FEN_TAG_PATTERN);

  if (fenMatch) {
    fen = fenMatch[1];
    moveSection = fenMatch[2] || "";
  }

  const tokens = tokenizeMoveSection(moveSection);

  if (tokens.length === 0) {
    return {
      id: index,
      raw: rawLine,
      isValid: false,
      error: "No moves found",
    };
  }

  try {
    const chess = new Chess(fen);
    const moves = [];
    const positions = [chess.fen()];

    for (const token of tokens) {
      const move = chess.move(token);

      if (!move) {
        throw new Error(`Illegal SAN token: ${token}`);
      }

      moves.push({
        captured: move.captured || null,
        flags: move.flags,
        isCapture: Boolean(move.captured),
        san: move.san,
        from: move.from,
        to: move.to,
        fenAfter: chess.fen(),
      });
      positions.push(chess.fen());
    }

    return {
      id: index,
      raw: rawLine,
      initialFen: fen || new Chess().fen(),
      moves,
      moveText: moves.map((move) => move.san).join(" "),
      finalFen: chess.fen(),
      positions,
      isValid: moves.length > 0,
      error: null,
    };
  } catch (error) {
    return {
      id: index,
      raw: rawLine,
      isValid: false,
      error: error instanceof Error ? error.message : "Unknown parse error",
    };
  }
}

export async function loadOpeningsManifest() {
  const response = await fetch("/openings-manifest.json");

  if (!response.ok) {
    throw new Error(`Manifest could not be loaded (${response.status})`);
  }

  const manifest = await response.json();

  if (!Array.isArray(manifest.files)) {
    throw new Error("Manifest format is invalid");
  }

  return manifest.files;
}

export async function loadLineCollection(filePath) {
  const response = await fetch(`/${filePath}`);

  if (!response.ok) {
    throw new Error(`File could not be loaded (${response.status})`);
  }

  const text = await response.text();
  const rawLines = text.split(/\r?\n/);
  const parsed = rawLines.map((line, index) => parseSingleLine(line, index));
  const validLines = parsed.filter((entry) => entry.isValid);
  const invalidLines = parsed.filter((entry) => !entry.isValid);

  return {
    rawLines,
    validLines,
    invalidLines,
    totalLines: rawLines.length,
  };
}
