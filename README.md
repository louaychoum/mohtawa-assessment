# Mohtawa Marketing Brief Builder

A complete marketing brief builder and creative matching system designed for Middle East markets. This vertical slice demonstrates AI-powered campaign generation with transparent creative ranking.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 9+

### Setup & Run
```bash
# Clone and install dependencies
git clone [your-repo-url]
cd mohtawa-assessment
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your GROQ_API_KEY

# Generate creative dataset
npm run generate-data -w api

# Start development servers
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 📋 API Endpoints

### Brief Management
- `POST /api/briefs` - Generate campaign from brief
- `GET /api/briefs/example` - Get sample brief
- `GET /api/briefs/categories` - Available brand categories
- `GET /api/briefs/countries` - Middle East countries/regions

### Creative Matching
- `POST /api/match` - Find matching creatives for brief
- `GET /api/match/test` - Test matching algorithm
- `GET /api/match/stats` - Dataset statistics

### System
- `GET /health` - Health check

## 🏗️ Architecture

```mermaid
graph TB
    A[React Frontend<br/>Port 5173] --> B[Express API<br/>Port 3001]
    B --> C[AI Service<br/>Groq API]
    B --> D[Matching Service<br/>Local Algorithm]
    B --> E[Creative Dataset<br/>JSON File]
    
    subgraph "Frontend Layer"
        F[BriefBuilder<br/>3-Step Form] --> G[CampaignResults<br/>AI Output] --> H[MatchingResults<br/>Ranked Creatives]
    end
    
    subgraph "API Layer"
        I[Brief Routes<br/>/api/briefs] --> C
        J[Match Routes<br/>/api/match] --> D
        K[Middleware<br/>CORS, Rate Limit, Validation]
    end
    
    subgraph "Services Layer"
        L[Cultural Context<br/>Middle East Regions]
        M[Scoring Algorithm<br/>6 Weighted Components]
        N[Content Validation<br/>Safety & Appropriateness]
    end
    
    A --> F
    B --> I
    B --> J
    B --> K
    C --> L
    C --> N
    D --> M
```

## 🎯 Core Features

### Part A: Brief Builder
- **3-step progressive form**: Business Details → Creative Requirements → Budget & Assets
- **Cultural sensitivity**: Specialized for Middle East markets (UAE, Saudi Arabia, Egypt, etc.)
- **AI campaign generation**: Produces concepts, content plans, CTAs, and keywords
- **Real-time validation**: Zod schemas with comprehensive error handling

### Part B: Creative Matching
- **Transparent scoring**: Weighted algorithm with score breakdowns
- **60-creative dataset**: Realistic Middle East creative professionals
- **Detailed rankings**: Match reasons and score component analysis
- **Filtering options**: By rating, budget, skills, availability

## 📊 Matching Algorithm

### Scoring Components
- **Skill Match (25%)**: Format and skill alignment with brief requirements
- **Theme Relevance (20%)**: Portfolio themes vs. brief category/interests  
- **Budget Fit (20%)**: Creative rate band vs. campaign budget
- **Availability (15%)**: Current availability status
- **Experience (15%)**: Rating, project count, years of experience
- **Location Bonus (5%)**: Regional/country preference

### Evaluation Approach
- Weighted scoring with transparent breakdowns
- Performance metrics: precision@k, NDCG@k capability
- Cold-start strategy for new creatives
- Human-in-the-loop override for curation

## 🛠️ Development

### Project Structure
```
mohtawa-assessment/
├── api/                    # Express API server
│   ├── src/
│   │   ├── routes/        # API endpoints
│   │   ├── services/      # Business logic
│   │   ├── types/         # TypeScript definitions
│   │   └── data/          # Creative dataset
├── web/                    # React frontend
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── lib/          # API client
│   │   └── types/        # Type definitions
├── docs/                   # Documentation
└── postman/               # API testing
```

### Scripts
- `npm run dev` - Start both API and frontend
- `npm run dev:api` - Start API server only
- `npm run dev:web` - Start frontend only
- `npm run build` - Build both projects
- `npm run generate-data -w api` - Generate creative dataset

## 🌍 Cultural Awareness

### Middle East Market Specialization
- **Regional Context**: UAE, Saudi Arabia, Egypt, Kuwait, Qatar, Bahrain, Oman, Jordan, Lebanon
- **Cultural Sensitivity**: Religious considerations, business practices, communication styles
- **Local Insights**: Market preferences, demographic understanding, regional nuances
- **Content Safety**: Appropriate imagery, messaging, and cultural awareness

## 🔒 Security & Privacy

### Data Handling
- **PII Protection**: Minimal personal data collection
- **API Security**: Helmet, CORS, rate limiting (100 req/15min)
- **Validation**: Comprehensive input sanitization with Zod
- **Environment**: Secure configuration management

### GDPR Compliance
- **Data Minimization**: Collect only necessary information
- **Purpose Limitation**: Clear data usage policies
- **User Rights**: Data export/deletion capabilities planned
- **Consent**: Transparent data usage communication

## ☁️ Production Scaling (AWS)

### Recommended Architecture

```mermaid
graph TB
    A[CloudFront CDN] --> B[Application Load Balancer]
    B --> C[API Gateway]
    C --> D[Lambda Functions]
    D --> E[RDS PostgreSQL<br/>Creatives & Briefs]
    D --> F[ElastiCache Redis<br/>Match Results Cache]
    D --> G[SQS Queue<br/>AI Generation Jobs]
    G --> H[Lambda Workers<br/>Groq API Calls]
    D --> I[S3 Bucket<br/>Static Assets & Logs]
    
    subgraph "Monitoring & Security"
        J[CloudWatch<br/>Metrics & Logs]
        K[AWS WAF<br/>API Protection]
        L[Secrets Manager<br/>API Keys]
    end
    
    subgraph "Data Layer"
        M[DynamoDB<br/>User Sessions]
        N[OpenSearch<br/>Creative Search]
    end
