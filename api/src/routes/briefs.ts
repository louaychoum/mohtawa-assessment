import express from 'express';
import { Brief, CampaignDraft, ApiResponse } from '../types';
import { AIService } from '../services/aiService';
import { validateBody, BriefSchema } from '../utils/validation';
import { AppError } from '../middleware/errorHandler';
import { v4 as uuidv4 } from 'uuid';

export const briefRoutes = express.Router();
const aiService = new AIService();

// POST /api/briefs - Generate campaign from brief
briefRoutes.post('/', validateBody(BriefSchema), async (req, res, next) => {
  try {
    const briefData: Brief = req.body;
    briefData.id = uuidv4();
    briefData.createdAt = new Date();

    // Generate campaign using AI service
    const campaign = await aiService.generateCampaign(briefData);

    const response: ApiResponse<CampaignDraft> = {
      success: true,
      data: campaign,
      timestamp: new Date().toISOString()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Brief processing error:', error);
    next(new AppError('Failed to generate campaign from brief', 500));
  }
});

// GET /api/briefs/example - Get example brief
briefRoutes.get('/example', (req, res) => {
  const exampleBrief: Brief = {
    id: 'example-brief-001',
    businessObjective: 'Launch a new luxury skincare line targeting affluent women in the UAE, focusing on anti-aging benefits and premium positioning in the competitive beauty market.',
    brandCategory: 'fashion',
    targetAudience: {
      country: 'UAE',
      region: 'Dubai',
      demographics: 'Affluent women, professionals and entrepreneurs',
      ageRange: '28-45',
      interests: ['luxury beauty', 'skincare', 'wellness', 'premium lifestyle']
    },
    channels: ['social', 'web', 'email'],
    formats: ['photo', 'video'],
    toneOfVoice: 'Luxurious, sophisticated, empowering, and trustworthy',
    timeline: '3 months campaign launch',
    budgetBand: 'premium',
    brandAssets: {
      colors: ['#C9A96E', '#FFFFFF', '#000000'],
      references: ['Chanel', 'La Mer', 'SK-II'],
      guidelines: 'Maintain elegant, minimalist aesthetic. Use high-quality imagery. Emphasize premium ingredients and scientific backing.'
    },
    createdAt: new Date()
  };

  const response: ApiResponse<Brief> = {
    success: true,
    data: exampleBrief,
    timestamp: new Date().toISOString()
  };

  res.status(200).json(response);
});

// GET /api/briefs/validate - Validate brief data
briefRoutes.post('/validate', validateBody(BriefSchema), (req, res) => {
  const response: ApiResponse<{ isValid: boolean }> = {
    success: true,
    data: { isValid: true },
    timestamp: new Date().toISOString()
  };

  res.status(200).json(response);
});

// GET /api/briefs/categories - Get available brand categories
briefRoutes.get('/categories', (req, res) => {
  const categories = [
    { value: 'fashion', label: 'Fashion & Beauty', description: 'Clothing, accessories, cosmetics, luxury goods' },
    { value: 'food', label: 'Food & Beverage', description: 'Restaurants, food products, beverages, catering' },
    { value: 'tech', label: 'Technology', description: 'Software, hardware, digital services, startups' },
    { value: 'corporate', label: 'Corporate', description: 'B2B services, consulting, finance, real estate' },
    { value: 'healthcare', label: 'Healthcare', description: 'Medical services, pharmaceuticals, wellness' },
    { value: 'education', label: 'Education', description: 'Schools, universities, training, e-learning' },
    { value: 'other', label: 'Other', description: 'Any other industry or mixed categories' }
  ];

  const response: ApiResponse<typeof categories> = {
    success: true,
    data: categories,
    timestamp: new Date().toISOString()
  };

  res.status(200).json(response);
});

// GET /api/briefs/countries - Get supported Middle East countries
briefRoutes.get('/countries', (req, res) => {
  const countries = [
    { value: 'UAE', label: 'United Arab Emirates', regions: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'] },
    { value: 'Saudi Arabia', label: 'Saudi Arabia', regions: ['Riyadh', 'Jeddah', 'Dammam', 'Mecca'] },
    { value: 'Egypt', label: 'Egypt', regions: ['Cairo', 'Alexandria', 'Giza', 'Luxor'] },
    { value: 'Kuwait', label: 'Kuwait', regions: ['Kuwait City', 'Hawalli', 'Salmiya'] },
    { value: 'Qatar', label: 'Qatar', regions: ['Doha', 'Al Rayyan', 'Al Wakrah'] },
    { value: 'Bahrain', label: 'Bahrain', regions: ['Manama', 'Riffa', 'Muharraq'] },
    { value: 'Oman', label: 'Oman', regions: ['Muscat', 'Salalah', 'Nizwa'] },
    { value: 'Jordan', label: 'Jordan', regions: ['Amman', 'Zarqa', 'Irbid'] },
    { value: 'Lebanon', label: 'Lebanon', regions: ['Beirut', 'Tripoli', 'Sidon'] }
  ];

  const response: ApiResponse<typeof countries> = {
    success: true,
    data: countries,
    timestamp: new Date().toISOString()
  };

  res.status(200).json(response);
});