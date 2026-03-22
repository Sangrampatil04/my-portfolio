# Overview

This is a personal portfolio website for Sangram Rajendra Patil, a computer science engineering student. The site showcases projects, skills, certificates, an education journey timeline, and a contact form. It features a cyberpunk/hacker aesthetic with a dark theme, neon green accents, custom cursor with tech icons, animated backgrounds, and an interactive 3D robot scene on the home page.

The app follows a full-stack architecture with a React frontend and Express backend, using PostgreSQL for data storage. Content (projects, skills, certificates) is seeded into the database on startup and served via REST API endpoints.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend (client/)
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router) with pages for Home, About, Projects, Skills, Journey, Certificates, and Contact
- **State Management**: TanStack React Query for server state (fetching projects, skills, certificates) and React Hook Form with Zod validation for the contact form
- **Styling**: Tailwind CSS with CSS variables for theming, using a dark cyberpunk color scheme (dark navy background, green primary). Custom fonts: Orbitron (display), Rajdhani (body), Share Tech Mono (monospace)
- **UI Components**: shadcn/ui component library (new-york style) located in `client/src/components/ui/`. Components use Radix UI primitives underneath
- **Animations**: Framer Motion for page transitions and element animations. Custom `BeamsBackground` component renders animated canvas beams. Custom cursor component with trailing tech icons
- **3D**: Spline (`@splinetool/react-spline`) for interactive 3D robot scene on the home page
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

## Backend (server/)
- **Framework**: Express.js running on Node with TypeScript (via tsx)
- **API Pattern**: REST endpoints defined in `shared/routes.ts` with Zod schemas for validation. Routes are registered in `server/routes.ts`
- **Endpoints**:
  - `GET /api/projects` - List all projects
  - `GET /api/skills` - List all skills
  - `GET /api/certificates` - List all certificates
  - `POST /api/contact` - Submit a contact message (validated with Zod)
- **Development**: Vite dev server runs as middleware through Express (configured in `server/vite.ts`) with HMR support
- **Production**: Client is built with Vite to `dist/public/`, server is bundled with esbuild to `dist/index.cjs`

## Shared Code (shared/)
- `schema.ts` - Drizzle ORM table definitions and Zod schemas (projects, skills, certificates, messages)
- `routes.ts` - API route definitions with paths, methods, and response schemas. Used by both client and server for type safety

## Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Connection**: `pg` Pool using `DATABASE_URL` environment variable
- **Schema**: Four tables - `projects` (title, description, technologies as JSONB, link), `skills` (category, items as JSONB), `certificates` (title, image_url), `messages` (name, email, message)
- **Migrations**: Drizzle Kit with `drizzle-kit push` command for schema sync
- **Seeding**: Auto-seeds sample data on server startup if tables are empty (handled in `server/storage.ts`)

## Build System
- **Dev**: `tsx server/index.ts` runs the server with Vite middleware for hot reloading
- **Build**: Custom `script/build.ts` runs Vite build for client then esbuild for server. Server dependencies on an allowlist are bundled; others are external
- **TypeScript**: Single `tsconfig.json` covers client, server, and shared code with bundler module resolution

# External Dependencies

- **PostgreSQL**: Required database, connected via `DATABASE_URL` environment variable. Must be provisioned before the app can start
- **Spline 3D**: External 3D scene loaded from `https://prod.spline.design/` for the interactive robot on the home page
- **Google Fonts**: Orbitron, Rajdhani, Share Tech Mono, DM Sans, Fira Code, Geist Mono, Architects Daughter loaded via Google Fonts CDN
- **Unsplash**: Fallback certificate images loaded from Unsplash when no real certificate images are available
- **Key npm packages**: framer-motion (animations), @splinetool/react-spline (3D), react-icons (icon library), wouter (routing), @tanstack/react-query (data fetching), drizzle-orm + drizzle-zod (database ORM), shadcn/ui + Radix UI (component library), react-hook-form + @hookform/resolvers (forms)