// Brief Types
export interface Brief {
  id?: string;
  businessObjective: string;
  brandCategory: 'fashion' | 'food' | 'tech' | 'corporate' | 'healthcare' | 'education' | 'other';
  targetAudience: {
    country: string;
    region?: string;
    demographics?: string;
    ageRange?: string;
    interests?: string[];
  };
  channels: ('social' | 'web' | 'email' | 'outdoor' | 'tv' | 'radio' | 'print')[];
  formats: ('photo' | 'video' | 'design')[];
  toneOfVoice: string;
  timeline: string;
  budgetBand: 'low' | 'medium' | 'high' | 'premium';
  brandAssets?: {
    logo?: string;
    colors?: string[];
    references?: string[];
    guidelines?: string;
  };
  createdAt?: Date;
}

// Campaign Draft Types
export interface CampaignDraft {
  briefId?: string;
  concepts: Array<{
    title: string;
    description: string;
    rationale?: string;
  }>;
  contentPlan: Array<{
    channel: string;
    format: string;
    count: number;
    frequency?: string;
  }>;
  ctas: string[];
  keywords: string[];
  estimatedReach?: string;
  kpis?: string[];
  createdAt?: Date;
}

// Creative Types
export interface Creative {
  id: string;
  name: string;
  email?: string;
  country: string;
  city: string;
  skills: string[];
  mediums: ('photo' | 'video' | 'design')[];
  themes: string[];
  dayRateBand: 'low' | 'medium' | 'high' | 'premium';
  portfolioTags: string[];
  languages: string[];
  availability: boolean;
  pastClients: string[];
  rating: number;
  completedProjectsCount: number;
  yearsOfExperience?: number;
  certifications?: string[];
  portfolioUrl?: string;
}

// Match Result Types
export interface MatchResult {
  creative: Creative;
  score: number;
  rank: number;
  scoreBreakdown: {
    skillMatch: number;
    themeRelevance: number;
    budgetFit: number;
    availability: number;
    experience: number;
    locationBonus: number;
  };
  matchReasons: string[];
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Request Types
export interface CreateBriefRequest {
  brief: Brief;
}

export interface MatchRequest {
  brief: Brief;
  filters?: {
    minRating?: number;
    maxBudget?: string;
    requiredSkills?: string[];
  };
}