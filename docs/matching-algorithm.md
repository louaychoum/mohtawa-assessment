# Creative Matching Algorithm

## Overview

The Mohtawa creative matching system uses a transparent, weighted scoring algorithm to rank creative professionals based on their compatibility with marketing briefs. This document details the scoring methodology, evaluation framework, and production roadmap.

## Algorithm Architecture

### Core Scoring Components

The matching algorithm evaluates creatives across 6 key dimensions with the following default weights:

| Component | Weight | Description |
|-----------|---------|-------------|
| Skill Match | 25% | Format and skill alignment with brief requirements |
| Theme Relevance | 20% | Portfolio themes vs. brief category/interests |
| Budget Fit | 20% | Creative rate band vs. campaign budget |
| Availability | 15% | Current availability status |
| Experience | 15% | Rating, project count, years of experience |
| Location Bonus | 5% | Regional/country preference |

### Scoring Formula

```typescript
finalScore = (
  skillMatch * 0.25 +
  themeRelevance * 0.20 +
  budgetFit * 0.20 +
  availability * 0.15 +
  experience * 0.15 +
  locationBonus * 0.05
) * 100
```

## Detailed Component Analysis

### 1. Skill Match (25%)

**Calculation Method**:
```typescript
calculateSkillMatch(brief: Brief, creative: Creative): number {
  // Format alignment (70% weight)
  const requiredFormats = brief.formats;
  const creativeMedias = creative.mediums;
  const formatMatches = requiredFormats.filter(format => 
    creativeMedias.includes(format)
  ).length;
  const formatScore = formatMatches / requiredFormats.length;
  
  // Skill relevance (30% weight)  
  const categorySkills = this.getCategorySkills(brief.brandCategory);
  const skillMatches = categorySkills.filter(skill =>
    creative.skills.some(creativeSkill => 
      creativeSkill.toLowerCase().includes(skill.toLowerCase())
    )
  ).length;
  const skillScore = categorySkills.length > 0 ? skillMatches / categorySkills.length : 0.5;
  
  return Math.min(100, (formatScore * 0.7 + skillScore * 0.3) * 100);
}
```

**Category-Specific Skills**:
- Fashion: fashion photography, lifestyle, portrait, product photography
- Food: food photography, product styling, commercial, lifestyle
- Tech: product photography, corporate, minimalist design, UI/UX
- Corporate: corporate photography, business, professional

### 2. Theme Relevance (20%)

**Logic**: Matches brief themes (category, tone, audience interests) against creative portfolio tags and themes.

```typescript
calculateThemeRelevance(brief: Brief, creative: Creative): number {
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

  return Math.min(100, (matches / Math.max(briefThemes.length, 1)) * 100);
}
```

### 3. Budget Fit (20%)

**Budget Alignment Matrix**:
```typescript
const BUDGET_MAPPING = {
  'low': 1,     // Up to $5,000
  'medium': 2,  // $5,000 - $20,000  
  'high': 3,    // $20,000 - $50,000
  'premium': 4  // $50,000+
};

// Scoring based on difference
switch (Math.abs(briefBudgetLevel - creativeBudgetLevel)) {
  case 0: return 100; // Perfect match
  case 1: return 75;  // One level off
  case 2: return 50;  // Two levels off
  case 3: return 25;  // Three levels off
  default: return 0;  // Complete mismatch
}
```

### 4. Availability (15%)

**Simple Binary Check**:
- Available: 100 points
- Busy: 20 points (not zero to allow for future availability)

### 5. Experience (15%)

**Multi-Factor Experience Score**:
```typescript
calculateExperience(creative: Creative): number {
  const rating = creative.rating || 0;
  const projectCount = creative.completedProjectsCount || 0;
  const years = creative.yearsOfExperience || 0;

  // Component scores with diminishing returns
  const ratingScore = (rating / 5) * 40;           // Max 40 points
  const projectScore = Math.min(30, projectCount * 2); // Max 30 points
  const experienceScore = Math.min(30, years * 3);     // Max 30 points

  return Math.min(100, ratingScore + projectScore + experienceScore);
}
```

