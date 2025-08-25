import React, { useState } from 'react';
import BriefBuilder from './components/BriefBuilder';
import CampaignResults from './components/CampaignResults';
import MatchingResults from './components/MatchingResults';
import { Brief, CampaignDraft, MatchResult } from './types';

type AppState = 'brief' | 'campaign' | 'matching';

function App() {
  const [currentState, setCurrentState] = useState<AppState>('brief');
  const [brief, setBrief] = useState<Brief | null>(null);
  const [campaign, setCampaign] = useState<CampaignDraft | null>(null);
  const [matches, setMatches] = useState<MatchResult[] | null>(null);

  const handleBriefComplete = (briefData: Brief, campaignData: CampaignDraft) => {
    setBrief(briefData);
    setCampaign(campaignData);
    setCurrentState('campaign');
  };

  const handleFindCreatives = async () => {
    if (!brief) return;
    
    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief }),
      });
      
      const result = await response.json();
      if (result.success) {
        setMatches(result.data.matches);
        setCurrentState('matching');
      }
    } catch (error) {
      console.error('Error finding creatives:', error);
    }
  };

  const resetApp = () => {
    setBrief(null);
    setCampaign(null);
    setMatches(null);
    setCurrentState('brief');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Mohtawa</h1>
              <span className="ml-2 text-sm text-gray-500">Marketing Brief Builder</span>
            </div>
            <nav className="flex space-x-8">
              <button 
                onClick={() => setCurrentState('brief')}
                className={`text-sm font-medium ${
                  currentState === 'brief' 
                    ? 'text-primary-600 border-b-2 border-primary-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Brief Builder
              </button>
              {campaign && (
                <button 
                  onClick={() => setCurrentState('campaign')}
                  className={`text-sm font-medium ${
                    currentState === 'campaign' 
                      ? 'text-primary-600 border-b-2 border-primary-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Campaign
                </button>
              )}
              {matches && (
                <button 
                  onClick={() => setCurrentState('matching')}
                  className={`text-sm font-medium ${
                    currentState === 'matching' 
                      ? 'text-primary-600 border-b-2 border-primary-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Creatives
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentState === 'brief' && (
          <BriefBuilder onComplete={handleBriefComplete} />
        )}
        
        {currentState === 'campaign' && campaign && (
          <CampaignResults 
            campaign={campaign}
            onFindCreatives={handleFindCreatives}
            onStartOver={resetApp}
          />
        )}
        
        {currentState === 'matching' && matches && (
          <MatchingResults 
            matches={matches}
            onStartOver={resetApp}
          />
        )}
      </main>
    </div>
  );
}

export default App;