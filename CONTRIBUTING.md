# Contributing to BIbuddy

Thanks for your interest in contributing! Here's how to get started.

## Ways to Contribute

- **Bug reports** — Found something broken? Open an issue.
- **Feature requests** — Have an idea? We'd love to hear it.
- **Code contributions** — Fix bugs, add features, improve docs.
- **Documentation** — Help make the docs clearer.

## Development Setup

1. Fork the repo
2. Clone your fork:
   ```bash
   git clone https://github.com/amaanalikhan5/BIbuddy.git
   cd BIbuddy
   ```
3. Install dependencies:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
4. Copy environment files:
   ```bash
   cp backend/.env.example backend/.env
   # Fill in your API keys
   ```
5. Start development:
   ```bash
   # Terminal 1
   cd backend && npm run dev
   
   # Terminal 2
   cd frontend && npm run dev
   ```

## Making Changes

1. Create a branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes

3. Test your changes:
   ```bash
   # Backend
   cd backend && npm test
   
   # Frontend
   cd frontend && npm run lint
   ```

4. Commit with a clear message:
   ```bash
   git commit -m "Add support for custom AI providers"
   ```

5. Push and open a PR:
   ```bash
   git push origin feature/your-feature-name
   ```

## Code Style

- **TypeScript** — Use strict mode, avoid `any`
- **React** — Functional components with hooks
- **Formatting** — We use Prettier defaults
- **Naming** — Descriptive names, camelCase for variables, PascalCase for components

## Pull Request Guidelines

- Keep PRs focused — one feature or fix per PR
- Update docs if you change behavior
- Add tests for new functionality
- Make sure CI passes

## Commit Messages

Use clear, descriptive commit messages:

```
Good:
- "Add streaming support for insights"
- "Fix token refresh when embed expires"
- "Update setup docs for Azure AD"

Not great:
- "Fix bug"
- "Update stuff"
- "WIP"
```

## Questions?

Open an issue or start a discussion. We're happy to help!
