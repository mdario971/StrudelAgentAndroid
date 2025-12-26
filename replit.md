# Strudel AI Composer

## Overview

Strudel AI Composer is a mobile-first React Native/Expo application for AI-powered live music coding. The app enables users to generate and perform music using natural language prompts that create Strudel live coding patterns. It features two primary modes: Simple Mode for focused music creation with AI assistance, and DJ Mode for live performance with dual-channel mixing. The backend uses Express.js with Anthropic's Claude API for AI code generation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54, supporting iOS, Android, and web
- **Navigation**: React Navigation with bottom tabs (Simple/DJ modes) and native stack for modals (Settings, Tutorial)
- **State Management**: TanStack React Query for server state, React's useState for local UI state
- **Styling**: Dark theme by default using a centralized theme system in `client/constants/theme.ts`
- **Audio Engine**: WebView-based integration with Strudel REPL library loaded from CDN for real-time music evaluation

### Backend Architecture
- **Server**: Express.js with TypeScript running on port 5000
- **AI Integration**: Anthropic Claude API (claude-sonnet-4-5) for generating Strudel code from natural language prompts
- **API Pattern**: POST `/api/generate` accepts prompts and returns Strudel code
- **Batch Processing**: Utility module for rate-limited concurrent AI requests with exponential backoff

### Key Design Decisions

1. **WebView for Audio**: Strudel runs in an embedded WebView rather than native audio because the Strudel library is JavaScript-based and requires browser APIs. Communication happens via `postMessage` and `injectJavaScript`.

2. **No Authentication**: This is a single-user creative tool with local storage only. User preferences are stored via AsyncStorage.

3. **Dual-Channel DJ Mode**: Preview and Master channels allow mixing patterns before going live, each with independent volume control.

4. **Path Aliases**: Uses `@/` for client code and `@shared/` for shared types, configured in babel and tsconfig.

### Project Structure
```
client/           # React Native app code
  components/     # Reusable UI components
  screens/        # Screen components (SimpleMode, DJMode, Settings, Tutorial)
  navigation/     # Navigation configuration
  hooks/          # Custom React hooks
  constants/      # Theme and configuration
  lib/            # API client and utilities
server/           # Express backend
  routes.ts       # API endpoints
  db.ts           # Database connection
  replit_integrations/  # AI and chat utilities
shared/           # Shared types and schemas
  schema.ts       # Drizzle ORM schemas
```

## External Dependencies

### AI Services
- **Anthropic Claude API**: Primary AI for generating Strudel music code. Uses environment variables `AI_INTEGRATIONS_ANTHROPIC_API_KEY` and `AI_INTEGRATIONS_ANTHROPIC_BASE_URL`

### Database
- **PostgreSQL**: Database for storing snippets and conversations, connected via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries with Zod schema validation

### External Libraries (CDN)
- **Strudel REPL**: Loaded at runtime in WebView from `https://unpkg.com/@strudel/repl@latest` for live coding music evaluation

### Mobile Build
- **EAS Build**: Expo Application Services for building APK/IPA files, configured in `eas.json`

### Key npm Dependencies
- `expo`, `react-native`: Core mobile framework
- `@tanstack/react-query`: Server state management
- `react-native-webview`: Strudel audio engine container
- `@anthropic-ai/sdk`: AI code generation
- `drizzle-orm`, `pg`: Database access
- `react-native-reanimated`: Animations