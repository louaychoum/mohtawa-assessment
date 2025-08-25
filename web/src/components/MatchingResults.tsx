import React, { useState } from 'react';
import { MatchResult } from '../types';

interface MatchingResultsProps {
  matches: MatchResult[];
  onStartOver: () => void;
}

const MatchingResults: React.FC<MatchingResultsProps> = ({ matches, onStartOver }) => {
  const [selectedCreative, setSelectedCreative] = useState<MatchResult | null>(null);

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreGrade = (score: number): string => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  const getBudgetBandColor = (band: string): string => {
    const colors: Record<string, string> = {
      'low': 'bg-green-100 text-green-800',
      'medium': 'bg-blue-100 text-blue-800',
      'high': 'bg-purple-100 text-purple-800',
      'premium': 'bg-gold-100 text-gold-800'
    };
    return colors[band] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Matching Creatives</h1>
        <p className="text-gray-600">
          Found {matches.length} creatives ranked by compatibility with your brief
        </p>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {matches.map((match, index) => (
          <div
            key={match.creative.id}
            className="card p-6 hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedCreative(match)}
          >
            {/* Rank and Score */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center">
                <div className="flex items-center justify-center w-8 h-8 bg-primary-600 text-white rounded-full text-sm font-bold">
                  #{match.rank}
                </div>
              </div>
              <div className="text-right">
                <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${getScoreColor(match.score)}`}>
                  {match.score.toFixed(1)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {getScoreGrade(match.score)}
                </div>
              </div>
            </div>

            {/* Creative Info */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {match.creative.name}
              </h3>
              <p className="text-sm text-gray-600">
                {match.creative.city}, {match.creative.country}
              </p>
              <div className="flex items-center mt-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(match.creative.rating)
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {match.creative.rating} ({match.creative.completedProjectsCount} projects)
                  </span>
                </div>
              </div>
            </div>

            {/* Skills & Mediums */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-1 mb-2">
                {match.creative.mediums.map((medium) => (
                  <span
                    key={medium}
                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary-800 capitalize"
                  >
                    {medium}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {match.creative.skills.slice(0, 3).map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    {skill}
                  </span>
                ))}
                {match.creative.skills.length > 3 && (
                  <span className="text-xs text-gray-500">
                    +{match.creative.skills.length - 3} more
                  </span>
                )}
              </div>
            </div>

            {/* Budget & Availability */}
            <div className="flex justify-between items-center mb-4">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getBudgetBandColor(match.creative.dayRateBand)}`}>
                {match.creative.dayRateBand} budget
              </span>
              <span className={`text-xs font-medium ${
                match.creative.availability ? 'text-green-600' : 'text-red-600'
              }`}>
                {match.creative.availability ? '✓ Available' : '✗ Busy'}
              </span>
            </div>

            {/* Top Match Reasons */}
            <div className="text-xs text-gray-600">
              <strong>Why this matches:</strong>
              <ul className="mt-1 space-y-0.5">
                {match.matchReasons.slice(0, 2).map((reason, idx) => (
                  <li key={idx}>• {reason}</li>
                ))}
              </ul>
            </div>

            {/* Score Breakdown Preview */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-gray-500">Skills</div>
                  <div className="font-medium">{match.scoreBreakdown.skillMatch.toFixed(0)}</div>
                </div>
                <div>
                  <div className="text-gray-500">Experience</div>
                  <div className="font-medium">{match.scoreBreakdown.experience.toFixed(0)}</div>
                </div>
                <div>
                  <div className="text-gray-500">Budget</div>
                  <div className="font-medium">{match.scoreBreakdown.budgetFit.toFixed(0)}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Modal */}
      {selectedCreative && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedCreative.creative.name}
                  </h2>
                  <p className="text-gray-600">
                    {selectedCreative.creative.city}, {selectedCreative.creative.country}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCreative(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Score Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold">Overall Match</h3>
                    <span className={`px-3 py-1 rounded-full text-lg font-bold ${getScoreColor(selectedCreative.score)}`}>
                      {selectedCreative.score.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-gray-600">Rank #{selectedCreative.rank} of {matches.length}</p>
                </div>

                <div className="card p-4">
                  <h3 className="text-lg font-semibold mb-2">Quick Stats</h3>
                  <div className="space-y-1 text-sm">
                    <div>⭐ {selectedCreative.creative.rating}/5.0 rating</div>
                    <div>📁 {selectedCreative.creative.completedProjectsCount} completed projects</div>
                    {selectedCreative.creative.yearsOfExperience && (
                      <div>⏰ {selectedCreative.creative.yearsOfExperience} years experience</div>
                    )}
                    <div className={selectedCreative.creative.availability ? 'text-green-600' : 'text-red-600'}>
                      {selectedCreative.creative.availability ? '✓ Currently available' : '⏸ Currently busy'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Score Breakdown */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Score Breakdown</h3>
                <div className="space-y-3">
                  {Object.entries(selectedCreative.scoreBreakdown).map(([key, score]) => (
                    <div key={key} className="flex items-center">
                      <div className="w-32 text-sm font-medium text-gray-700 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}:
                      </div>
                      <div className="flex-1 mx-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full"
                            style={{ width: `${score}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="w-12 text-sm font-medium text-gray-900">
                        {score.toFixed(0)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Match Reasons */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Why This Creative Matches</h3>
                <ul className="space-y-2">
                  {selectedCreative.matchReasons.map((reason, index) => (
                    <li key={index} className="flex items-start">
                      <span className="flex-shrink-0 w-2 h-2 bg-primary-500 rounded-full mt-2 mr-3"></span>
                      <span className="text-gray-700">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Skills & Expertise */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Skills & Expertise</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCreative.creative.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-gray-100 text-gray-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Languages</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCreative.creative.languages.map((language) => (
                      <span
                        key={language}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                      >
                        {language}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Past Clients */}
              {selectedCreative.creative.pastClients.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-semibold mb-3">Past Clients</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCreative.creative.pastClients.map((client) => (
                      <span
                        key={client}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800"
                      >
                        {client}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact Info */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">Contact Information</h4>
                    {selectedCreative.creative.email && (
                      <p className="text-gray-600">{selectedCreative.creative.email}</p>
                    )}
                    {selectedCreative.creative.portfolioUrl && (
                      <a
                        href={selectedCreative.creative.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 text-sm"
                      >
                        View Portfolio →
                      </a>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getBudgetBandColor(selectedCreative.creative.dayRateBand)}`}>
                    {selectedCreative.creative.dayRateBand} Budget
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center mt-8">
        <button
          onClick={onStartOver}
          className="btn btn-secondary px-8 py-3 text-lg"
        >
          Create New Brief
        </button>
      </div>
    </div>
  );
};

export default MatchingResults;