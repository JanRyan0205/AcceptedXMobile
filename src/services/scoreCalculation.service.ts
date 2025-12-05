/**
 * Score Calculation Service
 * Implements the AcceptedX scoring algorithm
 * This service calculates individual component scores and total score
 */

interface AcademicsData {
  grade: string;
  gpa_unweighted?: number;
  gpa_weighted?: number;
  gpa_weighted_out_of?: number;
  ap_classes?: Array<{ name: string; score?: number }>;
  ib_classes?: Array<{ name: string; score?: number }>;
  honor_classes?: Array<{ name: string; score?: number }>;
  sat_score?: number;
  act_score?: number;
  psat_score?: number;
  math_grade?: number;
  english_grade?: number;
  science_grade?: number;
  history_grade?: number;
}

interface CommunityService {
  title: string;
  organization: string;
  total_hours?: number;
  hours?: number;
  relevance?: number; // AI analysis result (0-1.5)
}

interface ExtracurricularActivity {
  type: 'club' | 'competition' | 'summer_program' | 'internship';
  name: string;
  relevance?: number; // AI analysis result (0-100)
  hours_each_week?: number;
  total_hours?: number;
  position?: string;
  organization?: string;
  level?: string;
  competition_won?: string;
  [key: string]: any;
}

interface ScoreComponents {
  academics: number;
  extracurriculars: number;
  communityService: number;
  socialValidation: number;
  internship: number;
  passionProject: number;
  research: number;
}

interface ScoreResult {
  totalScore: number;
  components: ScoreComponents;
  breakdown: {
    academics: any;
    extracurriculars: any;
    communityService: any;
    socialValidation: any;
  };
}

/**
 * ACADEMICS SCORE (0-66 max)
 * Calculates GPA, Courses, and Test Scores
 */
export const calculateAcademicsScore = (academics: AcademicsData): {
  finalScore: number;
  gpaScore: number;
  coursesScore: number;
  testScore: number;
} => {
  let gpaScore = 0;
  const isMiddleSchool = ['6th Grade', '7th Grade', '8th Grade'].includes(academics.grade);

  if (isMiddleSchool) {
    // Middle School: Average of four core grades
    const gradeScore = (
      (Number(academics.math_grade) || 0) +
      (Number(academics.english_grade) || 0) +
      (Number(academics.science_grade) || 0) +
      (Number(academics.history_grade) || 0)
    ) * 0.25;
    gpaScore = gradeScore * 0.5;
  } else {
    // High School: Use maximum of unweighted or weighted GPA
    const gpaUnweightedScore = academics.gpa_unweighted
      ? Math.min((academics.gpa_unweighted / 4.0) * 50, 50)
      : 0;

    const gpaWeightedScore =
      academics.gpa_weighted && academics.gpa_weighted_out_of
        ? Math.min(
            (academics.gpa_weighted / academics.gpa_weighted_out_of) * 50,
            50
          )
        : 0;

    gpaScore = Math.max(gpaUnweightedScore, gpaWeightedScore);
  }

  // Courses Score (0-5): Count AP, IB, and Honors classes
  const courseCount =
    (academics.ap_classes?.length || 0) +
    (academics.ib_classes?.length || 0) +
    (academics.honor_classes?.length || 0);
  const coursesScore = courseCount >= 12 ? 5 : (courseCount / 12) * 5;

  // Test Score (0-16): Maximum of SAT or ACT
  const satScore = academics.sat_score
    ? (academics.sat_score / 1600) * 16
    : 0;
  const actScore = academics.act_score
    ? (academics.act_score / 36) * 16
    : 0;
  const testScore = Math.max(satScore, actScore);

  const finalScore = gpaScore + coursesScore + testScore;

  return {
    finalScore: Math.min(finalScore, 66),
    gpaScore,
    coursesScore,
    testScore,
  };
};

/**
 * HARMONIC WEIGHTING ALGORITHM
 * Used for: Extracurriculars, Community Service, Projects, Research
 * Gives exponentially higher weights to top-ranked items
 */
export const computeHarmonicFinalScore = (scoresArray: number[]): number => {
  if (!Array.isArray(scoresArray) || scoresArray.length === 0) return 0;

  // Sort scores in descending order
  const sortedScores = scoresArray
    .map(Number)
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => b - a);

  if (sortedScores.length === 0) return 0;

  // Calculate harmonic denominator: H = 1/1 + 1/2 + ... + 1/n
  let harmonicSum = 0;
  for (let i = 1; i <= sortedScores.length; i++) {
    harmonicSum += 1 / i;
  }

  // Apply harmonic weights
  let finalScore = 0;
  for (let i = 0; i < sortedScores.length; i++) {
    const rank = i + 1;
    const weight = (1 / rank) / harmonicSum;
    finalScore += weight * sortedScores[i];
  }

  return finalScore;
};

/**
 * EXTRACURRICULARS SCORE (0-5 max)
 * Combines relevance analysis (AI) with harmonic weighting
 *
 * IMPORTANT: The relevance scores should come from AI analysis on the backend
 * For now, this assumes you'll provide the relevance scores
 */
