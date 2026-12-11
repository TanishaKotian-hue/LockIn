/**
 * Normalize a string array to lowercase trimmed values for comparison.
 */
function normalizeList(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => String(item || '').trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Compute overlap between two string arrays, returning the original-cased matches from target.
 */
function getOverlap(sourceList, targetList) {
  const sourceSet = new Set(normalizeList(sourceList));
  if (!Array.isArray(targetList) || sourceSet.size === 0) return [];
  return targetList.filter((item) => sourceSet.has(String(item || '').trim().toLowerCase()));
}

/**
 * Calculate compatibility match score (0–100) between the current user and a candidate partner.
 *
 * Weights:
 * - Shared subjects: up to 40 pts
 * - Shared interests: up to 25 pts
 * - Shared skills: up to 15 pts
 * - Same college: 10 pts
 * - Same course / department: 5 pts
 * - Year of study proximity: up to 5 pts
 */
export function calculateMatchScore(currentUser, candidate) {
  if (!currentUser || !candidate) {
    return {
      score: 0,
      sharedSubjects: [],
      sharedInterests: [],
      sharedSkills: [],
      reasons: [],
    };
  }

  const sharedSubjects = getOverlap(currentUser.subjects, candidate.subjects);
  const sharedInterests = getOverlap(currentUser.interests, candidate.interests);
  const sharedSkills = getOverlap(currentUser.skills, candidate.skills);

  let score = 0;
  const reasons = [];

  if (sharedSubjects.length > 0) {
    score += Math.min(40, sharedSubjects.length * 15);
    reasons.push(`${sharedSubjects.length} shared subject${sharedSubjects.length > 1 ? 's' : ''}`);
  }

  if (sharedInterests.length > 0) {
    score += Math.min(25, sharedInterests.length * 10);
    reasons.push(`${sharedInterests.length} shared interest${sharedInterests.length > 1 ? 's' : ''}`);
  }

  if (sharedSkills.length > 0) {
    score += Math.min(15, sharedSkills.length * 7);
    reasons.push(`${sharedSkills.length} shared skill${sharedSkills.length > 1 ? 's' : ''}`);
  }

  if (
    currentUser.college &&
    candidate.college &&
    currentUser.college.trim().toLowerCase() === candidate.college.trim().toLowerCase()
  ) {
    score += 10;
    reasons.push('Same college');
  }

  if (
    currentUser.course &&
    candidate.course &&
    currentUser.course.trim().toLowerCase() === candidate.course.trim().toLowerCase()
  ) {
    score += 5;
    reasons.push('Same course');
  }

  const yearA = Number(currentUser.yearOfStudy);
  const yearB = Number(candidate.yearOfStudy);
  if (!Number.isNaN(yearA) && !Number.isNaN(yearB) && yearA > 0 && yearB > 0) {
    const diff = Math.abs(yearA - yearB);
    if (diff === 0) {
      score += 5;
      reasons.push('Same year');
    } else if (diff === 1) {
      score += 3;
    }
  }

  return {
    score: Math.min(100, score),
    sharedSubjects,
    sharedInterests,
    sharedSkills,
    reasons,
  };
}

export default calculateMatchScore;
