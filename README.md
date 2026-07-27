# CivicFix AI

CivicFix AI is an AI-powered community issue reporting and tracking platform. It helps residents convert informal complaints into clear, professional reports, assess urgency, identify risks, recommend the appropriate authority, and track progress until resolution.

## Live Project

Live website: https://civicfix-ai-dun.vercel.app

GitHub repository: https://github.com/duakhalid-ai/civicfix-ai

## Main Features

- User registration with email confirmation
- Secure login and logout
- Protected user dashboard
- Community issue report creation
- Gemini AI-powered complaint improvement
- AI urgency and risk assessment
- Recommended recipient authority
- Immediate safety advice
- Suggested follow-up actions
- Report status updates
- Status history tracking
- Public community reports board
- Supabase database with Row Level Security
- Responsive user interface
- Production deployment on Vercel

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- Google Gemini API
- Vercel
- GitHub
## AI Feature

CivicFix AI uses Google Gemini AI to analyze community issue reports.

The AI can:
- Rewrite complaints into professional language.
- Determine urgency (Low, Medium, High).
- Identify possible safety risks.
- Recommend the appropriate authority.
- Suggest practical follow-up actions.

## System Prompt

You are CivicFix AI, an AI assistant for community issue reporting.

Instructions:
- Rewrite complaints in clear and professional English.
- Determine urgency (Low, Medium, High).
- Identify possible risks.
- Recommend the appropriate authority.
- Suggest practical follow-up actions.
- Keep responses concise, accurate, and helpful.
## Project Workflow

1. A user creates an account and confirms their email.
2. The user logs in and opens the dashboard.
3. The user enters information about a community issue.
4. Gemini AI improves the complaint and assesses its urgency.
5. The AI recommends the responsible authority and next actions.
6. The user reviews and saves the report.
7. The user tracks the report through different status stages.
8. Public reports appear on the community board.

## Report Statuses

- Reported
- Submitted
- Under Review
- In Progress
- Resolved
- Closed

## Database Tables

### reports

Stores report details, AI analysis, visibility, status, and ownership information.

### report_actions

Stores AI-generated follow-up actions for each report.

### status_history

Stores every status change and optional progress note.

## Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
GEMINI_API_KEY=your_gemini_api_key
```
## Screenshots

### Landing Page
![Landing Page](public/screenshots/1-Landing%20Page.png)

### Dashboard
![Dashboard](public/screenshots/4-DashBoard.png)

### AI Analysis
![AI Analysis](public/screenshots/6-AI%20Analysis.png)

### Community Board
![Community Board](public/screenshots/9-Community%20Board.png)