export const calculateExtracurricularsScore = (
  activities: ExtracurricularActivity[]
): number => {
  if (!Array.isArray(activities) || activities.length === 0) return 0;

  // Filter out activities with no relevance data
  const validActivities = activities.filter(
    (act) => act.relevance !== undefined && act.relevance > 0
  );

  if (validActivities.length === 0) return 0;

  // Extract relevance scores (0-100 scale) and normalize
  const relevanceScores = validActivities.map((act) => {
    const relevance = Number(act.relevance) || 0;
    // Normalize from 0-100 to 0-5 scale
    return (relevance / 100) * 5;
  });

  // Apply harmonic weighting
  const harmonicScore = computeHarmonicFinalScore(relevanceScores);

  // Cap at 5
  return Math.min(harmonicScore, 5);
};

/**
 * COMMUNITY SERVICE SCORE (0-5 max)
 * Combines hours score (0-3.5) + relevance/recognition score (0-1.5)
 */
export const calculateCommunityServiceScore = (
  services: CommunityService[]
): { finalScore: number; hoursScore: number; recognitionScore: number } => {
  if (!Array.isArray(services) || services.length === 0) {
    return { finalScore: 0, hoursScore: 0, recognitionScore: 0 };
  }

  // Calculate hours score
  let totalHoursScore = 0;
  services.forEach((service) => {
    const totalHours = Number(service.total_hours) ||
                      (Number(service.hours) * 38) || 0;
    const hoursScore = Math.min((totalHours / 350) * 3.5, 3.5);
    totalHoursScore = Math.min(totalHoursScore + hoursScore, 3.5);
  });

  // Calculate recognition score (from AI analysis)
  // IMPORTANT: This should come from AI on the backend
  // For now, sum the relevance scores (0-1.5 each, max 1.5 per service)
  const relevanceScores = services
    .map((s) => Math.min(Number(s.relevance) || 0, 1.5))
    .filter((r) => r > 0);

  const recognitionScore = relevanceScores.length > 0
    ? Math.min(computeHarmonicFinalScore(relevanceScores), 1.5)
    : 0;

  const finalScore = Math.min(totalHoursScore + recognitionScore, 5);

  return {
    finalScore,
    hoursScore: totalHoursScore,
    recognitionScore,
  };
};

/**
 * SOCIAL VALIDATION SCORE (0-5 max)
 * Awards, Media Recognition, Online Presence, Research Publications
 */
export const calculateSocialValidationScore = (socialData: any): number => {
  let totalScore = 0;

  const competitionLevelToScore = {
    international: 4,
    national: 3,
    state: 2,
    local: 1,
  };

  // Competition Awards
  if (socialData.competitions && Array.isArray(socialData.competitions)) {
    let awardScore = 0;
    socialData.competitions.forEach((competition: any) => {
      const wonText = String(competition?.competition_won || '').toLowerCase();
      const hasWon =
        /\bwon\b/i.test(wonText) ||
        /\bwin\b/i.test(wonText) ||
        /\bfinal\b/i.test(wonText) ||
        /\b(place|placed)\b/i.test(wonText) ||
        /\b([1-9][0-9]?)(st|nd|rd|th)?\b/i.test(wonText);

      if (hasWon) {
        const level = String(competition?.level || '').toLowerCase().trim();
        const points =
          competitionLevelToScore[level as keyof typeof competitionLevelToScore];
        if (points) {
          awardScore += points / 3;
        }
      }
    });
    totalScore += Math.min(awardScore, 5);
  }

  // Media Recognition (from socials data)
  // This would be populated from featured_in, invited_to_speak, portfolio, etc.
  const mediaScore = 0; // AI scores this from backend

  // Online Presence
  const onlinePresenceScore = 0; // AI scores this from backend

  // Research Publications
  const researchScore = 0; // AI scores this from backend

  return Math.min(totalScore + mediaScore + onlinePresenceScore + researchScore, 5);
};

/**
 * INTERNSHIP/SHADOWING SCORE (0-5 max)
 */
export const calculateInternshipScore = (internships: any[]): number => {
  if (!Array.isArray(internships) || internships.length === 0) return 0;

  // Score each internship based on hours and relevance
  const internshipScores = internships.map((internship) => {
    const hours = Number(internship.hours_each_week) || 0;
    const relevance = Number(internship.relevance) || 0; // From AI (0-100)

    // Normalize and combine
    const hoursScore = Math.min((hours / 40) * 2.5, 2.5);
    const relevanceScore = (relevance / 100) * 2.5;

    return hoursScore + relevanceScore;
  });

  // Apply harmonic weighting
  const finalScore = computeHarmonicFinalScore(internshipScores);

  return Math.min(finalScore, 5);
};

/**
 * PASSION PROJECT & RESEARCH SCORE (0-9 combined)
 * Projects scored 0-8, Research scored 0-8
 * Uses harmonic weighting for multiple entries
 */
