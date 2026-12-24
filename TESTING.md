# Frontend validation

The frontend already provides ESLint and Vite build commands. Run these checks
from the frontend repository root after installing the locked dependencies:

```bash
npm ci
npm run lint
npm run build
```

For a single repeatable release gate, use:

```bash
npm run check
```

This phase adds no new frontend test framework or runtime dependencies. UI
behavior tests will be introduced alongside the workflow fixes in later patches.
