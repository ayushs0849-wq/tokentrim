# TokenTrim

TokenTrim is an AI-assisted LLM cost analysis tool that helps developers and early-stage founders estimate their monthly API spending and identify potential savings through lower-cost model alternatives. It provides workload-level cost estimates, AI-assisted analysis, and shareable reports without requiring users to create an account.

**Live application:** https://tokentrim-pi.vercel.app/

## Features

- Multi-workload cost estimation.
- Model catalog covering OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
- Cost comparison between the selected model and a lower-cost alternative from the same provider.
- AI-assisted workload analysis with Gemini.
- Workload persistence using browser local storage.
- Lead capture and report storage using Supabase.
- Public shareable report pages.
- Dynamic Open Graph images for report sharing.
- Input validation and graceful AI-analysis fallback.

## Screenshots

Add at least three genuine screenshots of the deployed application.

| Screenshot | File |
|---|---|
| Homepage and workload input | `docs/screenshots/homepage.png` |
| Results and cost breakdown | `docs/screenshots/results.png` |
| Public shareable report | `docs/screenshots/report.png` |

## Demo Video

**Demo:** `[Add your demo video link here]`

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase (PostgreSQL)
- Google Gemini API
- Zod
- Vitest
- Vercel

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/ayushs0849-wq/tokentrim.git
cd tokentrim
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Keep these values private. Never commit `.env.local` or expose the Supabase secret key in client-side code.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Run checks

```bash
npx tsc --noEmit
npm test
npm run build
```

## Deployment

TokenTrim is deployed on Vercel.

To deploy your own instance:

1. Import the GitHub repository into Vercel.
2. Configure the three environment variables in Vercel project settings.
3. Deploy the application.
4. Verify the workload analysis and report-saving flows.

## Decisions and Trade-offs

1. **Next.js:** Chosen for its React-based frontend and server-side API routes, allowing AI and database operations to remain on the server.
2. **TypeScript:** Used to improve type safety and reduce errors across workload data, cost calculations, and API responses.
3. **Deterministic cost calculations:** Financial calculations are handled by regular application code rather than an LLM, making the estimates reproducible and easier to test.
4. **Supabase:** Chosen for managed PostgreSQL storage, structured report data, and server-side database access without building a custom database backend.
5. **Graceful AI fallback:** The application can still save submitted workloads when AI analysis is temporarily unavailable.