```

**Services Breakdown**:
- **API Gateway + Lambda**: Serverless API with auto-scaling (0-1000 concurrent)
- **RDS PostgreSQL**: Managed database for creatives, briefs, and match history
- **ElastiCache Redis**: Sub-millisecond caching for match results and AI responses
- **SQS + Lambda Workers**: Async AI generation with retry logic and dead letter queues
- **S3**: Static asset hosting, creative portfolios, and structured logging
- **CloudWatch**: Real-time monitoring, alerting, and log aggregation
- **OpenSearch**: Advanced creative search with embedding-based similarity

### Monitoring Strategy
- **Performance**: API latency (<500ms P95), Lambda cold starts, cache hit rates
- **Business**: Match quality scores, user engagement, creative conversion rates
- **Cost**: AI API usage ($0.10 per campaign), Lambda invocations, database read/writes
- **Errors**: Failed AI generations, timeout rates, validation failures
- **Security**: API abuse patterns, rate limit violations, CORS violations

### Auto-Scaling Configuration
- **Lambda**: Concurrent execution limits based on load
- **RDS**: Read replicas for match queries, connection pooling
- **Cache**: Eviction policies for match results (15min TTL) and AI responses (1hr TTL)
- **Queue**: Dead letter queues for failed AI generations, visibility timeout tuning

## 🧪 Testing

### API Testing
```bash
# Test health endpoint
curl http://localhost:3001/health

# Test brief creation
curl -X POST http://localhost:3001/api/briefs \
  -H "Content-Type: application/json" \
  -d @examples/sample-brief.json

# Test creative matching
curl -X POST http://localhost:3001/api/match \
  -H "Content-Type: application/json" \
  -d '{"brief": {...}}'
```

### Frontend Testing
1. Navigate to http://localhost:5173
2. Complete 3-step brief builder
3. Review AI-generated campaign
4. Explore creative matching results
5. Test score breakdown details

## 📝 Assumptions & Trade-offs

### Technology Stack
- **Node.js vs .NET**: Chose Node.js for rapid development and team familiarity
- **Groq vs OpenAI**: Selected Groq for speed and cost-effectiveness
- **JSON vs Database**: File-based storage for MVP speed, database for production

### Scope Decisions
- **Quality over breadth**: Focus on working vertical slice
- **Cultural depth**: Deep Middle East focus vs. global coverage
- **Matching transparency**: Detailed scoring vs. black-box ML
- **Time constraints**: 3-day delivery prioritized core functionality

### Known Limitations
- **Creative dataset**: Synthetic data, not real professional profiles
- **AI consistency**: Prompt engineering vs. fine-tuned models
- **Scalability**: File-based storage needs database migration
- **Authentication**: Basic security, production needs OAuth/JWT

## 🚀 Deployment

### Local Development
```bash
# Development mode with hot reload
npm run dev

# Production build
npm run build
```

### Vercel Deployment 
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Configuration files included:
- `api/vercel.json` - API deployment settings
- Environment variables required: `GROQ_API_KEY`

## 📚 Documentation

- **API Documentation**: `/docs/api.md`
- **AI Strategy**: `/docs/ai-strategy.md`  
- **Matching Algorithm**: `/docs/matching-algorithm.md`
- **JSON Schemas**: `/docs/schemas/`
- **Postman Collection**: `/postman/mohtawa-api.json`

## 🤝 Contributing

This is a technical assessment project. The codebase demonstrates:
- Clean TypeScript architecture
- Comprehensive error handling  
- Cultural sensitivity in AI generation
- Transparent matching algorithms
- Production-ready security practices

---

**Built for Mohtawa Technical Assessment**  
*Showcasing AI-powered marketing brief generation with culturally-aware creative matching*