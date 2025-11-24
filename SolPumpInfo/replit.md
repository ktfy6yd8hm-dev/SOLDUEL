# SolDuel - PvP Solana Casino Platform

## Overview

SolDuel is a peer-to-peer Solana casino platform enabling users to compete against each other in provably fair games including Coinflip, Dice Duel, Rock Paper Scissors, and High-Low. The platform emphasizes trust through cryptographic fairness verification, real-time gameplay via WebSockets, and a dark blue Replit-inspired aesthetic.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React with TypeScript**: Component-based UI using functional components and hooks
- **Vite**: Fast development server with HMR (Hot Module Replacement) and optimized production builds
- **Wouter**: Lightweight client-side routing (alternative to React Router)
- **Rationale**: Vite provides superior developer experience with instant HMR, while Wouter keeps bundle size minimal for a gaming application where performance is critical

**UI Component Library**
- **shadcn/ui**: Customizable component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Design System**: Dark blue foundation with cyan/electric blue accents for gaming elements
- **Typography**: Inter/DM Sans for UI, JetBrains Mono for wallet addresses and numeric values
- **Rationale**: shadcn/ui provides accessible, customizable components without the bloat of traditional component libraries; Tailwind enables rapid styling while maintaining consistency through the design system defined in `design_guidelines.md`

**State Management**
- **TanStack Query (React Query)**: Server state management, caching, and real-time synchronization
- **React Context**: Theme management (light/dark mode)
- **Component State**: Local UI state via useState/useReducer hooks
- **Rationale**: React Query eliminates boilerplate for data fetching and provides automatic background refetching, caching, and optimistic updates - essential for real-time game state

**Real-Time Communication**
- **WebSocket Connection**: Custom hook (`use-websocket.ts`) maintains persistent connection to `/ws` endpoint
- **Automatic Reconnection**: 3-second retry on disconnect
- **Query Invalidation**: WebSocket messages trigger React Query cache updates
- **Rationale**: WebSockets provide bidirectional real-time updates for game state changes, with React Query integration ensuring UI stays synchronized across all connected clients

### Backend Architecture

**Server Framework**
- **Express.js**: HTTP server with REST API endpoints
- **Node.js**: Runtime environment with ES modules
- **WebSocket Server**: ws library on `/ws` path for real-time game updates
- **Rationale**: Express provides battle-tested HTTP handling with extensive middleware ecosystem; separate WebSocket path allows standard HTTP and real-time traffic to coexist cleanly

**Data Layer**
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **In-Memory Storage**: Development fallback using MemStorage class
- **Schema-First Design**: TypeScript types generated from Drizzle schema
- **Rationale**: Drizzle provides type safety end-to-end from database to API responses while maintaining flexibility; in-memory storage enables development without database provisioning

**Game Logic**
- **Provably Fair System**: Cryptographic seed generation using SHA-256 hashing
- **Server-Side Validation**: All game outcomes calculated server-side to prevent cheating
- **Deterministic Results**: Seed-based RNG ensures verifiable fairness
- **Rationale**: Server authority prevents client-side manipulation while cryptographic verification allows players to independently validate game fairness post-match

**API Design**
- **RESTful Endpoints**: `/api/matches`, `/api/transactions` for CRUD operations
- **WebSocket Broadcasts**: Real-time game state updates to all connected clients
- **Validation**: Zod schemas from Drizzle for request/response validation
- **Rationale**: REST for traditional request/response patterns; WebSockets for state synchronization; shared Zod schemas ensure type safety between client and server

### Database Schema

**Matches Table**
- Primary entity storing game state (waiting, in_progress, completed, cancelled)
- Tracks player wallets, choices, winner, and provably fair seed hash
- Records bet amount and house fee percentage (default 2%)
- Timestamps for match creation and completion

**Transactions Table**
- Financial record of all bets, wins, and payouts
- Links to matches via foreign key
- Stores wallet addresses, amounts, transaction types, and Solana transaction signatures
- Enables transaction history and financial reporting

**Design Decisions**
- Separate seed storage in MemStorage for security (unhashed seeds not exposed until match completion)
- Decimal precision (18, 9) for SOL amounts to match Solana's lamport precision
- Status-based querying optimized for game lobby (waiting matches)

### Development vs Production

**Development Mode** (`index-dev.ts`)
- Vite middleware integration for HMR
- Dynamic HTML template loading with cache-busting
- Replit-specific plugins (cartographer, dev-banner)
- Process exit on Vite errors for fast feedback

**Production Mode** (`index-prod.ts`)
- Serves pre-built static assets from `dist/public`
- Single compiled server bundle via esbuild
- Fallback to index.html for client-side routing

**Rationale**: Development prioritizes fast iteration with HMR and debugging tools; production optimizes for performance with pre-compiled assets and minimal runtime overhead

## External Dependencies

### UI & Styling
- **@radix-ui/***: Accessible headless UI primitives (dialogs, dropdowns, tooltips, etc.)
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variant management
- **lucide-react**: Icon library for UI elements

### State Management & Data Fetching
- **@tanstack/react-query**: Server state management and caching
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation integration
- **zod**: Runtime type validation and schema definition

### Database & ORM
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **drizzle-zod**: Generate Zod schemas from Drizzle tables
- **@neondatabase/serverless**: PostgreSQL driver for Neon (serverless Postgres)
- **drizzle-kit**: CLI for schema migrations and database operations

### Development Tools
- **vite**: Build tool and dev server
- **@vitejs/plugin-react**: React Fast Refresh for Vite
- **@replit/vite-plugin-***: Replit-specific development enhancements
- **esbuild**: Server bundle compilation for production
- **tsx**: TypeScript execution for development server

### Utilities
- **date-fns**: Date manipulation and formatting
- **wouter**: Lightweight routing library
- **ws**: WebSocket server implementation
- **nanoid**: Unique ID generation

### Blockchain Integration (Planned)
The application is designed for Solana wallet integration but currently uses mock wallet functionality. Future integration would include:
- **@solana/web3.js**: Solana blockchain interaction
- **@solana/wallet-adapter-***: Standard wallet connection interface
- Wallet providers: Phantom, Solflare, Backpack

**Note on Database**: While configured for PostgreSQL via Drizzle and Neon, the application includes a fallback in-memory storage implementation (`MemStorage` class) that can be used during development or if database is not provisioned.