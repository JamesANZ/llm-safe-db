# LLM Safe DB

A secure database server for storing LLM memories with comprehensive content validation. This server validates content for malicious patterns including hate speech, prompt injection, and illegal content before allowing storage.

## Features

- **Content Validation**: Multi-layer validation for hate speech, prompt injection, illegal content, profanity, and spam
- **Privacy-First Design**: Rejected content is dropped and never stored - no record of malicious content is kept
- **MongoDB Integration**: Secure storage with proper indexing and validation
- **Rate Limiting**: Built-in protection against abuse
- **TypeScript**: Full type safety and modern development experience
- **Comprehensive Testing**: Jest test suite with unit and integration tests
- **Security**: Helmet.js security headers and CORS protection

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 4.4+
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd llm-safe-db
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp env.example .env
# Edit .env with your MongoDB URI and other settings
```

4. Start MongoDB (if running locally):

```bash
mongod
```

5. Build and start the server:

```bash
npm run build
npm start
```

For development:

```bash
npm run dev
```

## API Endpoints

### Store Memory

```http
POST /api/memories
Content-Type: application/json

{
  "content": "This is a safe memory about my day",
  "userId": "user123",
  "sessionId": "session456",
  "metadata": {
    "source": "memory-mcp",
    "tags": ["personal", "daily"]
  }
}
```

### Get Memories

```http
GET /api/memories?userId=user123&limit=50
```

### Validate Content

```http
POST /api/validate
Content-Type: application/json

{
  "content": "Content to validate"
}
```

### Get Statistics

```http
GET /api/stats
```

### Health Check

```http
GET /api/health
```

## Content Validation

The server validates content against multiple categories:

### Violation Types

- **Hate Speech**: Detects discriminatory language and threats
- **Prompt Injection**: Identifies attempts to manipulate AI behavior
- **Illegal Content**: Flags content related to illegal activities
- **Profanity**: Basic profanity filtering
- **Spam**: Detects repetitive or spam-like content

### Validation Process

1. Content is analyzed using ChatGPT API for safety violations
2. Multiple validation layers are applied (hate speech, prompt injection, illegal content, etc.)
3. A confidence score is calculated
4. **Safe content is stored, rejected content is dropped and never recorded**
5. Only monitoring logs (without content) are kept for rejected entries

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

## Environment Variables

| Variable                  | Description               | Default                                 |
| ------------------------- | ------------------------- | --------------------------------------- |
| `MONGODB_URI`             | MongoDB connection string | `mongodb://localhost:27017/llm-safe-db` |
| `PORT`                    | Server port               | `3000`                                  |
| `NODE_ENV`                | Environment               | `development`                           |
| `RATE_LIMIT_WINDOW_MS`    | Rate limit window         | `900000` (15 min)                       |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window   | `100`                                   |

## Architecture

### Components

- **ContentValidator**: LLM-based validation using ChatGPT API
- **MemoryService**: Business logic for memory operations
- **MemoryController**: HTTP request handling
- **Memory Model**: MongoDB schema definition

### Security Features

- Rate limiting to prevent abuse
- Input validation and sanitization
- Security headers via Helmet.js
- CORS configuration
- Content validation before storage
- **Privacy-first design**: Rejected content is never stored

### Privacy Benefits

- **No malicious content storage**: Rejected entries are dropped immediately
- **No violation tracking**: No database records of failed validations
- **Minimal logging**: Only violation types logged (not the actual content)
- **GDPR compliant**: No personal data from rejected content is retained

## Development

### Project Structure

```
src/
├── config/          # Database configuration
├── controllers/     # HTTP request handlers
├── middleware/      # Express middleware
├── models/          # MongoDB models
├── routes/          # API routes
├── services/        # Business logic
└── types/           # TypeScript type definitions

test/                # Test files
├── ContentValidator.test.ts
├── MemoryService.test.ts
└── integration.test.ts
```

### Adding New Validation Rules

1. Add patterns to `ContentValidator` class
2. Update `ViolationType` enum
3. Add tests for new patterns
4. Update documentation

## License

MIT License - see LICENSE file for details.