### 6. Location Bonus (5%)

**Geographic Preference**:
- Same country: 100 points
- Same region (Middle East): 60 points  
- Different region: 20 points

```typescript
const middleEastCountries = [
  'uae', 'saudi arabia', 'egypt', 'kuwait', 
  'qatar', 'bahrain', 'oman', 'jordan', 'lebanon'
];
```

## Match Explanation Generation

### Reason Generation Logic

The system generates human-readable explanations for match scores:

```typescript
generateMatchReasons(brief: Brief, creative: Creative, breakdown: ScoreBreakdown): string[] {
  const reasons: string[] = [];
  
  // High skill match
  if (breakdown.skillMatch >= 80) {
    reasons.push('Excellent skill alignment with project requirements');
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
  
  // Additional quality indicators...
  return reasons.slice(0, 5); // Top 5 reasons
}
```

## Evaluation Framework

### Planned Evaluation Metrics

#### 1. Precision@k
- **P@5**: Percentage of top-5 results that are relevant
- **P@10**: Percentage of top-10 results that are relevant
- **Target**: >80% precision for top-5 matches

#### 2. NDCG@k (Normalized Discounted Cumulative Gain)
- Accounts for ranking position importance
- **NDCG@10**: Quality measure for top-10 ranking
- **Target**: >0.85 NDCG score

#### 3. Business Metrics
- **Click-through Rate**: Creative profile views from search results  
- **Conversion Rate**: Actual hiring from matched recommendations
- **User Satisfaction**: Rating of match quality (1-5 scale)

### Evaluation Implementation

```typescript
// Precision@k calculation
calculatePrecisionAtK(results: MatchResult[], relevantIds: string[], k: number): number {
  const topK = results.slice(0, k);
  const relevantInTopK = topK.filter(result => 
    relevantIds.includes(result.creative.id)
  ).length;
  return relevantInTopK / k;
}

// NDCG@k calculation  
calculateNDCGAtK(results: MatchResult[], relevance: Record<string, number>, k: number): number {
  const topK = results.slice(0, k);
  
  // DCG calculation
  const dcg = topK.reduce((sum, result, index) => {
    const relevanceScore = relevance[result.creative.id] || 0;
    return sum + relevanceScore / Math.log2(index + 2);
  }, 0);
  
  // IDCG calculation (ideal ranking)
  const idealOrder = Object.entries(relevance)
    .sort(([,a], [,b]) => b - a)
    .slice(0, k);
  
  const idcg = idealOrder.reduce((sum, [, relevanceScore], index) => {
    return sum + relevanceScore / Math.log2(index + 2);
  }, 0);
  
  return dcg / idcg;
}
```

## Cold-Start Strategy

### New Creative Onboarding

**Problem**: New creatives have no historical performance data.

**Solution**: Multi-tiered approach
1. **Portfolio Analysis**: Extract skills and themes from portfolio tags
2. **Skill-Based Matching**: Rely heavily on declared skills and mediums
3. **Geographic Boost**: Bonus for local market presence
4. **Gradual Learning**: Collect performance feedback to build history

```typescript
calculateNewCreativeScore(brief: Brief, creative: Creative): number {
  // Increase skill and theme weights for new creatives
  const newCreativeWeights = {
    skillMatch: 0.35,      // +10% from default
    themeRelevance: 0.25,  // +5% from default  
    budgetFit: 0.20,       // Same
    availability: 0.15,    // Same
    experience: 0.0,       // Reduced to 0
    locationBonus: 0.05    // Same
  };
  
  return this.calculateScore(brief, creative, newCreativeWeights);
}
```

### New Client/Brief Types

**Challenge**: Limited data for new brand categories or markets.

