# Flutter Project Structure

This directory follows a Clean Architecture Layered pattern.

## Folder Responsibilities:
- core/: Application-wide foundations (Constants, Themes, Shared Widgets). NEVER place feature logic here.
- config/: Environment specific variables and configuration.
- models/: Data transfer objects (Requests, Responses, Entities). NEVER place UI here.
- services/: External integrations (Dio client, Interceptors, Secure Storage).
- epositories/: Data access logic (wraps services and maps to models). NEVER access UI context here.
- providers/: State management (Riverpod). Mediates between UI and Repositories.
- screens/: Full-page UI widgets.
- widgets/: Reusable, feature-specific UI components.
- outes/: Routing and navigation configuration.
- utils/: Pure functions, formatters, and validators.