export const calculatePassionProjectResearchScore = (
  projects: any[],
  research: any[]
): { finalScore: number; projectsScore: number; researchScore: number } => {
  const projectScores = projects
    .map((p) => Number(p.impact_score) || 0)
    .filter((s) => s > 0);

  const researchScores = research
    .map((r) => Number(r.impact_score) || 0)
    .filter((s) => s > 0);

  const projectsScore = projectScores.length > 0
    ? Math.min(computeHarmonicFinalScore(projectScores), 8)
    : 0;

  const researchScore = researchScores.length > 0
    ? Math.min(computeHarmonicFinalScore(researchScores), 8)
    : 0;

  const finalScore = Math.min(projectsScore + researchScore, 9);

  return {
    finalScore,
    projectsScore,
    researchScore,
  };
};

/**
 * MULTIDIMENSIONAL PENALTY
 * Penalizes overloading in one category
 * For now, returns 0 as this is calculated on the backend
 */
export const calculateMultidimensionalPenalty = (userData: any): number => {
  // This is a complex calculation done on the backend
  // It analyzes the balance across all categories
  // For mobile app, return 0 and let backend handle it
  return 0;
};

/**
 * TOTAL SCORE CALCULATION (0-100)
 * Combines all components with penalty application
 */
export const calculateTotalScore = (
  academicsScore: number,
  extracurricularsScore: number,
  communityServiceScore: number,
  socialValidationScore: number,
  internshipScore: number,
  passionProjectResearchScore: number,
  multidimensionalPenalty: number = 0
): number => {
  const penaltyDividend = (multidimensionalPenalty || 0) / 24;

  // Apply penalty with 60% floor
  const finalProjectResearch = Math.max(
    passionProjectResearchScore * 0.6,
    passionProjectResearchScore - penaltyDividend * 9
  );
  const finalExtracurriculars = Math.max(
    extracurricularsScore * 0.6,
    extracurricularsScore - penaltyDividend * 5
  );
  const finalInternship = Math.max(
    internshipScore * 0.6,
    internshipScore - penaltyDividend * 5
  );
  const finalCommunityService = Math.max(
    communityServiceScore * 0.6,
    communityServiceScore - penaltyDividend * 5
  );
  const finalSocial = Math.max(0, socialValidationScore);
  const finalAcademics = Math.max(0, academicsScore);

  // Sum all components
  const depthTotal =
    finalProjectResearch +
    finalExtracurriculars +
    finalInternship +
    finalCommunityService +
    finalSocial;

  const totalScore = finalAcademics + depthTotal;

  // Cap at 100
  return Math.max(0, Math.min(totalScore, 100));
};

/**
 * FULL SCORE CALCULATION
 * This is the main entry point
 *
 * IMPORTANT: For best results, you should still call the backend API
 * to get AI-analyzed scores for relevance, which significantly improves accuracy
 */
export const calculateFullScore = (userData: any): ScoreResult => {
  const academicsData = userData.academics || {};
  const extracurriculars = userData.extracurriculars || [];
  const communityServices = userData.community_service || [];
  const projects = userData.projects || [];
  const research = userData.research || [];

  // Calculate each component
  const academicsResult = calculateAcademicsScore(academicsData);
  const extracurricularsScore = calculateExtracurricularsScore(extracurriculars);
  const communityServiceResult = calculateCommunityServiceScore(communityServices);
  const socialScore = calculateSocialValidationScore(userData.socials || {});
  const internshipScore = calculateInternshipScore(
    userData.internships || []
  );
  const projectResearchResult = calculatePassionProjectResearchScore(
    projects,
    research
  );
  const penalty = calculateMultidimensionalPenalty(userData);

  // Calculate total
  const totalScore = calculateTotalScore(
    academicsResult.finalScore,
    extracurricularsScore,
    communityServiceResult.finalScore,
    socialScore,
    internshipScore,
    projectResearchResult.finalScore,
    penalty
  );

  return {
    totalScore: Math.round(totalScore * 100) / 100, // Round to 2 decimals
    components: {
      academics: academicsResult.finalScore,
      extracurriculars: extracurricularsScore,
      communityService: communityServiceResult.finalScore,
      socialValidation: socialScore,
      internship: internshipScore,
      passionProject: projectResearchResult.projectsScore,
      research: projectResearchResult.researchScore,
    },
    breakdown: {
      academics: academicsResult,
      extracurriculars: {
        score: extracurricularsScore,
        note: 'Requires AI analysis for relevance scores',
      },
      communityService: communityServiceResult,
      socialValidation: {
        score: socialScore,
        note: 'Requires AI analysis for complete scoring',
      },
    },
  };
};

/**
 * SCORE CATEGORY
 * Determines which category a score falls into
 */
export const getScoreCategory = (
  score: number
): 'Exceptional' | 'Strong' | 'Good' | 'Developing' => {
  if (score >= 85) return 'Exceptional';
  if (score >= 70) return 'Strong';
  if (score >= 55) return 'Good';
  return 'Developing';
};

export default {
  calculateAcademicsScore,
  computeHarmonicFinalScore,
  calculateExtracurricularsScore,
  calculateCommunityServiceScore,
  calculateSocialValidationScore,
  calculateInternshipScore,
  calculatePassionProjectResearchScore,
  calculateTotalScore,
  calculateFullScore,
  getScoreCategory,
};
