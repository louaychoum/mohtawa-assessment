import Groq from 'groq-sdk';
import { Brief, CampaignDraft } from '../types';

let groqClient: Groq | null = null;

function getGroqClient(): Groq {
  if (!groqClient) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY environment variable is required');
    }
    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return groqClient;
}

interface CulturalContext {
  country: string;
  culturalNuances: string[];
  marketInsights: string[];
  communicationStyle: string;
  religiousConsiderations: string[];
  businessPractices: string[];
}

const CULTURAL_CONTEXTS: Record<string, CulturalContext> = {
  'UAE': {
    country: 'UAE',
    culturalNuances: [
      'Multicultural environment with Emirati heritage',
      'English and Arabic widely used',
      'Luxury and innovation-focused market',
      'Family and tradition values important'
    ],
    marketInsights: [
      'High disposable income in urban areas',
      'Tech-savvy, early adopters',
      'Premium brand preference',
      'Social media highly influential'
    ],
    communicationStyle: 'Professional, aspirational, respectful',
    religiousConsiderations: [
      'Islamic values respected',
      'Halal considerations for food/beauty',
      'Modest imagery preferred',
      'Ramadan and Eid timing awareness'
    ],
    businessPractices: [
      'Relationship-based business culture',
      'Respect for hierarchy',
      'Long-term partnership focus'
    ]
  },
  'Saudi Arabia': {
    country: 'Saudi Arabia',
    culturalNuances: [
      'Strong Islamic heritage and values',
      'Vision 2030 modernization drive',
      'Growing youth population',
      'Traditional meets modern'
    ],
    marketInsights: [
      'Largest economy in Middle East',
      'Government-driven diversification',
      'Entertainment and tourism growth',
      'Female workforce participation increasing'
    ],
    communicationStyle: 'Respectful, family-oriented, aspirational',
    religiousConsiderations: [
      'Islamic principles central',
      'Prayer times consideration',
      'Halal certification important',
      'Conservative imagery standards'
    ],
    businessPractices: [
      'Formal business etiquette',
      'Trust and relationship building essential',
      'Government sector significance'
    ]
  },
  'Egypt': {
    country: 'Egypt',
    culturalNuances: [
      'Rich historical and cultural heritage',
      'Arabic cultural hub',
      'Entertainment industry center',
      'Strong family and community bonds'
    ],
    marketInsights: [
      'Large population base',
      'Price-sensitive market',
      'Growing digital adoption',
      'Youth demographic dominance'
    ],
    communicationStyle: 'Warm, expressive, community-focused',
    religiousConsiderations: [
      'Majority Muslim population',
      'Coptic Christian minority',
      'Religious holidays significance',
      'Family values emphasis'
    ],
    businessPractices: [
      'Relationship-centric approach',
      'Negotiation culture',
      'Government bureaucracy awareness'
    ]
  },
  'Kuwait': {
    country: 'Kuwait',
    culturalNuances: [
      'Traditional Bedouin heritage',
      'Oil wealth influence',
      'Small, tight-knit community',
      'Conservative social values'
    ],
    marketInsights: [
      'High per capita income',
      'Government sector dominance',
      'Luxury goods market',
      'Import-dependent economy'
    ],
    communicationStyle: 'Formal, respectful, traditional',
    religiousConsiderations: [
      'Islamic values paramount',
      'Traditional gender roles',
      'Religious calendar observance',
      'Modest presentation expected'
    ],
    businessPractices: [
      'Formal protocol important',
      'Family business prevalence',
      'Government connections valuable'
    ]
  }
};

export class AIService {
  private getCulturalContext(country: string): CulturalContext | null {
    return CULTURAL_CONTEXTS[country] || null;
  }

  private buildCulturalPrompt(brief: Brief): string {
    const culturalContext = this.getCulturalContext(brief.targetAudience.country);
    
    let culturalPrompt = '';
    if (culturalContext) {
      culturalPrompt = `
CRITICAL CULTURAL CONTEXT for ${culturalContext.country}:
- Cultural nuances: ${culturalContext.culturalNuances.join(', ')}
- Market insights: ${culturalContext.marketInsights.join(', ')}
- Communication style: ${culturalContext.communicationStyle}
- Religious considerations: ${culturalContext.religiousConsiderations.join(', ')}
- Business practices: ${culturalContext.businessPractices.join(', ')}

MANDATORY REQUIREMENTS:
- All content must be culturally appropriate and respectful
- Consider local customs, values, and sensitivities
- Avoid any content that could be offensive or inappropriate
- Ensure messaging resonates with local audience expectations
- Consider religious holidays and practices in timing recommendations
`;
    }

    return culturalPrompt;
  }

