import { Brief, Creative, MatchResult } from '../types';

export interface MatchingWeights {
  skillMatch: number;
  themeRelevance: number;
  budgetFit: number;
  availability: number;
  experience: number;
  locationBonus: number;
}

export interface MatchingMetrics {
  totalCreatives: number;
  averageScore: number;
  topScore: number;
  matchDistribution: {
    excellent: number; // 80-100
    good: number;      // 60-79
    fair: number;      // 40-59
    poor: number;      // 0-39
  };
  processingTime: number;
}

export class MatchingService {
  private readonly DEFAULT_WEIGHTS: MatchingWeights = {
    skillMatch: 0.25,
    themeRelevance: 0.20,
    budgetFit: 0.20,
    availability: 0.15,
    experience: 0.15,
    locationBonus: 0.05
  };

  private readonly BUDGET_MAPPING: Record<string, number> = {
    'low': 1,
    'medium': 2,
    'high': 3,
    'premium': 4
  };

  async findMatches(
    brief: Brief, 
    creatives: Creative[], 
    weights?: Partial<MatchingWeights>
  ): Promise<{ matches: MatchResult[]; metrics: MatchingMetrics }> {
    const startTime = Date.now();
    const finalWeights = { ...this.DEFAULT_WEIGHTS, ...weights };

    const matches: MatchResult[] = [];

    for (const creative of creatives) {
      const score = this.calculateScore(brief, creative, finalWeights);
      const scoreBreakdown = this.calculateScoreBreakdown(brief, creative);
      const matchReasons = this.generateMatchReasons(brief, creative, scoreBreakdown);

      matches.push({
        creative,
        score: Math.round(score * 100) / 100,
        rank: 0, // Will be set after sorting
        scoreBreakdown,
        matchReasons
      });
    }

    // Sort by score (descending) and assign ranks
    matches.sort((a, b) => b.score - a.score);
    matches.forEach((match, index) => {
      match.rank = index + 1;
    });

    const metrics = this.calculateMetrics(matches, Date.now() - startTime);

    return { matches, metrics };
  }

  private calculateScore(
    brief: Brief, 
    creative: Creative, 
    weights: MatchingWeights
  ): number {
    const breakdown = this.calculateScoreBreakdown(brief, creative);
    
    return (
      breakdown.skillMatch * weights.skillMatch +
      breakdown.themeRelevance * weights.themeRelevance +
      breakdown.budgetFit * weights.budgetFit +
      breakdown.availability * weights.availability +
      breakdown.experience * weights.experience +
      breakdown.locationBonus * weights.locationBonus
    );
  }

  private calculateScoreBreakdown(brief: Brief, creative: Creative) {
    return {
      skillMatch: this.calculateSkillMatch(brief, creative),
      themeRelevance: this.calculateThemeRelevance(brief, creative),
      budgetFit: this.calculateBudgetFit(brief, creative),
      availability: this.calculateAvailability(creative),
      experience: this.calculateExperience(creative),
      locationBonus: this.calculateLocationBonus(brief, creative)
    };
  }

  private calculateSkillMatch(brief: Brief, creative: Creative): number {
    const requiredFormats = brief.formats;
    const creativeMedias = creative.mediums;
    
    // Check format/medium alignment
    const formatMatches = requiredFormats.filter(format => 
      creativeMedias.includes(format)
    ).length;
    
    const formatScore = formatMatches / requiredFormats.length;

    // Check skill relevance based on brand category
    const categorySkills = this.getCategorySkills(brief.brandCategory);
    const skillMatches = categorySkills.filter(skill =>
      creative.skills.some(creativeSkill => 
        creativeSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(creativeSkill.toLowerCase())
      )
    ).length;
    
    const skillScore = categorySkills.length > 0 ? skillMatches / categorySkills.length : 0.5;

    // Combined score with format being more important
    return Math.min(100, (formatScore * 0.7 + skillScore * 0.3) * 100);
  }

  private calculateThemeRelevance(brief: Brief, creative: Creative): number {
    const briefThemes = [
      brief.brandCategory,
      brief.toneOfVoice,
      ...brief.targetAudience.interests || []
    ].map(theme => theme.toLowerCase());

    const creativeThemes = [
      ...creative.themes,
      ...creative.portfolioTags,
      ...creative.skills
    ].map(theme => theme.toLowerCase());

    const matches = briefThemes.filter(theme =>
      creativeThemes.some(creativeTheme =>
        creativeTheme.includes(theme) || theme.includes(creativeTheme)
      )
    ).length;

    const maxPossibleMatches = Math.max(briefThemes.length, 1);
    return Math.min(100, (matches / maxPossibleMatches) * 100);
  }

  private calculateBudgetFit(brief: Brief, creative: Creative): number {
    const briefBudgetLevel = this.BUDGET_MAPPING[brief.budgetBand] || 2;
    const creativeBudgetLevel = this.BUDGET_MAPPING[creative.dayRateBand] || 2;
    
    const difference = Math.abs(briefBudgetLevel - creativeBudgetLevel);
    
    // Perfect match = 100, one level off = 75, two levels = 50, three levels = 25
    switch (difference) {
      case 0: return 100;
      case 1: return 75;
      case 2: return 50;
      case 3: return 25;
      default: return 0;
    }
  }

