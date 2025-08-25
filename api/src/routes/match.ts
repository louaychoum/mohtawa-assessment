import express from 'express';
import fs from 'fs';
import path from 'path';
import { Brief, Creative, MatchResult, ApiResponse } from '../types';
import { MatchingService, MatchingWeights, MatchingMetrics } from '../services/matchingService';
import { validateBody, MatchRequestSchema, BriefSchema } from '../utils/validation';
import { AppError } from '../middleware/errorHandler';

export const matchRoutes = express.Router();
const matchingService = new MatchingService();

// Load creatives data
let creativesData: Creative[] = [];
try {
  const creativesPath = path.join(__dirname, '../data/creatives.json');
  const rawData = fs.readFileSync(creativesPath, 'utf-8');
  creativesData = JSON.parse(rawData);
} catch (error) {
  console.error('Failed to load creatives data:', error);
}

// POST /api/match - Find matching creatives for a brief
matchRoutes.post('/', validateBody(MatchRequestSchema), async (req, res, next) => {
  try {
    const { brief, filters } = req.body;

    // Apply filters if provided
    let filteredCreatives = [...creativesData];

    if (filters?.minRating) {
      filteredCreatives = filteredCreatives.filter(c => c.rating >= filters.minRating!);
    }

    if (filters?.maxBudget) {
      const budgetOrder = ['low', 'medium', 'high', 'premium'];
      const maxBudgetIndex = budgetOrder.indexOf(filters.maxBudget);
      filteredCreatives = filteredCreatives.filter(c => {
        const creativeIndex = budgetOrder.indexOf(c.dayRateBand);
        return creativeIndex <= maxBudgetIndex;
      });
    }

    if (filters?.requiredSkills && filters.requiredSkills.length > 0) {
      filteredCreatives = filteredCreatives.filter(c =>
        filters.requiredSkills!.some((skill: string) =>
          c.skills.some(creativeSkill =>
            creativeSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
      );
    }

    // Find matches
    const { matches, metrics } = await matchingService.findMatches(brief, filteredCreatives);

    // Limit to top 20 results for performance
    const topMatches = matches.slice(0, 20);

    const response: ApiResponse<{
      matches: MatchResult[];
      metrics: MatchingMetrics;
      appliedFilters: typeof filters;
    }> = {
      success: true,
      data: {
        matches: topMatches,
        metrics,
        appliedFilters: filters || {}
      },
      timestamp: new Date().toISOString()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Matching error:', error);
    next(new AppError('Failed to find creative matches', 500));
  }
});

// GET /api/match/test - Test matching algorithm with sample data
matchRoutes.get('/test', async (req, res, next) => {
  try {
    // Sample brief for testing
    const testBrief: Brief = {
      id: 'test-brief-001',
      businessObjective: 'Test the matching algorithm with a sample brief',
      brandCategory: 'fashion',
      targetAudience: {
        country: 'UAE',
        region: 'Dubai',
        demographics: 'Young professionals',
        ageRange: '25-35',
        interests: ['fashion', 'lifestyle']
      },
      channels: ['social', 'web'],
      formats: ['photo', 'video'],
      toneOfVoice: 'Modern and trendy',
      timeline: '2 weeks',
      budgetBand: 'medium',
      createdAt: new Date()
    };

    const { matches, metrics } = await matchingService.findMatches(testBrief, creativesData);

    // Test with different weight combinations
    const testWeights: MatchingWeights[] = [
      // Default weights
      { skillMatch: 0.25, themeRelevance: 0.20, budgetFit: 0.20, availability: 0.15, experience: 0.15, locationBonus: 0.05 },
      // Skills-focused
      { skillMatch: 0.40, themeRelevance: 0.20, budgetFit: 0.15, availability: 0.10, experience: 0.10, locationBonus: 0.05 },
      // Experience-focused
      { skillMatch: 0.20, themeRelevance: 0.15, budgetFit: 0.15, availability: 0.10, experience: 0.35, locationBonus: 0.05 }
    ];

    const weightTestResults = await matchingService.evaluateWeights(testBrief, creativesData, testWeights);

    const response: ApiResponse<{
      testBrief: Brief;
      defaultMatches: MatchResult[];
      defaultMetrics: MatchingMetrics;
      weightComparisons: Array<{ weights: MatchingWeights; metrics: MatchingMetrics }>;
      datasetStats: {
        totalCreatives: number;
        availableCreatives: number;
        countryDistribution: Record<string, number>;
        budgetDistribution: Record<string, number>;
      };
    }> = {
      success: true,
      data: {
        testBrief,
        defaultMatches: matches.slice(0, 10), // Top 10 for test
        defaultMetrics: metrics,
        weightComparisons: weightTestResults,
        datasetStats: {
          totalCreatives: creativesData.length,
          availableCreatives: creativesData.filter(c => c.availability).length,
          countryDistribution: creativesData.reduce((acc, c) => {
            acc[c.country] = (acc[c.country] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          budgetDistribution: creativesData.reduce((acc, c) => {
            acc[c.dayRateBand] = (acc[c.dayRateBand] || 0) + 1;
            return acc;
          }, {} as Record<string, number>)
        }
      },
      timestamp: new Date().toISOString()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Test matching error:', error);
    next(new AppError('Failed to run matching test', 500));
  }
});

// POST /api/match/weights - Test custom weights
matchRoutes.post('/weights', validateBody(BriefSchema.extend({
  weights: z.object({
    skillMatch: z.number().min(0).max(1),
    themeRelevance: z.number().min(0).max(1),
    budgetFit: z.number().min(0).max(1),
    availability: z.number().min(0).max(1),
    experience: z.number().min(0).max(1),
    locationBonus: z.number().min(0).max(1)
  }).refine(weights => {
    const sum = Object.values(weights).reduce((a, b) => a + b, 0);
    return Math.abs(sum - 1.0) < 0.01; // Allow small floating point errors
  }, { message: 'Weights must sum to 1.0' })
})), async (req, res, next) => {
  try {
    const { brief, weights } = req.body;

    const { matches, metrics } = await matchingService.findMatches(brief, creativesData, weights);

    const response: ApiResponse<{
      matches: MatchResult[];
      metrics: MatchingMetrics;
      customWeights: MatchingWeights;
    }> = {
      success: true,
      data: {
        matches: matches.slice(0, 15),
        metrics,
        customWeights: weights
      },
      timestamp: new Date().toISOString()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Custom weights matching error:', error);
    next(new AppError('Failed to match with custom weights', 500));
  }
});

// GET /api/match/stats - Get matching algorithm statistics
matchRoutes.get('/stats', (req, res) => {
  const stats = {
    datasetSize: creativesData.length,
    availableCreatives: creativesData.filter(c => c.availability).length,
    averageRating: creativesData.reduce((sum, c) => sum + c.rating, 0) / creativesData.length,
    countryDistribution: creativesData.reduce((acc, c) => {
      acc[c.country] = (acc[c.country] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    skillDistribution: creativesData.reduce((acc, c) => {
      c.skills.forEach(skill => {
        acc[skill] = (acc[skill] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>),
    mediumDistribution: creativesData.reduce((acc, c) => {
      c.mediums.forEach(medium => {
        acc[medium] = (acc[medium] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>),
    budgetDistribution: creativesData.reduce((acc, c) => {
      acc[c.dayRateBand] = (acc[c.dayRateBand] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    experienceStats: {
      averageYears: creativesData.reduce((sum, c) => sum + (c.yearsOfExperience || 0), 0) / creativesData.length,
      averageProjects: creativesData.reduce((sum, c) => sum + c.completedProjectsCount, 0) / creativesData.length
    }
  };

  const response: ApiResponse<typeof stats> = {
    success: true,
    data: stats,
    timestamp: new Date().toISOString()
  };

  res.status(200).json(response);
});

// Import z for validation
import { z } from 'zod';