  async generateCampaign(brief: Brief): Promise<CampaignDraft> {
    const culturalPrompt = this.buildCulturalPrompt(brief);
    
    const systemPrompt = `You are an expert marketing strategist specializing in Middle East markets. Generate a comprehensive campaign draft based on the provided brief.

${culturalPrompt}

RESPONSE FORMAT (JSON only, no markdown):
{
  "concepts": [
    {
      "title": "Concept Title",
      "description": "Detailed concept description",
      "rationale": "Why this concept works for the target audience"
    }
  ],
  "contentPlan": [
    {
      "channel": "social/web/email/etc",
      "format": "photo/video/design",
      "count": number,
      "frequency": "daily/weekly/monthly"
    }
  ],
  "ctas": ["Call to action 1", "Call to action 2"],
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "estimatedReach": "reach estimate",
  "kpis": ["KPI 1", "KPI 2", "KPI 3"]
}`;

    const userPrompt = `
BRIEF DETAILS:
- Business Objective: ${brief.businessObjective}
- Brand Category: ${brief.brandCategory}
- Target Audience: ${brief.targetAudience.country}${brief.targetAudience.region ? `, ${brief.targetAudience.region}` : ''}
- Demographics: ${brief.targetAudience.demographics || 'Not specified'}
- Age Range: ${brief.targetAudience.ageRange || 'Not specified'}
- Interests: ${brief.targetAudience.interests?.join(', ') || 'Not specified'}
- Channels: ${brief.channels.join(', ')}
- Formats: ${brief.formats.join(', ')}
- Tone of Voice: ${brief.toneOfVoice}
- Timeline: ${brief.timeline}
- Budget Band: ${brief.budgetBand}

Generate 2-3 creative concepts that are culturally appropriate and effective for this market.
Provide a realistic content plan matching the specified channels and formats.
Suggest compelling CTAs that resonate with the local audience.
Include relevant keywords for the market and category.
Estimate realistic reach and suggest measurable KPIs.`;

    try {
      const groq = getGroqClient();
      const completion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        model: 'llama-3.1-8b-instant',
        temperature: 0.7,
        max_tokens: 2048,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from AI service');
      }

      // Clean the response to extract JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid JSON response from AI service');
      }

      const campaignData = JSON.parse(jsonMatch[0]);
      
      // Validate and structure the response
      const campaign: CampaignDraft = {
        briefId: brief.id,
        concepts: campaignData.concepts || [],
        contentPlan: campaignData.contentPlan || [],
        ctas: campaignData.ctas || [],
        keywords: campaignData.keywords || [],
        estimatedReach: campaignData.estimatedReach,
        kpis: campaignData.kpis || [],
        createdAt: new Date()
      };

      return campaign;
    } catch (error) {
      console.error('AI Service Error:', error);
      
      // Fallback response if AI fails
      return this.getFallbackCampaign(brief);
    }
  }

  private getFallbackCampaign(brief: Brief): CampaignDraft {
    const culturalContext = this.getCulturalContext(brief.targetAudience.country);
    const isConservativeMarket = ['Saudi Arabia', 'Kuwait'].includes(brief.targetAudience.country);

    return {
      briefId: brief.id,
      concepts: [
        {
          title: `${brief.brandCategory} Excellence Campaign`,
          description: `A culturally-sensitive campaign highlighting quality and trust, tailored for ${brief.targetAudience.country} market preferences.`,
          rationale: `Focuses on trust and quality, key values in Middle East markets.`
        }
      ],
      contentPlan: [
        {
          channel: brief.channels[0] || 'social',
          format: brief.formats[0] || 'photo',
          count: 10,
          frequency: 'weekly'
        }
      ],
      ctas: [
        culturalContext?.communicationStyle.includes('formal') ? 
          'Discover Excellence' : 'Explore Now',
        'Learn More'
      ],
      keywords: [brief.brandCategory, brief.targetAudience.country, 'quality'],
      estimatedReach: '10K-50K',
      kpis: ['Brand Awareness', 'Engagement Rate', 'Click-through Rate'],
      createdAt: new Date()
    };
  }

  async validateContent(content: string, country: string): Promise<{ isValid: boolean; issues: string[] }> {
    const culturalContext = this.getCulturalContext(country);
    const issues: string[] = [];

    // Basic validation rules
    const inappropriateTerms = ['alcohol', 'pork', 'gambling', 'dating'];
    const foundTerms = inappropriateTerms.filter(term => 
      content.toLowerCase().includes(term)
    );

    if (foundTerms.length > 0) {
      issues.push(`Contains potentially inappropriate terms: ${foundTerms.join(', ')}`);
    }

    // Cultural sensitivity checks
    if (culturalContext) {
      if (['Saudi Arabia', 'Kuwait'].includes(country)) {
        if (content.includes('music') || content.includes('entertainment')) {
          issues.push('Consider cultural sensitivities around entertainment content');
        }
      }
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }
}