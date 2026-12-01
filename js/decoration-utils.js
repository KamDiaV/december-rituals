import { decorations } from "./decorations.js";
import { cookiePositions } from "./cookie-positions.js";

const MIN_DISTANCE = 20;

function getDistance(first, second) {
  return Math.hypot(
    first.x - second.x,
    first.y - second.y
  );
}

function getMinDistance(decorationId, cookieIndex, completedCookies) {
  const position = cookiePositions[cookieIndex];

  const matchingCookies = completedCookies.filter(
    (cookie) => cookie.decorationId === decorationId
  );

  if (matchingCookies.length === 0) {
    return Infinity;
  }

  return Math.min(
    ...matchingCookies.map((cookie) =>
      getDistance(position, cookiePositions[cookie.cookieIndex])
    )
  );
}

export function getNextDecoration(cookieIndex, completedCookies) {
  const roundSize = decorations.length;

  const roundStart =
    Math.floor(completedCookies.length / roundSize) * roundSize;

  const currentRound = completedCookies.slice(roundStart);

  const usedIds = new Set(
    currentRound.map((cookie) => cookie.decorationId)
  );

  const availableDecorations = decorations.filter(
    (decoration) => !usedIds.has(decoration.id)
  );

  const candidates = availableDecorations.map((decoration) => ({
    decoration,
    distance: getMinDistance(
      decoration.id,
      cookieIndex,
      completedCookies
    ),
  }));

  const suitableCandidates = candidates.filter(
    (candidate) => candidate.distance >= MIN_DISTANCE
  );

  if (suitableCandidates.length > 0) {
    const randomIndex = Math.floor(
      Math.random() * suitableCandidates.length
    );

    return suitableCandidates[randomIndex].decoration;
  }

  candidates.sort((first, second) => second.distance - first.distance);

  return candidates[0]?.decoration;
}