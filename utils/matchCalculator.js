const normalizeText = (value = '') => String(value).trim().toLowerCase();

const scoreDestination = (refDest = {}, candDest = {}) => {
  const refCity = normalizeText(refDest.city);
  const refCountry = normalizeText(refDest.country);
  const candCity = normalizeText(candDest.city);
  const candCountry = normalizeText(candDest.country);

  if (refCity && candCity && refCity === candCity) return 40;
  if (refCountry && candCountry && refCountry === candCountry) return 20;
  return 0;
};

const scoreBudget = (refBudget = 0, candBudget = 0) => {
  const base = Number(refBudget) || 0;
  const candidate = Number(candBudget) || 0;

  if (base === 0 && candidate === 0) return 20;
  if (base === 0 || candidate === 0) return 0;

  const diffRatio = Math.abs(candidate - base) / base;

  if (diffRatio <= 0.3) return 20;
  if (diffRatio >= 0.6) return 0;

  const progress = (0.6 - diffRatio) / 0.3;
  return Number((progress * 20).toFixed(2));
};

const scoreInterests = (refInterests = [], candInterests = []) => {
  const refSet = new Set(refInterests.map(normalizeText).filter(Boolean));
  const candSet = new Set(candInterests.map(normalizeText).filter(Boolean));

  if (!refSet.size && !candSet.size) return 0;

  const intersectionCount = [...refSet].filter((interest) => candSet.has(interest)).length;
  const unionCount = new Set([...refSet, ...candSet]).size;

  if (!unionCount) return 0;

  return Number(((intersectionCount / unionCount) * 25).toFixed(2));
};

const scoreDates = (refStart, refEnd, candStart, candEnd) => {
  const refStartDate = new Date(refStart);
  const refEndDate = new Date(refEnd);
  const candStartDate = new Date(candStart);
  const candEndDate = new Date(candEnd);

  if (
    Number.isNaN(refStartDate.getTime()) ||
    Number.isNaN(refEndDate.getTime()) ||
    Number.isNaN(candStartDate.getTime()) ||
    Number.isNaN(candEndDate.getTime())
  ) {
    return 0;
  }

  const overlapStart = Math.max(refStartDate.getTime(), candStartDate.getTime());
  const overlapEnd = Math.min(refEndDate.getTime(), candEndDate.getTime());

  if (overlapEnd <= overlapStart) return 0;

  const overlapDuration = overlapEnd - overlapStart;
  const refDuration = refEndDate.getTime() - refStartDate.getTime();
  const candDuration = candEndDate.getTime() - candStartDate.getTime();
  const shorterDuration = Math.min(refDuration, candDuration);

  if (shorterDuration <= 0) return 0;

  return Number(((overlapDuration / shorterDuration) * 15).toFixed(2));
};

const calculateMatch = ({ refTrip, refUser, candTrip, candUser }) => {
  const destinationScore = scoreDestination(refTrip?.destination, candTrip?.destination);
  const budgetScore = scoreBudget(refTrip?.budget, candTrip?.budget);
  const interestScore = scoreInterests(
    [...(refTrip?.interests || []), ...(refUser?.interests || [])],
    [...(candTrip?.interests || []), ...(candUser?.interests || [])]
  );
  const dateScore = scoreDates(
    refTrip?.startDate,
    refTrip?.endDate,
    candTrip?.startDate,
    candTrip?.endDate
  );

  const total = destinationScore + budgetScore + interestScore + dateScore;
  return Math.min(100, Number(total.toFixed(2)));
};

module.exports = {
  calculateMatch,
  scoreDestination,
  scoreBudget,
  scoreInterests,
  scoreDates,
};
