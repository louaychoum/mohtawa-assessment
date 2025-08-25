import React from 'react';
import { CampaignDraft } from '../types';

interface CampaignResultsProps {
  campaign: CampaignDraft;
  onFindCreatives: () => void;
  onStartOver: () => void;
}

const CampaignResults: React.FC<CampaignResultsProps> = ({
  campaign,
  onFindCreatives,
  onStartOver
}) => {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Campaign Draft</h1>
        <p className="text-gray-600">
          AI-generated marketing campaign based on your brief
        </p>
      </div>

      {/* Campaign Concepts */}
      <div className="card p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Campaign Concepts</h2>
        <div className="space-y-6">
          {campaign.concepts.map((concept, index) => (
            <div key={index} className="border-l-4 border-primary-500 pl-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {concept.title}
              </h3>
              <p className="text-gray-700 mb-3 leading-relaxed">
                {concept.description}
              </p>
              {concept.rationale && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Why this works:</h4>
                  <p className="text-gray-600 text-sm">{concept.rationale}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content Plan */}
      <div className="card p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Content Plan</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Channel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Format
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Count
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Frequency
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaign.contentPlan.map((item, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-medium ${
                          getChannelColor(item.channel)
                        }`}>
                          {item.channel.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 capitalize">
                          {item.channel}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-primary-100 text-primary-800 capitalize">
                      {item.format}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {item.count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                    {item.frequency || 'As needed'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid Layout for smaller sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Call-to-Actions */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Suggested Call-to-Actions
          </h2>
          <div className="space-y-3">
            {campaign.ctas.map((cta, index) => (
              <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-primary-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">{index + 1}</span>
                  </div>
                </div>
                <span className="ml-3 text-gray-900 font-medium">{cta}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Keywords */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Keywords & Tags</h2>
          <div className="flex flex-wrap gap-2">
            {campaign.keywords.map((keyword, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
              >
                #{keyword}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* KPIs and Estimated Reach */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* KPIs */}
        {campaign.kpis && campaign.kpis.length > 0 && (
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Key Performance Indicators
            </h2>
            <ul className="space-y-2">
              {campaign.kpis.map((kpi, index) => (
                <li key={index} className="flex items-center">
                  <div className="flex-shrink-0 h-2 w-2 bg-primary-500 rounded-full"></div>
                  <span className="ml-3 text-gray-700">{kpi}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Estimated Reach */}
        {campaign.estimatedReach && (
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Estimated Reach
            </h2>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                {campaign.estimatedReach}
              </div>
              <p className="text-gray-600">Potential audience reach</p>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
        <button
          onClick={onFindCreatives}
          className="btn btn-primary px-8 py-3 text-lg"
        >
          Find Matching Creatives
        </button>
        <button
          onClick={onStartOver}
          className="btn btn-secondary px-8 py-3 text-lg"
        >
          Create New Brief
        </button>
      </div>

      {/* Campaign Meta Information */}
      {campaign.createdAt && (
        <div className="text-center text-sm text-gray-500 pt-4 border-t border-gray-200">
          Campaign generated on {new Date(campaign.createdAt).toLocaleDateString()} at{' '}
          {new Date(campaign.createdAt).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};

// Helper function to get channel colors
function getChannelColor(channel: string): string {
  const colors: Record<string, string> = {
    social: 'bg-blue-500',
    web: 'bg-green-500',
    email: 'bg-purple-500',
    outdoor: 'bg-orange-500',
    tv: 'bg-red-500',
    radio: 'bg-yellow-500',
    print: 'bg-gray-500'
  };
  return colors[channel] || 'bg-primary-500';
}

export default CampaignResults;