**Approach**:
1. **Semantic Similarity**: Use embedding models for theme matching
2. **Category Expansion**: Gradual expansion of skill categories
3. **Expert Curation**: Manual review for new categories
4. **Feedback Loop**: Learn from user selections and ratings

## Human-in-the-Loop Override

### Admin Curation Interface

**Features**:
1. **Manual Ranking**: Drag-and-drop reordering of results
2. **Creative Boosting**: Temporary score adjustments for quality creatives
3. **Blacklisting**: Remove inappropriate matches
4. **Feedback Integration**: Incorporate user feedback into algorithm

### Override Implementation

```typescript
interface AdminOverride {
  creativeId: string;
  briefId: string;
  action: 'boost' | 'demote' | 'hide' | 'pin';
  scoreAdjustment?: number;
  reason: string;
  expiresAt?: Date;
}

applyAdminOverrides(results: MatchResult[], overrides: AdminOverride[]): MatchResult[] {
  return results.map(result => {
    const override = overrides.find(o => 
      o.creativeId === result.creative.id && 
      (!o.expiresAt || o.expiresAt > new Date())
    );
    
    if (override) {
      switch (override.action) {
        case 'boost':
          result.score = Math.min(100, result.score + (override.scoreAdjustment || 10));
          break;
        case 'pin':
          result.rank = 1;
          result.score = 100;
          break;
        // Additional override logic...
      }
    }
    
    return result;
  }).filter(result => 
    !overrides.some(o => o.action === 'hide' && o.creativeId === result.creative.id)
  );
}
```

## Performance Optimization

### Caching Strategy
- **Creative Profiles**: Cache for 1 hour (availability changes)
- **Skill Categories**: Cache for 24 hours  
- **Match Results**: Cache for 15 minutes per brief hash
- **Algorithm Weights**: Cache until manual refresh

### Scaling Considerations
- **Database Indexing**: Index on skills, location, availability, rating
- **Search Optimization**: Elasticsearch for complex text matching
- **Batch Processing**: Pre-compute popular brief combinations
- **A/B Testing**: Compare algorithm versions with traffic splitting

## Production Roadmap

### Phase 1: MVP (Current)
- ✅ Basic weighted scoring algorithm
- ✅ Transparent score breakdowns
- ✅ Match reason generation
- ✅ Manual override capabilities

### Phase 2: Enhanced Matching (Month 2)
- 🔄 Machine learning model integration
- 🔄 Embedding-based semantic similarity
- 🔄 Dynamic weight optimization
- 🔄 Advanced filtering options

### Phase 3: Intelligence Layer (Month 3-6)
- 📋 Collaborative filtering (users who hired X also hired Y)
- 📋 Performance prediction (project success likelihood)
- 📋 Personalized ranking per client preferences
- 📋 Real-time availability tracking

### Phase 4: Advanced Features (Month 6+)
- 📋 Multi-objective optimization (quality + cost + speed)
- 📋 Portfolio similarity detection
- 📋 Automated quality scoring from work samples
- 📋 Cross-platform social proof integration

## Algorithm Monitoring

### Key Performance Indicators
- **Match Quality**: User rating of top-3 results
- **Diversity**: Variety in recommended creatives  
- **Latency**: Time to generate rankings (<500ms target)
- **Coverage**: Percentage of creatives that get matched

### Alerting Thresholds
- Match quality drops below 3.5/5 average
- >20% of searches return <5 results
- Algorithm latency exceeds 1 second
- Significant bias detected in geographic distribution

## Conclusion

The Mohtawa matching algorithm balances transparency, accuracy, and business needs through a carefully weighted scoring system. The evaluation framework ensures continuous improvement, while the cold-start strategy and human override capabilities provide flexibility for edge cases.

The roadmap prioritizes incremental improvements while maintaining the core principle of explainable, trustworthy creative recommendations for Middle East marketing campaigns.