  private calculateAvailability(creative: Creative): number {
    return creative.availability ? 100 : 20;
  }

  private calculateExperience(creative: Creative): number {
    const rating = creative.rating || 0;
    const projectCount = creative.completedProjectsCount || 0;
    const years = creative.yearsOfExperience || 0;

    // Normalize rating (0-5 to 0-100)
    const ratingScore = (rating / 5) * 40;
    
    // Project count score (diminishing returns)
    const projectScore = Math.min(30, projectCount * 2);
    
    // Years experience score
    const experienceScore = Math.min(30, years * 3);

    return Math.min(100, ratingScore + projectScore + experienceScore);
  }

  private calculateLocationBonus(brief: Brief, creative: Creative): number {
    const briefCountry = brief.targetAudience.country.toLowerCase();
    const creativeCountry = creative.country.toLowerCase();
    
    if (briefCountry === creativeCountry) {
      return 100;
    }

    // Middle East regional bonus
    const middleEastCountries = ['uae', 'saudi arabia', 'egypt', 'kuwait', 'qatar', 'bahrain', 'oman', 'jordan', 'lebanon'];
    const isBriefME = middleEastCountries.includes(briefCountry);
    const isCreativeME = middleEastCountries.includes(creativeCountry);
    
    if (isBriefME && isCreativeME) {
      return 60;
    }

    return 20;
  }

  private getCategorySkills(category: string): string[] {
    const skillMap: Record<string, string[]> = {
      'fashion': ['fashion photography', 'lifestyle', 'portrait', 'product photography'],
      'food': ['food photography', 'product styling', 'commercial', 'lifestyle'],
      'tech': ['product photography', 'corporate', 'minimalist design', 'ui/ux'],
      'corporate': ['corporate photography', 'business', 'professional'],
      'healthcare': ['medical photography', 'lifestyle', 'documentary'],
      'education': ['educational content', 'illustration', 'infographics'],
      'other': ['commercial', 'creative']
    };

    return skillMap[category] || skillMap['other'];
  }

  private generateMatchReasons(
    brief: Brief, 
    creative: Creative, 
    breakdown: any
  ): string[] {
    const reasons: string[] = [];

    // Skill match reasons
    if (breakdown.skillMatch >= 80) {
      reasons.push('Excellent skill alignment with project requirements');
    } else if (breakdown.skillMatch >= 60) {
      reasons.push('Good skill match for the project');
    }

    // Format compatibility
    const formatMatches = brief.formats.filter(format => 
      creative.mediums.includes(format)
    );
    if (formatMatches.length > 0) {
      reasons.push(`Specializes in ${formatMatches.join(', ')} formats`);
    }

    // Location advantage
    if (breakdown.locationBonus >= 100) {
      reasons.push('Local market expertise');
    } else if (breakdown.locationBonus >= 60) {
      reasons.push('Regional Middle East experience');
    }

    // Experience highlights
    if (creative.rating >= 4.5) {
      reasons.push('Highly rated creative professional');
    }
    
    if (creative.completedProjectsCount >= 50) {
      reasons.push('Extensive project portfolio');
    }

    // Budget compatibility
    if (breakdown.budgetFit >= 75) {
      reasons.push('Budget-compatible rate range');
    }

    // Availability
    if (creative.availability) {
      reasons.push('Currently available for projects');
    }

    // Theme relevance
    if (breakdown.themeRelevance >= 70) {
      reasons.push('Portfolio aligns with brand themes');
    }

    return reasons.slice(0, 5); // Limit to top 5 reasons
  }

  private calculateMetrics(matches: MatchResult[], processingTime: number): MatchingMetrics {
    const scores = matches.map(m => m.score);
    const totalCreatives = matches.length;
    
    const averageScore = scores.reduce((sum, score) => sum + score, 0) / totalCreatives;
    const topScore = Math.max(...scores);

    const distribution = {
      excellent: scores.filter(s => s >= 80).length,
      good: scores.filter(s => s >= 60 && s < 80).length,
      fair: scores.filter(s => s >= 40 && s < 60).length,
      poor: scores.filter(s => s < 40).length
    };

    return {
      totalCreatives,
      averageScore: Math.round(averageScore * 100) / 100,
      topScore: Math.round(topScore * 100) / 100,
      matchDistribution: distribution,
      processingTime
    };
  }

  // Utility method for testing different weight combinations
  async evaluateWeights(
    brief: Brief,
    creatives: Creative[],
    weightCombinations: MatchingWeights[]
  ): Promise<Array<{ weights: MatchingWeights; metrics: MatchingMetrics }>> {
    const results = [];

    for (const weights of weightCombinations) {
      const { metrics } = await this.findMatches(brief, creatives, weights);
      results.push({ weights, metrics });
    }

    return results;
  }
}