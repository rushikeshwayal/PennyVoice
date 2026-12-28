# PennyVoice Architecture

## Architecture style

PennyVoice uses a feature-based architecture with shared application layers. Keep related UI,
hooks, types, and feature-specific logic together. Keep cross-feature infrastructure in shared
folders.

## Project structure

```text
app/                         # Expo Router routes and navigation layouts
  (tabs)/
  expense/
src/
  features/
    expenses/
      components/
      hooks/
      services/
      types/
      utils/
    voice/
      components/
      services/
      types/
      utils/
    analytics/
    settings/
  components/
    ui/                      # Shared, feature-agnostic UI components
  services/
    storage/
    export/
  theme/
  constants/
  hooks/                     # Cross-feature React hooks only
  types/                     # Types shared by multiple features
  utils/                     # Generic, feature-agnostic helpers
assets/
  fonts/
  images/
  icons/
```

Create directories when the first real file is added; do not create empty placeholder
directories for future work.

## Dependency direction

- Route files in `app/` compose screens and navigation; they should not implement business rules.
- Feature code may depend on shared UI, domain types, and shared infrastructure.
- Shared components must not import from a specific feature.
- Storage and export infrastructure must not depend on React components.
- Avoid circular dependencies and unnecessary service/use-case abstractions.

## Feature ownership

- Expense-specific components, hooks, types, and logic belong in
  `src/features/expenses/`.
- Voice capture and parsing belong in `src/features/voice/`.
- Cross-feature storage and export mechanisms belong in `src/services/`.
- Shared design tokens belong in `src/theme/`.

## Engineering principles

- TypeScript strict mode; avoid explicit `any`.
- Prefer small, focused functions and components.
- Keep business logic outside React components.
- Validate external input and persisted data at boundaries.
- Keep the app offline-first; do not introduce a backend for v1.
- Do not represent sample or placeholder financial values as real user data.
