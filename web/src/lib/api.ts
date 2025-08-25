import { Brief, CampaignDraft, MatchResult, ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public response?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiClient {
  private async fetchWithErrorHandling<T>(
    url: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new ApiError(
          data.error || `HTTP Error ${response.status}`,
          response.status,
          data
        );
      }

      if (!data.success) {
        throw new ApiError(
          data.error || 'API request failed',
          response.status,
          data
        );
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      // Network or parsing errors
      throw new ApiError(
        error instanceof Error ? error.message : 'Unknown error occurred',
        0
      );
    }
  }

  // Brief APIs
  async createBrief(brief: Brief): Promise<CampaignDraft> {
    const response = await this.fetchWithErrorHandling<CampaignDraft>('/briefs', {
      method: 'POST',
      body: JSON.stringify(brief),
    });

    return response.data!;
  }

  async getExampleBrief(): Promise<Brief> {
    const response = await this.fetchWithErrorHandling<Brief>('/briefs/example');
    return response.data!;
  }

  async validateBrief(brief: Brief): Promise<{ isValid: boolean }> {
    const response = await this.fetchWithErrorHandling<{ isValid: boolean }>('/briefs/validate', {
      method: 'POST',
      body: JSON.stringify(brief),
    });

    return response.data!;
  }

  async getBrandCategories(): Promise<Array<{
    value: string;
    label: string;
    description: string;
  }>> {
    const response = await this.fetchWithErrorHandling<Array<{
      value: string;
      label: string;
      description: string;
    }>>('/briefs/categories');

    return response.data!;
  }

  async getCountries(): Promise<Array<{
    value: string;
    label: string;
    regions: string[];
  }>> {
    const response = await this.fetchWithErrorHandling<Array<{
      value: string;
      label: string;
      regions: string[];
    }>>('/briefs/countries');

    return response.data!;
  }

  // Match APIs
  async findMatches(
    brief: Brief,
    filters?: {
      minRating?: number;
      maxBudget?: string;
      requiredSkills?: string[];
    }
  ): Promise<{
    matches: MatchResult[];
    metrics: {
      totalCreatives: number;
      averageScore: number;
      topScore: number;
      matchDistribution: {
        excellent: number;
        good: number;
        fair: number;
        poor: number;
      };
      processingTime: number;
    };
    appliedFilters: typeof filters;
  }> {
    const response = await this.fetchWithErrorHandling<{
      matches: MatchResult[];
      metrics: {
        totalCreatives: number;
        averageScore: number;
        topScore: number;
        matchDistribution: {
          excellent: number;
          good: number;
          fair: number;
          poor: number;
        };
        processingTime: number;
      };
      appliedFilters: typeof filters;
    }>('/match', {
      method: 'POST',
      body: JSON.stringify({ brief, filters }),
    });

    return response.data!;
  }

  async testMatching(): Promise<{
    testBrief: Brief;
    defaultMatches: MatchResult[];
    defaultMetrics: any;
    weightComparisons: any[];
    datasetStats: {
      totalCreatives: number;
      availableCreatives: number;
      countryDistribution: Record<string, number>;
      budgetDistribution: Record<string, number>;
    };
  }> {
    const response = await this.fetchWithErrorHandling<{
      testBrief: Brief;
      defaultMatches: MatchResult[];
      defaultMetrics: any;
      weightComparisons: any[];
      datasetStats: {
        totalCreatives: number;
        availableCreatives: number;
        countryDistribution: Record<string, number>;
        budgetDistribution: Record<string, number>;
      };
    }>('/match/test');

    return response.data!;
  }

  async getMatchingStats(): Promise<{
    datasetSize: number;
    availableCreatives: number;
    averageRating: number;
    countryDistribution: Record<string, number>;
    skillDistribution: Record<string, number>;
    mediumDistribution: Record<string, number>;
    budgetDistribution: Record<string, number>;
    experienceStats: {
      averageYears: number;
      averageProjects: number;
    };
  }> {
    const response = await this.fetchWithErrorHandling<{
      datasetSize: number;
      availableCreatives: number;
      averageRating: number;
      countryDistribution: Record<string, number>;
      skillDistribution: Record<string, number>;
      mediumDistribution: Record<string, number>;
      budgetDistribution: Record<string, number>;
      experienceStats: {
        averageYears: number;
        averageProjects: number;
      };
    }>('/match/stats');

    return response.data!;
  }
}

// Create and export singleton instance
export const apiClient = new ApiClient();

// Convenience functions
export const briefApi = {
  create: (brief: Brief) => apiClient.createBrief(brief),
  getExample: () => apiClient.getExampleBrief(),
  validate: (brief: Brief) => apiClient.validateBrief(brief),
  getCategories: () => apiClient.getBrandCategories(),
  getCountries: () => apiClient.getCountries(),
};

export const matchApi = {
  find: (brief: Brief, filters?: Parameters<typeof apiClient.findMatches>[1]) =>
    apiClient.findMatches(brief, filters),
  test: () => apiClient.testMatching(),
  getStats: () => apiClient.getMatchingStats(),
};

// React hooks for API calls
export function useApi() {
  return { apiClient, briefApi, matchApi };
}

// Utility functions for error handling
export function handleApiError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return 'Network error. Please check your internet connection.';
    }
    if (error.status >= 400 && error.status < 500) {
      return error.message || 'Invalid request. Please check your input.';
    }
    if (error.status >= 500) {
      return 'Server error. Please try again later.';
    }
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unknown error occurred. Please try again.';
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}