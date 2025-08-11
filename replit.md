# WhatsApp Reminder Bot

## Overview

This is a WhatsApp reminder bot application that allows users to send natural language reminder requests via WhatsApp and receive scheduled notifications. The system processes incoming messages, parses reminder requests using natural language processing, schedules reminders using cron jobs, and sends notifications back to users via WhatsApp. The application includes a web dashboard for monitoring conversations, managing reminders, and viewing system analytics.

## User Preferences

Preferred communication style: Simple, everyday language.
User wants personal WhatsApp integration with name personalization for individual use.

## System Architecture

### Frontend Architecture
The frontend is built using React with TypeScript and follows a modern component-based architecture:
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with custom styling via shadcn/ui
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite for fast development and optimized builds

The frontend consists of multiple pages (Dashboard, Reminders, Conversations, Webhook Status) with a sidebar navigation layout. Components are organized following atomic design principles with reusable UI components in the `/components/ui` directory.

### Backend Architecture
The backend uses Express.js with TypeScript in a modular service-oriented architecture:
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Session Management**: connect-pg-simple for PostgreSQL-based sessions
- **Scheduling**: node-cron for reminder scheduling and execution

The backend is structured into services (TwilioService, NLPService, ReminderService) that handle specific domain responsibilities, with a storage abstraction layer that can be implemented with either in-memory storage or database storage.

### Data Storage Solutions
The application uses PostgreSQL as the primary database with the following key tables:
- **Users**: User authentication and management
- **Reminders**: Scheduled reminder storage with status tracking
- **Conversations**: WhatsApp conversation history with message types
- **System Logs**: Application logging with metadata support

Drizzle ORM provides type-safe database operations with automatic TypeScript type generation from the schema. The schema includes support for JSON metadata, timestamps, and various status tracking fields.

### Authentication and Authorization
The application currently uses a basic session-based authentication system:
- Sessions are stored in PostgreSQL using connect-pg-simple
- User credentials are stored with hashed passwords
- The frontend uses cookie-based authentication with credential inclusion

### External Service Integrations

#### Twilio WhatsApp API
- **Purpose**: Send and receive WhatsApp messages
- **Implementation**: TwilioService handles message sending and webhook validation
- **Configuration**: Requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_NUMBER
- **Webhook**: Receives incoming messages at `/api/webhook/whatsapp`

#### Natural Language Processing
- **Library**: chrono-node for date/time parsing from natural language
- **Functionality**: Parses reminder text and extracts scheduled times
- **Features**: Supports relative dates ("tomorrow"), specific times ("3pm"), and complex date expressions

#### Cron Job Scheduling
- **Library**: node-cron for reminder execution
- **Strategy**: Dynamic cron job creation for each reminder
- **Timezone**: Configurable timezone support (defaults to America/New_York)
- **Cleanup**: Automatic job cleanup after reminder execution

#### Development Tools
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Hot Reloading**: Vite HMR for fast development cycles
- **Error Handling**: Runtime error overlay for development
- **Logging**: Structured logging with request/response tracking

The architecture follows a clear separation of concerns with the frontend handling user interface and the backend managing business logic, external integrations, and data persistence. The modular design allows for easy testing, maintenance, and future enhancements.

### Recent Updates (August 2025)
- Added personalization features with user name storage and personalized greetings
- Enhanced conversation flow to include name setup via "my name is [name]" command
- Modified reminder notifications to include user's preferred name
- Updated user schema to include phone number and preferred name fields