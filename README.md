
# Nutrition App — AI-Assisted Nutrition Platform

A bilingual full-stack nutrition platform combining a React Native mobile application, a Node.js backend, a web-based administration panel, and a custom AI orchestration and safety engine.

The platform integrates personalized nutrition onboarding, daily energy and macronutrient estimates, meal planning, recipe discovery, food composition data, and conversational nutrition assistance.

The AI architecture separates application-specific intelligence, conversation management, safety policies, and response validation from the underlying language model.

## Live Services

| Service | Environment |
|---|---|
| Backend API | [api.zencodelab.dev](https://api.zencodelab.dev) |
| Administration | [admin.zencodelab.dev](https://admin.zencodelab.dev) |
| Mobile application | Android internal preview and closed beta preparation |
| Google Play | Release preparation |

## Platform Overview

The project consists of three application layers supported by a centralized database, shared authentication infrastructure, and a modular AI engine.

- Mobile application for nutrition planning and conversational assistance.
- Backend API for business logic, data management, and AI execution.
- Administration panel for managing recipes and nutritional content.
- PostgreSQL database for structured application data.
- External language model integration through a configurable provider interface.

## Mobile Application

Built with Expo, React Native, and TypeScript.

### Nutrition and Meal Planning

- Multi-step personalized nutrition onboarding.
- Estimated daily energy requirements using BMR and TDEE formulas.
- Daily calorie and macronutrient tracking.
- Home dashboard with nutrition progress indicators.
- Weekly meal planning organized by day and meal type.
- Recipe discovery, search, and nutritional summaries.
- Detailed recipe ingredients and preparation instructions.
- Searchable food composition database.
- Dynamic portion calculations for supported measurement units.
- Digital nutrition product and e-book catalog.

### Account Management

- Registration and authentication through Supabase Auth.
- Persistent authentication sessions.
- Protected application navigation.
- Editable personal information.
- Nutrition goals and dietary preferences.
- Profile synchronization through the backend API.
- Automatic profile refresh when returning to relevant screens.
- Account settings and session termination.
- Email-based OTP password recovery.
- Authenticated password changes.
- Recovery-specific navigation and session termination.
- Localized authentication errors and reset confirmation.
- User-scoped local application storage.
- Push notifications for support replies and consultation updates.

### User Experience

- Serbian and English localization.
- Device-language detection and manual language selection.
- Dark and light themes.
- Centralized design tokens.
- Responsive mobile layouts.
- Native keyboard management.
- Safe-area support.
- Reduced-motion support for AI animations.

### Conversational AI

The mobile application includes NEMANJA AI, a dedicated digital nutrition and fitness assistant.

The assistant supports:

- General nutrition and fitness conversations.
- Practical meal and recipe suggestions.
- Ingredient-based recipe adaptation.
- Educational explanations.
- Contextual follow-up questions.
- Explicit food preferences and temporary ingredient exclusions.
- Controlled handling of sensitive nutrition and fitness requests.
- Professional consultation guidance.

The assistant is presented as a digital advisor rather than an impersonation of a human nutrition professional.

### Push Notifications

- Expo Push Service delivery with authenticated device registration.
- Per-device language selection for notification copy.
- Separate preferences for support messages and consultations.
- Notification routing into support conversations and consultation details.
- Android builds require Firebase `google-services.json` and FCM V1 credentials configured in EAS.
- iOS builds require APNs credentials configured in EAS.

## AI Orchestration Engine

The platform implements a custom TypeScript orchestration engine responsible for preparing, controlling, and validating AI interactions.

The language model provides natural language generation. Application-specific behavior is managed by the backend.

This separation allows conversation logic, safety policies, execution strategies, and provider configuration to evolve independently.

### Request Lifecycle

```mermaid
flowchart TD
    A[Mobile AI Chat] --> B[Authenticated API Request]
    B --> C[Request Validation]
    C --> D[Rate and Concurrency Control]
    D --> E[AI Orchestrator]

    E --> F[Conversation Context]
    E --> G[Risk Assessment]
    E --> H[Conversation Mode]

    F --> I[Execution Plan]
    G --> I
    H --> I

    I --> J{Execution Strategy}

    J -->|Deterministic| K[Controlled Response]
    J -->|Language Model| L[Provider Adapter]

    L --> M[Provider Resilience]
    M --> N[Response Buffer]
    N --> O[Response Guard]

    O -->|Accepted| P[Validated Response]
    O -->|Rejected| Q[Controlled Fallback]

    K --> R[SSE Transport]
    P --> R
    Q --> R

    R --> S[Mobile Chat Interface]
```

### Architectural Responsibilities

| Component | Responsibility |
|---|---|
| Orchestrator | Coordinates request preparation and conversation policies |
| Conversation context | Reconstructs relevant context from recent messages |
| Conversation state | Represents explicit preferences and temporary meal constraints |
| Risk assessment | Identifies selected nutrition, fitness, and medical-risk patterns |
| Safety policy | Determines applicable generation restrictions |
| Conversation mode | Selects the appropriate response strategy |
| Generation policy | Defines mode-specific generation parameters |
| Execution engine | Selects deterministic or language model execution |
| Provider adapter | Communicates with the configured language model |
| Provider resilience | Handles selected transient failures and retries |
| Response buffer | Collects generated content before delivery |
| Response guard | Evaluates generated content against defined policies |
| Response fallback | Replaces rejected output with controlled responses |

## Conversation Intelligence

Conversation handling extends beyond independent question-and-answer requests.

The engine reconstructs relevant information from recent conversation history and uses it to prepare subsequent responses.

### Conversation Modes

| Mode | Purpose |
|---|---|
| Conversational | General nutrition and fitness discussion |
| Practical | Recipes, ingredients, and meal preparation |
| Educational | Explanations of nutrition and fitness concepts |
| Supportive | Sensitive eating-related and emotional concerns |
| Medical boundary | Requests requiring professional medical assessment |
| Urgent safety | Controlled guidance for detected urgent concerns |
| Consultation | Guidance toward professional consultation |

Conversation modes influence response instructions, generation parameters, and execution strategy.

### Context Management

The conversation layer supports:

- Reconstruction of context from recent conversation history.
- Recognition of explicit food likes and dislikes.
- Temporary ingredient exclusions.
- Meal-context reset.
- Explicit ingredient restoration.
- Contextual interpretation of selected follow-up questions.
- Separation of current conversation intent from accumulated risk signals.
- Serbian and English input normalization.
- Serbian Cyrillic normalization.

For example, a user requesting a meal suggestion may be asked about available ingredients before receiving a recipe. Subsequent requests can refine the suggestion without repeating the original requirements.

### Profile-Aware Personalization

The AI engine supports feature-flagged personalization based on structured profile data retrieved for the authenticated user.

- Nutrition goals and activity levels.
- Dietary preferences and restrictions.
- Declared allergies and disliked foods.
- Age-group classification.
- Onboarding completion state.
- Allowlist-based profile sanitization.
- Separation of internal safety context from provider-facing data.

Direct identifiers, exact birth year, height, weight, and target weight are excluded from the structured provider-facing profile.

Personalization remains subordinate to application-level safety policies. Incomplete allergy information is handled conservatively.

The integration is controlled through `AI_PROFILE_CONTEXT_ENABLED`.

### Conversation Boundaries

The mobile client currently submits up to 12 previous messages.

Context is reconstructed for each request rather than stored as a persistent server-side conversation.

The current implementation does not provide permanent conversational memory. Structured account preferences are maintained separately in the user profile.

## AI Safety Architecture

The safety architecture introduces application-level controls before language model execution and before generated content reaches the user.

Safety decisions are not delegated exclusively to the language model.

### Input Risk Assessment

The engine evaluates selected patterns associated with:

- Restrictive eating behavior.
- Rapid weight-loss requests.
- Compensatory restriction and exercise.
- Food-related distress.
- Medication-related requests.
- Unsafe training practices.
- Unsafe supplement recommendations.
- Medical symptoms and urgent warning signs.

The safety policy includes weight-related restrictions and conservative handling when relevant age or profile information is unavailable.

### Contextual Safety

Risk assessment considers the current message and available conversation history.

This allows the engine to apply relevant safety constraints when a subsequent request appears ordinary in isolation but follows a sensitive conversation.

Current intent and historical risk information are evaluated separately.

### Deterministic Execution

Recognized urgent safety requests and supported consultation requests can bypass language model generation.

These execution paths return controlled application-defined responses.

This reduces dependence on probabilistic generation for specific recognized situations.

### Response Validation

Language model output is collected before being delivered to the mobile client.

The response guard evaluates selected categories of potentially inappropriate output, including:

- Restrictive dietary advice.
- Medication instructions.
- Unsafe fitness recommendations.
- Weight-related policy violations.
- Identity misrepresentation.

Responses that fail validation are replaced with controlled fallback messages.

### Safety Limitations

The safety engine is a software-level risk mitigation mechanism. It is not a clinically validated medical assessment system.

Pattern-based detection cannot identify every possible expression, symptom, or unsafe recommendation.

The current implementation has the following boundaries:

- Conversation history is bounded and supplied by the client.
- Persistent server-owned conversation and risk state are not yet implemented.
- Structured profile personalization is feature-flagged and restricted to selected attributes. Individualized weight-loss guidance remains disabled when profile context is enabled.
- Risk detection and response validation cover defined patterns rather than comprehensive clinical scenarios.
- Automated tests do not establish medical safety or clinical effectiveness.

The assistant is intended for general nutrition and fitness assistance, not diagnosis, treatment, or emergency medical decision-making.

## Language Model Integration

### Provider Abstraction

The execution engine depends on a provider interface rather than a specific language model implementation.

The provider adapter supports an OpenAI-compatible chat completion interface.

Backend configuration controls:

- Provider endpoint.
- Model selection.
- Authentication credentials.
- Generation parameters.
- Request execution behavior.

Changing a compatible provider does not require modifications to the mobile application.

Provider-specific response quality, protocol compatibility, and operational limits still require independent evaluation.

### Generation Policy

Generation parameters are selected according to the active conversation mode.

This allows practical, educational, supportive, and general conversational responses to use different output budgets and instructions.

The generation policy remains separate from provider communication and response validation.

### Provider Resilience

The provider integration includes:

- Bounded retries for selected transient HTTP errors.
- Retry-After handling within configured limits.
- No automatic retry after partial provider content has been received.
- Request cancellation through AbortSignal.
- Detection of incomplete provider responses.
- A 90-second API execution timeout.
- Controlled error responses.
- Per-user request limits.
- Process-local concurrency control.

Provider credentials and internal error details are not exposed to the mobile client.

## AI Chat Interface

The mobile chat interface provides a dedicated conversational workspace with visual feedback connected to assistant activity.

### Ambient Intelligence

The active conversation uses layered radial gradients and slow ambient motion.

Visual intensity changes according to the assistant's processing state.

The animation system uses:

- React Native Reanimated shared values.
- React Native SVG radial gradients.
- Focus-aware animation lifecycle management.
- Animation cancellation during cleanup.
- Reduced-motion support.
- Theme-dependent visual intensity.
- Reactive assistant avatar.

Animations are designed to support the interaction without competing with conversation content.

### Native Interaction

The chat interface includes:

- Multiline message input.
- Native keyboard avoidance.
- Processing indicators.
- Request cancellation when closing the conversation.
- Manual retry for failed responses.
- Authentication error handling.
- Incomplete response handling.
- Dark and light theme adaptation.

### Response Delivery

The mobile application communicates with the backend using authenticated Server-Sent Events.

The provider response is buffered and validated before delivery.

SSE is used as the response transport, but the current architecture does not expose unvalidated token-by-token generation to the user.

This introduces additional time before the first visible response in exchange for application-level output validation.

## Backend REST API

Built with Node.js, Express, and TypeScript, backed by PostgreSQL.

### Core Responsibilities

- Recipe and food management.
- User profile management.
- Authentication and authorization.
- Nutritional calculations.
- Recipe ingredient relationships.
- AI request validation.
- Conversation orchestration.
- Safety policy evaluation.
- Language model execution.
- Response validation and delivery.

### Infrastructure

- Prisma ORM for database access.
- Supabase PostgreSQL.
- Supabase authentication.
- Trusted application metadata for administrative authorization.
- Protected API routes.
- CORS configuration.
- Health-check endpoint.

## Administration Panel

A dedicated React application for managing nutritional content.

### Recipe Management

- Recipe listing and search.
- Recipe creation, editing, and deletion.
- Published and unpublished status.
- Premium recipe classification.
- Dynamic ingredient selection.
- Nutritional calculations during editing.
- Preparation-step management.
- Recipe images and metadata.

### Food Database Management

- Food listing and search.
- Food creation, editing, and deletion.
- Serbian and English food names.
- Food categories and icons.
- Nutritional values per 100 g.
- Ingredient relationships with recipes.

### Access Control

- Supabase authentication.
- Protected administration routes.
- Administrative role verification.
- Authenticated backend requests.

## Technology Stack

| Layer | Technologies |
|---|---|
| Mobile | Expo, React Native, TypeScript |
| Mobile navigation | Expo Router |
| Mobile styling | NativeWind |
| Mobile animation | React Native Reanimated |
| Vector graphics | React Native SVG |
| Keyboard management | React Native Keyboard Controller |
| Mobile distribution | Expo Application Services |
| Administration | React, Vite, TypeScript |
| Admin navigation | React Router DOM |
| Admin styling | Tailwind CSS |
| Backend | Node.js 22, Express, TypeScript |
| ORM | Prisma |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth, JWT |
| Localization | i18n-js |
| Local session storage | Expo SQLite |
| Realtime compatibility | ws |
| AI orchestration | Custom TypeScript engine |
| LLM integration | OpenAI-compatible provider interface |
| AI transport | Server-Sent Events |
| Automated testing | Node.js built-in test runner |
| Deployment | cPanel, Node.js application hosting |

## System Architecture

```mermaid
flowchart TD
    M[Mobile Application]
    A[Administration Panel]
    S[Supabase Auth]
    B[Express Backend API]
    P[Prisma ORM]
    D[(PostgreSQL)]
    E[AI Orchestration Engine]
    G[Safety and Response Policies]
    L[Language Model Provider]

    M -->|Authentication| S
    A -->|Authentication| S

    M -->|REST API and SSE| B
    A -->|REST API| B

    B -->|Token Verification| S
    B --> P
    P --> D

    B --> E
    E --> G
    E --> L
    L --> E
```

The mobile application and administration panel consume the backend API for application data.

Supabase Auth provides shared authentication infrastructure, while the backend validates authenticated requests and enforces administrative permissions.

Database access, AI orchestration, and external provider communication remain backend responsibilities.

## Repository Structure

```text
nutrition-app/
├── mobile/
│   ├── app/
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── lib/
│   ├── locales/
│   └── theme/
│
├── backend/
│   ├── prisma/
│   └── src/
│       ├── ai/
│       │   └── tests/
│       ├── lib/
│       ├── middleware/
│       ├── routes/
│       ├── scripts/
│       └── index.ts
│
├── admin/
│   └── src/
│
└── README.md
```

The repository uses separate application directories with independent dependencies and build configurations.

## Database Design

The Prisma schema includes the following core domain models.

### User

Stores application-level profile and nutrition preferences.

- Identity linked to Supabase Auth.
- Name and email.
- Birth year and gender.
- Height, weight, and target weight.
- Activity level.
- Nutrition goals.
- Dietary preferences.
- Allergies and disliked foods.
- Onboarding completion state.

### Food

Stores food composition data.

- Serbian and English names.
- Food category and icon.
- Calories.
- Protein, carbohydrates, and fats.
- Fiber and sugar.

Nutritional values are maintained per 100 g.

### Recipe

Stores recipe metadata and nutritional summaries.

- Title and description.
- Image URL.
- Meal type and dietary type.
- Difficulty and preparation time.
- Serving count.
- Calories and macronutrients.
- Premium and publication status.

### RecipeIngredient

Connects recipes to food items.

- Recipe relationship.
- Food relationship.
- Ingredient quantity.
- Measurement unit.

### RecipeStep

Stores ordered recipe preparation instructions.

- Recipe relationship.
- Step description.
- Display order.

Prisma migrations are used to manage database schema changes.

## Nutritional Calculation Engine

The backend calculates recipe nutrition from individual ingredients rather than relying exclusively on manually entered recipe totals.

Calculations consider:

- Nutritional values of each food item.
- Ingredient quantities.
- Supported measurement units.
- Combined nutritional contribution.
- Resulting recipe calories and macronutrients.

The administration panel displays nutritional estimates dynamically as ingredients are added or modified.

The mobile application calculates estimated daily energy requirements from user profile information using BMR and TDEE formulas.

These calculations are estimates and depend on the accuracy of food composition data, measurement conversions, and user-provided information.

Energy requirements and weight-related calculations are not substitutes for individualized professional assessment.

## Authentication and Authorization

The platform uses Supabase Auth for account management and authenticated API communication.

- Email and password authentication.
- Persistent application sessions.
- Protected mobile navigation.
- Protected administration routes.
- Backend authentication middleware.
- Administrative role verification.
- Authenticated user-profile operations.
- Authenticated AI conversation requests.

Administrative permissions are derived from trusted application metadata rather than user-editable profile metadata.

Provider credentials, database connection strings, and privileged authentication credentials remain server-side.

## API Reference

Base URL: `https://api.zencodelab.dev`

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health and food database status |
| GET | `/recipes` | List recipes |
| GET | `/recipes/:id` | Retrieve recipe details |
| GET | `/foods` | List food items |
| GET | `/foods/search?q=` | Search food items |
| GET | `/foods/:id` | Retrieve food details |

Recipe listing supports filters such as `mealType`, `dietType`, and `premium`.

### Authenticated Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/profile` | Retrieve the authenticated user's profile |
| PUT | `/profile` | Update the authenticated user's profile |
| GET | `/recipes/suggestions` | Retrieve recipe suggestions |
| POST | `/ai/chat` | Execute an AI conversation request |
| GET | `/ai/config` | Retrieve AI language and transport configuration |
| POST | `/notifications/devices` | Register an Expo push token for the authenticated user |
| DELETE | `/notifications/devices/:token` | Remove an Expo push token |
| GET | `/notifications/preferences` | Retrieve notification preferences |
| PUT | `/notifications/preferences` | Update a notification preference |

### Administrative Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/recipes` | Create a recipe |
| PUT | `/recipes/:id` | Update a recipe |
| DELETE | `/recipes/:id` | Delete a recipe |
| POST | `/foods` | Create a food item |
| PUT | `/foods/:id` | Update a food item |
| DELETE | `/foods/:id` | Delete a food item |
| GET | `/admin/test` | Verify administrative access |

Protected requests require an access token obtained from the Supabase authentication session.

```http
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
```

### AI Conversation Endpoint

```http
POST /ai/chat
Content-Type: application/json
Accept: text/event-stream
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
```

Example request:

```json
{
  "message": "What can I prepare with eggs and zucchini?",
  "lang": "en",
  "history": []
}
```

The endpoint supports:

- Serbian and English language selection.
- Messages of up to 1,000 characters.
- Bounded conversation history of up to 12 messages.
- Request validation.
- Authenticated execution.
- Rate and concurrency control.
- Deterministic and language model execution paths.
- Validated SSE responses.

Illustrative successful response:

```text
data: {"delta":"You could prepare a zucchini and egg omelette."}

data: {"sources":[]}

data: {"done":true}
```

The client also handles authentication failures, request failures, incomplete responses, and provider unavailability.

## Design System

The mobile interface uses centralized design tokens with separate dark and light palettes.

### Dark Theme

| Token | Value |
|---|---|
| Primary accent | `#B3FF47` |
| Background | `#0D0D0D` |
| Surface | `#1A1A1A` |
| Primary text | `#FFFFFF` |
| Secondary text | `#A0A0A0` |
| Borders | `#2A2A2A` |

### Light Theme

| Token | Value |
|---|---|
| Primary accent | `#558B2F` |
| Background | `#FFFFFF` |
| Surface | `#F5F5F5` |
| Primary text | `#0D0D0D` |
| Secondary text | `#6B6B6B` |
| Borders | `#E0E0E0` |

The visual system emphasizes readability, consistent interaction patterns, and clear presentation of nutritional information.

AI-specific visual feedback extends the existing design system rather than introducing a separate application theme.

## Automated Testing

The AI engine includes a dedicated automated test suite using the Node.js built-in test runner.

### Test Coverage Areas

- Input normalization.
- Language handling.
- Conversation mode classification.
- Conversation context reconstruction.
- Food preference extraction.
- Ingredient exclusion and restoration.
- Nutrition-related risk assessment.
- Fitness-related risk assessment.
- Medical-risk classification.
- Weight-safety policies.
- Prompt and instruction composition.
- Execution planning.
- Deterministic responses.
- Provider retry behavior.
- Response buffering.
- Response validation.
- Controlled fallback responses.
- Contextual safety across conversation turns.
- Structured profile sanitization.
- Profile data minimization.
- Provider-facing context composition.
- Profile-aware orchestration and safety integration.
- Context separation across sequential requests.

### Verified Test Baseline

| Metric | Result |
|---|---:|
| Automated tests | 912 |
| Passed | 912 |
| Failed | 0 |

Verified on December 16, 2026: 912 passed, 0 failed, 0 skipped.

The test suite validates defined software behavior. It does not establish comprehensive real-world reliability, clinical effectiveness, or complete safety coverage.

### Run Backend Tests

From the repository root:

```bash
cd backend
npm run build && node --test dist/ai/tests/*.test.js
```

### Validate Mobile TypeScript

From the repository root:

```bash
cd mobile
npx tsc --noEmit
```

### Manual Integration Testing

The development workflow includes testing conversational behavior through the AI development runner and the mobile application.

Manual evaluation covers:

- Practical nutrition conversations.
- Contextual follow-up requests.
- Ingredient-based recipe adaptation.
- Sensitive conversation handling.
- Provider failure recovery.
- Native Android chat interactions.
- Keyboard behavior.
- Theme adaptation.
- Profile updates.

Extended end-to-end integration testing remains part of release preparation.

## Engineering Decisions and Trade-offs

| Decision | Rationale and limitation |
|---|---|
| Custom AI orchestration | Keeps application-specific behavior outside the provider implementation |
| Provider abstraction | Reduces coupling to a particular language model; compatibility still requires testing |
| Deterministic execution | Provides controlled responses for recognized situations; classification remains pattern-dependent |
| Buffered response validation | Avoids delivering unchecked partial output; increases time before the first visible response |
| Bounded conversation history | Limits request size and context growth; older information may be lost |
| Process-local rate limiting | Avoids additional infrastructure dependencies; does not provide distributed enforcement |
| Profile data minimization | Separates internal safety data from selected provider-facing attributes |
| Feature-flagged personalization | Provides operational control over profile-aware AI execution |
| User-scoped local storage | Separates local data by authenticated user ID; does not replace server-side authorization |
| Backend-owned provider credentials | Prevents direct exposure of privileged provider credentials to mobile clients |
| Focus-aware animation | Reduces unnecessary animation activity when the chat screen is inactive |
| Separate application layers | Allows mobile, backend, and administration functionality to evolve independently |

## Deployment

### Backend API

Production environment: [api.zencodelab.dev](https://api.zencodelab.dev)

- Node.js application hosting through cPanel.
- TypeScript compiled into production JavaScript.
- Production dependencies installed on the hosting server.
- Prisma Client generated for the target server environment.
- Server-side environment configuration.
- Application restart following deployment.

The Prisma deployment configuration accounts for native development and Linux OpenSSL engine compatibility.

### Administration Panel

Production environment: [admin.zencodelab.dev](https://admin.zencodelab.dev)

- Production build generated through Vite.
- Static assets generated in the `dist/` directory.
- Deployment to the administration subdomain.

### Database and Authentication

- Supabase Cloud hosts PostgreSQL.
- Supabase Auth handles authentication.
- Prisma manages database access and schema migrations.

### Mobile Application

Android builds are managed through Expo Application Services.

| Build profile | Purpose |
|---|---|
| Development | Native development and debugging |
| Preview | Standalone APK for internal testing |
| Beta | Standalone APK for controlled closed beta distribution |
| Production | Android App Bundle for store distribution |

Development builds support native testing with the Expo development server.

Preview builds run independently of the local development server and are intended for internal evaluation.

The beta build uses a dedicated EAS Update channel.

Closed beta membership features are available without payment during the evaluation period. Membership simulation is client-side and does not represent server-enforced subscription entitlements.

Public Google Play distribution remains pending.

## Local Development

### Prerequisites

- Node.js 22.
- npm.
- Supabase project.
- Expo-compatible development environment.
- Appropriate environment configuration.
- Access to a configured language model provider for AI generation testing.

### Backend

```bash
cd backend
npm install
npx prisma generate
npm run dev
```

Apply database migrations only against the intended database environment:

```bash
npx prisma migrate deploy
```

Create a production build:

```bash
npm run build
```

### Administration Panel

```bash
cd admin
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

### Mobile Application

```bash
cd mobile
npm install
npx expo start --dev-client
```

### Android Preview Build

```bash
eas build --platform android --profile preview
```

### Android Production Build

```bash
eas build --platform android --profile production
```

Production distribution requires completion of the applicable release, privacy, security, and store compliance checks.

## Environment Configuration

Environment variables are configured independently for the backend, mobile application, and administration panel.

### Backend Configuration

Representative configuration:

```dotenv
DATABASE_URL=
DIRECT_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
PORT=
```

The exact configuration depends on the Prisma datasource, authentication implementation, and deployment environment.

### AI Provider Configuration

```dotenv
LLM_PROVIDER=
LLM_BASE_URL=
LLM_API_KEY=
LLM_MODEL=
```

Language model credentials must remain on the backend.

### Mobile and Administration Configuration

Client applications require the appropriate:

- Public Supabase project URL.
- Client-safe Supabase authentication key.
- Backend API URL.

Privileged database and provider credentials must never be included in client-side configuration.

## Security and Privacy

The application follows a separation between public client configuration and privileged server-side configuration.

Key considerations include:

- Authenticated access to protected resources.
- Server-side administrative authorization.
- Input validation.
- Bounded AI requests.
- Request timeouts and cancellation.
- Process-local rate and concurrency limits.
- Controlled AI error responses.
- Server-side provider credentials.
- Database access through the backend.

AI conversation messages and relevant history may be transmitted to the configured external language model provider.

When profile personalization is enabled, selected structured profile attributes may be transmitted to the configured external language model provider.

Direct identifiers and exact body measurements are excluded from the structured provider-facing profile. Conversation messages may independently contain personal information.

Local favorites, meal plans, and simulated membership state are scoped to the authenticated user ID. Extended cross-account testing remains part of release validation.

Provider data-processing terms, retention policies, privacy disclosures, and applicable health-related requirements must be reviewed before public distribution.

The current architecture should not be interpreted as a certification of regulatory compliance or clinical safety.

## Project Status

### Implemented

- [x] Full-stack nutrition platform
- [x] Expo and React Native mobile application
- [x] Multi-step nutrition onboarding
- [x] Daily energy and macronutrient estimates
- [x] Recipe discovery and meal planning
- [x] Food composition database
- [x] Dynamic portion calculations
- [x] Supabase authentication and persistent sessions
- [x] Editable user profile
- [x] Backend REST API
- [x] PostgreSQL and Prisma integration
- [x] Production administration dashboard
- [x] Role-based administrative authorization
- [x] Automatic recipe nutrition calculations
- [x] Serbian and English localization
- [x] Dark and light themes
- [x] Custom AI orchestration engine
- [x] Conversation mode classification
- [x] Context reconstruction from conversation history
- [x] Explicit food preference extraction
- [x] Ingredient exclusion and restoration
- [x] Nutrition and fitness risk assessment
- [x] Medical-risk classification
- [x] Deterministic safety responses
- [x] Response validation and controlled fallbacks
- [x] Configurable language model integration
- [x] Provider retry and cancellation handling
- [x] Authenticated SSE chat endpoint
- [x] Ambient Intelligence chat interface
- [x] Native Android development build
- [x] Automated AI engine test baseline
- [x] Transactional push notifications
- [x] Production AI backend integration
- [x] Feature-flagged AI profile personalization
- [x] Structured profile sanitization
- [x] Email-based OTP password recovery
- [x] Authenticated password changes
- [x] User-scoped local storage
- [x] Dedicated EAS beta profile
- [x] OTA update infrastructure
- [x] Client-side membership simulation

### In Progress

- [ ] Closed beta distribution and tester feedback
- [ ] Extended end-to-end integration testing
- [ ] Persistent server-owned conversation context
- [ ] Server-owned conversation risk state
- [ ] Extended personalization and privacy validation
- [ ] External provider data-processing review
- [ ] Release security and privacy validation
- [ ] Google Play release preparation

### Planned

- [ ] Further food database expansion
- [ ] Additional recipe and meal-planning improvements
- [ ] Digital product payment integration
- [ ] Server-enforced subscription entitlements
- [ ] Administrative membership management
- [ ] Administrative push notification campaigns
- [ ] Continued conversation-quality evaluation
- [ ] Expanded safety evaluation
- [ ] Distributed rate limiting if required by deployment scale

## Project Goals

The project aims to provide a maintainable nutrition platform with a clear separation of concerns between mobile presentation, backend business logic, data persistence, administrative content management, and AI execution.

The AI architecture is designed to evolve independently of individual language model providers while retaining application-level control over conversation behavior and response policies.

Future development focuses on persistent conversation context, privacy-aware personalization, operational reliability, and continued evaluation of AI behavior.

---

## Development

**Marija Dogandžić — ZenCode**

Full-Stack Development · Software Architecture · Backend Engineering · AI Orchestration

[Portfolio](https://zencodelab.dev/) · [GitHub](https://github.com/MajaMica)
