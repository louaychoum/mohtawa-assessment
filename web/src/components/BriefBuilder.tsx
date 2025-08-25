import React, { useState } from 'react';
import { Brief, CampaignDraft } from '../types';

interface BriefBuilderProps {
  onComplete: (brief: Brief, campaign: CampaignDraft) => void;
}

type Step = 1 | 2 | 3;

const BriefBuilder: React.FC<BriefBuilderProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form data state
  const [formData, setFormData] = useState<Partial<Brief>>({
    businessObjective: '',
    brandCategory: 'other',
    targetAudience: {
      country: '',
      region: '',
      demographics: '',
      ageRange: '',
      interests: []
    },
    channels: [],
    formats: [],
    toneOfVoice: '',
    timeline: '',
    budgetBand: 'medium',
    brandAssets: {
      colors: [],
      references: [],
      guidelines: ''
    }
  });

  // Available options
  const categories = [
    { value: 'fashion', label: 'Fashion & Beauty' },
    { value: 'food', label: 'Food & Beverage' },
    { value: 'tech', label: 'Technology' },
    { value: 'corporate', label: 'Corporate' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'education', label: 'Education' },
    { value: 'other', label: 'Other' }
  ];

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

  const channels = [
    { value: 'social', label: 'Social Media' },
    { value: 'web', label: 'Website/Digital' },
    { value: 'email', label: 'Email Marketing' },
    { value: 'outdoor', label: 'Outdoor/Billboard' },
    { value: 'tv', label: 'Television' },
    { value: 'radio', label: 'Radio' },
    { value: 'print', label: 'Print Media' }
  ];

  const formats = [
    { value: 'photo', label: 'Photography' },
    { value: 'video', label: 'Video Content' },
    { value: 'design', label: 'Graphic Design' }
  ];

  const budgetBands = [
    { value: 'low', label: 'Budget (Up to $5,000)' },
    { value: 'medium', label: 'Standard ($5,000 - $20,000)' },
    { value: 'high', label: 'Premium ($20,000 - $50,000)' },
    { value: 'premium', label: 'Luxury ($50,000+)' }
  ];

  const updateFormData = (field: keyof Brief, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateTargetAudience = (field: keyof Brief['targetAudience'], value: any) => {
    setFormData(prev => ({
      ...prev,
      targetAudience: {
        ...prev.targetAudience!,
        [field]: value
      }
    }));
  };

  const updateBrandAssets = (field: keyof NonNullable<Brief['brandAssets']>, value: any) => {
    setFormData(prev => ({
      ...prev,
      brandAssets: {
        ...prev.brandAssets!,
        [field]: value
      }
    }));
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as Step);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const brief: Brief = {
        ...formData,
        id: crypto.randomUUID(),
        createdAt: new Date()
      } as Brief;

      const response = await fetch('/api/briefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brief)
      });

      const result = await response.json();
      
      if (result.success) {
        onComplete(brief, result.data);
      } else {
        setError(result.error || 'Failed to generate campaign');
      }
    } catch (err) {
      setError('Network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isStepValid = (step: Step): boolean => {
    switch (step) {
      case 1:
        return !!(
          formData.businessObjective &&
          formData.brandCategory &&
          formData.targetAudience?.country
        );
      case 2:
        return !!(
          formData.channels?.length &&
          formData.formats?.length &&
          formData.toneOfVoice &&
          formData.timeline
        );
      case 3:
        return !!formData.budgetBand;
      default:
        return false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center">
          {[1, 2, 3].map((step) => (
            <React.Fragment key={step}>
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  step <= currentStep
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'border-gray-300 text-gray-400'
                }`}
              >
                {step}
              </div>
              {step < 3 && (
                <div
                  className={`flex-1 h-1 mx-4 ${
                    step < currentStep ? 'bg-primary-600' : 'bg-gray-300'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-sm text-gray-600">
          <span>Business Details</span>
          <span>Creative Requirements</span>
          <span>Budget & Assets</span>
        </div>
      </div>

      <div className="card p-8">
        {/* Step 1: Business Details */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Business Details</h2>
            
            {/* Business Objective */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Objective *
              </label>
              <textarea
                className="input h-32 resize-none"
                placeholder="Describe your campaign goals, what you want to achieve, and key success metrics..."
                value={formData.businessObjective || ''}
                onChange={(e) => updateFormData('businessObjective', e.target.value)}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Be specific about your goals, target outcomes, and success criteria
              </p>
            </div>

            {/* Brand Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand Category *
              </label>
              <select
                className="input"
                value={formData.brandCategory || ''}
                onChange={(e) => updateFormData('brandCategory', e.target.value)}
                required
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* Target Country */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Country *
              </label>
              <select
                className="input"
                value={formData.targetAudience?.country || ''}
                onChange={(e) => updateTargetAudience('country', e.target.value)}
                required
              >
                <option value="">Select a country</option>
                {countries.map(country => (
                  <option key={country.value} value={country.value}>{country.label}</option>
                ))}
              </select>
            </div>

            {/* Target Region */}
            {formData.targetAudience?.country && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Region
                </label>
                <select
                  className="input"
                  value={formData.targetAudience?.region || ''}
                  onChange={(e) => updateTargetAudience('region', e.target.value)}
                >
                  <option value="">All regions</option>
                  {countries
                    .find(c => c.value === formData.targetAudience?.country)
                    ?.regions.map(region => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                </select>
              </div>
            )}

            {/* Demographics */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Demographics
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g., Young professionals, working mothers, university students..."
                value={formData.targetAudience?.demographics || ''}
                onChange={(e) => updateTargetAudience('demographics', e.target.value)}
              />
            </div>

            {/* Age Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age Range
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g., 25-35, 18-24, 35-45"
                value={formData.targetAudience?.ageRange || ''}
                onChange={(e) => updateTargetAudience('ageRange', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 2: Creative Requirements */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Creative Requirements</h2>
            
            {/* Channels */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Marketing Channels * (Select all that apply)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {channels.map(channel => (
                  <label key={channel.value} className="flex items-center">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      checked={formData.channels?.includes(channel.value as any) || false}
                      onChange={(e) => {
                        const currentChannels = formData.channels || [];
                        if (e.target.checked) {
                          updateFormData('channels', [...currentChannels, channel.value]);
                        } else {
                          updateFormData('channels', currentChannels.filter(c => c !== channel.value));
                        }
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">{channel.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Formats */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Content Formats * (Select all that apply)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {formats.map(format => (
                  <label key={format.value} className="flex items-center">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      checked={formData.formats?.includes(format.value as any) || false}
                      onChange={(e) => {
                        const currentFormats = formData.formats || [];
                        if (e.target.checked) {
                          updateFormData('formats', [...currentFormats, format.value]);
                        } else {
                          updateFormData('formats', currentFormats.filter(f => f !== format.value));
                        }
                      }}
                    />
                    <span className="ml-2 text-sm text-gray-700">{format.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Tone of Voice */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tone of Voice *
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g., Professional and trustworthy, Fun and energetic, Luxurious and sophisticated..."
                value={formData.toneOfVoice || ''}
                onChange={(e) => updateFormData('toneOfVoice', e.target.value)}
                required
              />
            </div>

            {/* Timeline */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timeline *
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g., 2 weeks, 1 month, 3 months, Q2 2024..."
                value={formData.timeline || ''}
                onChange={(e) => updateFormData('timeline', e.target.value)}
                required
              />
            </div>

            {/* Interests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Audience Interests
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter interests separated by commas (e.g., fashion, technology, fitness)"
                value={formData.targetAudience?.interests?.join(', ') || ''}
                onChange={(e) => {
                  const interests = e.target.value.split(',').map(i => i.trim()).filter(Boolean);
                  updateTargetAudience('interests', interests);
                }}
              />
            </div>
          </div>
        )}

        {/* Step 3: Budget & Brand Assets */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Budget & Brand Assets</h2>
            
            {/* Budget Band */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Budget Range *
              </label>
              <div className="space-y-3">
                {budgetBands.map(budget => (
                  <label key={budget.value} className="flex items-center">
                    <input
                      type="radio"
                      className="text-primary-600 focus:ring-primary-500"
                      name="budgetBand"
                      value={budget.value}
                      checked={formData.budgetBand === budget.value}
                      onChange={(e) => updateFormData('budgetBand', e.target.value)}
                    />
                    <span className="ml-3 text-sm text-gray-700">{budget.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brand Colors */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand Colors
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter colors separated by commas (e.g., #FF0000, #0000FF, Navy Blue)"
                value={formData.brandAssets?.colors?.join(', ') || ''}
                onChange={(e) => {
                  const colors = e.target.value.split(',').map(c => c.trim()).filter(Boolean);
                  updateBrandAssets('colors', colors);
                }}
              />
            </div>

            {/* Brand References */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand References/Inspiration
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter brand names separated by commas (e.g., Apple, Nike, Chanel)"
                value={formData.brandAssets?.references?.join(', ') || ''}
                onChange={(e) => {
                  const references = e.target.value.split(',').map(r => r.trim()).filter(Boolean);
                  updateBrandAssets('references', references);
                }}
              />
            </div>

            {/* Brand Guidelines */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand Guidelines & Additional Notes
              </label>
              <textarea
                className="input h-32 resize-none"
                placeholder="Any specific brand guidelines, do's and don'ts, style preferences, or additional context..."
                value={formData.brandAssets?.guidelines || ''}
                onChange={(e) => updateBrandAssets('guidelines', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {currentStep < 3 ? (
            <button
              onClick={handleNext}
              disabled={!isStepValid(currentStep)}
              className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!isStepValid(currentStep) || loading}
              className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Generating Campaign...' : 'Generate Campaign'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BriefBuilder;