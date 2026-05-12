# SEO Tool

A comprehensive SEO management platform with WordPress integration, Google My Business connectivity, and automated content generation.

## 🏗️ Project Structure

This is a monorepo containing two main applications:

- **seo-be**: Backend API built with Bun and TypeScript
- **seo-fe**: Frontend application built with Next.js

```
seo-tool/
├── seo-be/          # Backend API
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── config/
│   │   ├── utils/
│   │   └── scripts/
│   └── README.md
├── seo-fe/          # Frontend Application
│   ├── src/
│   │   ├── app/
│   │   └── components/
│   └── README.md
└── README.md        # This file
```

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh) v1.2.21 or higher
- [Node.js](https://nodejs.org) 18+ (for frontend)
- PostgreSQL database
- Environment variables configured

### Backend Setup

1. Navigate to the backend directory:
```bash
cd seo-be
```

2. Install dependencies:
```bash
bun install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Generate encryption key for WordPress credentials:
```bash
npx tsx src/scripts/generate-encryption-key.ts
```

5. Add the encryption key to your `.env` file:
```bash
ENCRYPTION_KEY=your-64-character-hex-key-here
```

6. Run the backend:
```bash
bun run index.ts
```

For detailed backend setup, see [seo-be/README.md](./seo-be/README.md).

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd seo-fe
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

For detailed frontend setup, see [seo-fe/README.md](./seo-fe/README.md).

## 🔑 Key Features

### SEO Management
- **Keyword Tracking**: Monitor and analyze keyword performance
- **Backlink Management**: Track and manage backlinks
- **Content Optimization**: AI-powered content suggestions

### WordPress Integration
- **Secure Credential Storage**: AES-256-GCM encrypted WordPress app passwords
- **Automated Publishing**: Publish blog posts directly to WordPress
- **Multi-site Support**: Manage multiple WordPress sites

### Google My Business
- **Business Profile Management**: Update and manage GMB profiles
- **Post Scheduling**: Schedule and publish GMB posts
- **Analytics**: Track GMB performance metrics

### Content Generation
- **AI-Powered Blog Writing**: Generate SEO-optimized blog posts
- **LLM Integration**: Leverage large language models for content creation
- **Template System**: Use customizable content templates

## 🔒 Security

### WordPress Credentials Encryption

WordPress app passwords are encrypted using AES-256-GCM encryption before being stored in the database. See [WORDPRESS_ENCRYPTION_SETUP.md](./seo-be/WORDPRESS_ENCRYPTION_SETUP.md) for detailed setup instructions.

**Important Security Notes:**
- Never commit the `ENCRYPTION_KEY` to version control
- Store encryption keys securely using environment variables
- Use HTTPS in production
- Regularly audit credential access

### Environment Variables

Required environment variables for the backend:

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/seo_tool

# Encryption
ENCRYPTION_KEY=your-64-character-hex-key-here

# WordPress
WORDPRESS_API_URL=https://your-wordpress-site.com

# Google My Business
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# LLM Services
OPENAI_API_KEY=your-openai-api-key
```

## 🛠️ Development

### Backend Development

```bash
cd seo-be
bun run dev
```

The backend includes:
- RESTful API endpoints
- Database migrations and models
- Service layer for business logic
- Integration with external APIs (WordPress, GMB)
- Encryption utilities for secure credential storage

### Frontend Development

```bash
cd seo-fe
npm run dev
```

The frontend includes:
- Next.js App Router
- Server Components and Client Components
- Authentication with Clerk
- Responsive UI with Tailwind CSS
- Shadcn/ui component library

### Database Migrations

If you have existing WordPress credentials, run the migration script to encrypt them:

```bash
cd seo-be
npx tsx src/scripts/migrate-wordpress-credentials.ts
```

## 📦 Tech Stack

### Backend
- **Runtime**: Bun
- **Language**: TypeScript
- **Database**: PostgreSQL (via Prisma/Drizzle)
- **Encryption**: AES-256-GCM
- **Background Jobs**: Inngest
- **API**: RESTful endpoints

### Frontend
- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/ui
- **Authentication**: Clerk
- **Font**: Geist (via next/font)

## 🧪 Testing

### Backend Tests
```bash
cd seo-be
bun test
```

### Frontend Tests
```bash
cd seo-fe
npm test
```

## 📝 API Documentation

The backend API provides endpoints for:

- `/api/keywords` - Keyword management
- `/api/backlinks` - Backlink tracking
- `/api/blogs` - Blog post management
- `/api/wordpress` - WordPress integration
- `/api/google-my-business` - GMB management
- `/api/llm` - AI content generation
- `/api/business` - Business profile management
- `/api/onboarding` - User and business onboarding

## 🚢 Deployment

### Backend Deployment

The backend can be deployed to any platform supporting Bun:

1. Set up environment variables on your hosting platform
2. Install dependencies: `bun install`
3. Run the application: `bun run index.ts`

### Frontend Deployment

The easiest way to deploy the Next.js frontend is using [Vercel](https://vercel.com):

1. Connect your repository to Vercel
2. Configure environment variables
3. Deploy

See [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for other deployment options.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a pull request

## 📄 License

[Add your license here]

## 🆘 Support

For issues and questions:
- Check the documentation in each subdirectory
- Review the troubleshooting sections
- Open an issue in the repository

## 📚 Additional Documentation

- [Backend README](./seo-be/README.md)
- [Frontend README](./seo-fe/README.md)
- [WordPress Encryption Setup](./seo-be/WORDPRESS_ENCRYPTION_SETUP.md)
