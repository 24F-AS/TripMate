/**
 * matchCalculator.js
 * ──────────────────────────────────────────────────────────────────
 * Calculates a matchPercentage (0–100) between a reference user/trip
 * and a candidate user/trip based on four weighted criteria:
 *
 *   Criterion              Weight
 *   ─────────────────────  ──────
 *   Destination match       40 %
 *   Budget similarity       20 %
 *   Interests overlap       25 %
 *   Date overlap            15 %
 * ──────────────────────────────────────────────────────────────────
 */

/**
 * Destination match (+40%)
 * Awarded if city OR country matches (case-insensitive).
 *
 * @param {Object} refDest   – { city, country } of the reference trip
 * @param {Object} candDest  – { city, country } of the candidate trip
 * @returns {number} 0 or 40
 */
const scoreDestination = (refDest, candDest) => {
  if (!refDest || !candDest) return 0;

  const normalize = (str) => (str || '').trim().toLowerCase();

  const cityMatch = normalize(refDest.city) === normalize(candDest.city) && normalize(refDest.city) !== '';
  const countryMatch = normalize(refDest.country) === normalize(candDest.country) && normalize(refDest.country) !== '';

  // City match is more precise; country match gives half the weight
  if (cityMatch) return 40;
  if (countryMatch) return 20;
  return 0;
};

/**
 * Budget similarity (+20%)
 * Full score if budgets are within ±30% of each other.
 * Partial score (linear decay) between 30%–60% difference.
 * Zero score beyond 60% difference.
 *
 * @param {number} refBudget
 * @param {number} candBudget
 * @returns {number} 0–20
 */
const scoreBudget = (refBudget, candBudget) => {
  if (!refBudget || !candBudget || refBudget === 0) return 0;

  const diff = Math.abs(refBudget - candBudget);
  const percentDiff = diff / refBudget;

  if (percentDiff <= 0.3) return 20;                              // within 30% → full score
  if (percentDiff <= 0.6) return Math.round(20 * (1 - (percentDiff - 0.3) / 0.3)); // linear decay 30%–60%
  return 0;                                                       // beyond 60% → no score
};

/**
 * Interests overlap (+25%)
 * Uses Jaccard similarity: |A ∩ B| / |A ∪ B|
 * Scaled to a maximum of 25 points.
 *
 * @param {string[]} refInterests
 * @param {string[]} candInterests
 * @returns {number} 0–25
 */
const scoreInterests = (refInterests, candInterests) => {
  if (!Array.isArray(refInterests) || !Array.isArray(candInterests)) return 0;
  if (refInterests.length === 0 || candInterests.length === 0) return 0;

  const normalize = (arr) => arr.map((i) => i.trim().toLowerCase());
  const refSet = new Set(normalize(refInterests));
  const candSet = new Set(normalize(candInterests));

  let intersectionCount = 0;
  refSet.forEach((item) => {
    if (candSet.has(item)) intersectionCount++;
  });

  const unionCount = refSet.size + candSet.size - intersectionCount;
  const jaccard = intersectionCount / unionCount;

  return Math.round(jaccard * 25);
};

/**
 * Date overlap (+15%)
 * Full score if trip date ranges overlap completely.
 * Partial score proportional to overlap / reference duration.
 * Zero if no overlap.
 *
 * @param {Date|string} refStart   – reference trip start date
 * @param {Date|string} refEnd     – reference trip end date
 * @param {Date|string} candStart  – candidate trip start date
 * @param {Date|string} candEnd    – candidate trip end date
 * @returns {number} 0–15
 */
const scoreDates = (refStart, refEnd, candStart, candEnd) => {
  if (!refStart || !refEnd || !candStart || !candEnd) return 0;

  const rStart = new Date(refStart).getTime();
  const rEnd   = new Date(refEnd).getTime();
  const cStart = new Date(candStart).getTime();
  const cEnd   = new Date(candEnd).getTime();

  if (isNaN(rStart) || isNaN(rEnd) || isNaN(cStart) || isNaN(cEnd)) return 0;

  const overlapStart = Math.max(rStart, cStart);
  const overlapEnd   = Math.min(rEnd, cEnd);

  if (overlapEnd <= overlapStart) return 0; // no overlap

  const overlapDuration = overlapEnd - overlapStart;
  const refDuration     = rEnd - rStart;

  // Calculate overlap ratio (capped at 1.0)
  const overlapRatio = Math.min(overlapDuration / refDuration, 1);

  return Math.round(overlapRatio * 15);
};

/**
 * Main entry point – calculateMatch
 * ──────────────────────────────────────────────────────────────────
 * Given a reference trip + its owner, and a candidate trip + its owner,
 * returns a matchPercentage (0–100).
 *
 * @param {Object} params.refTrip     – reference Trip document
 * @param {Object} params.refUser     – reference User document
 * @param {Object} params.candTrip    – candidate Trip document
 * @param {Object} params.candUser    – candidate User document
 * @returns {number} matchPercentage
 */
const calculateMatch = ({ refTrip, refUser, candTrip, candUser }) => {
  let score = 0;

  // 1. Destination match (40%)
  score += scoreDestination(refTrip?.destination, candTrip?.destination);

  // 2. Budget similarity (20%) — compare user budgets (broader preference)
  const refBudget  = refTrip?.budget  || refUser?.budget  || 0;
  const candBudget = candTrip?.budget || candUser?.budget  || 0;
  score += scoreBudget(refBudget, candBudget);

  // 3. Interests overlap (25%) — merge trip + user interests for richness
  const refInterests  = [...new Set([...(refTrip?.interests || []),  ...(refUser?.interests   || [])])];
  const candInterests = [...new Set([...(candTrip?.interests || []), ...(candUser?.interests  || [])])];
  score += scoreInterests(refInterests, candInterests);

  // 4. Date overlap (15%)
  score += scoreDates(refTrip?.startDate, refTrip?.endDate, candTrip?.startDate, candTrip?.endDate);

  return Math.min(score, 100); // hard cap at 100
};

module.exports = { calculateMatch, scoreDestination, scoreBudget, scoreInterests, scoreDates };
