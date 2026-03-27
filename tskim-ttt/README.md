## Getting Started

Install dependencies and run the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

Create `.env.local` from `.env.example`.

```bash
cp .env.example .env.local
```

Use these variable names locally and in CI:

```bash
COINALYZE_API_KEY=...
BITGET_API_KEY=...
BITGET_SECRET=...
```

`.env.local` is ignored by git and should not be committed.

## GitHub Actions Secrets

The workflow at `.github/workflows/ci.yml` reads the same values from GitHub repository secrets.

Add these in `GitHub > Settings > Secrets and variables > Actions`:

- `COINALYZE_API_KEY`
- `BITGET_API_KEY`
- `BITGET_SECRET`

Once added, every push to `main` and every pull request will run lint and build with those environment variables available.

## Notes

- Current code only calls Bitget public candle endpoints, so these secrets are prepared for CI/runtime consistency rather than being required by the current page implementation.
- If you later add private Bitget or Coinalyze requests, keep using the same environment variable names.
