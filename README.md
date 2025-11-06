# Solana Token Launchpad

> A small React + TypeScript + Vite app demonstrating a minimal Solana token "launchpad" — create a SPL Token (using TOKEN_2022) and mint an initial supply to your associated token account on Devnet.

This repository contains a lightweight UI that connects to a Solana wallet (Phantom) and runs the on-chain instructions to create a token mint, initialize metadata (metadata pointer), create an associated token account, and mint an initial supply.

## Table of contents
- About
- Features
- Quick start
  - Requirements
  - Install
  - Run (development)
- How it works (high level)
- Important files and structure
- Environment / configuration notes
- Security & best practices
- Troubleshooting
- Contributing
- License

## About

This project is a small developer-focused demo showing how to create a new SPL token programmatically from a web UI using Solana's web3 tooling and the `@solana/spl-token` and `@solana/spl-token-metadata` libraries.

It uses React + TypeScript + Vite for the front-end and the official Solana wallet adapters to connect to a wallet (Phantom by default).

## Features

- Connect your Phantom wallet (via Wallet Adapter UI).
- Create a new token mint on Solana (uses TOKEN_2022 program id where applicable).
- Initialize basic metadata via a metadata pointer.
- Create an associated token account for the connected wallet.
- Mint an initial supply to the associated token account.

## Quick start

### Requirements

- Node.js (16+ recommended; match your environment. This repo uses Vite + TypeScript.)
- npm (or yarn/pnpm)
- A Solana wallet extension (Phantom recommended) and an account with some Devnet SOL for fees.

> Note: The app is preconfigured to use an Alchemy Devnet endpoint in `src/App.tsx`. You should replace that endpoint with your own RPC provider or a public Devnet endpoint if you prefer.

### Install

Clone the repo and install dependencies:

```bash
npm install
```

### Run (development)

Start the dev server and open the app in your browser:

```bash
npm run dev
```

Then open http://localhost:5173 (Vite default port) if it doesn't open automatically.

### Build for production

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## How it works (high level)

The UI (in `src/tokenLaunchpad.tsx`) collects these fields from the user:

- Token name
- Token symbol
- Image URI (metadata pointer)
- Initial supply

When the user submits the form the app performs these steps:

1. Generate a new Keypair to act as the token mint.
2. Compute required rent-exempt lamports for the token account and metadata using helper functions from `@solana/spl-token` and `@solana/spl-token-metadata`.
3. Create a transaction that: creates the mint account (SystemProgram.createAccount), initializes the mint (createInitializeMintInstruction), initializes the metadata pointer (createInitializeMetadataPointerInstruction and createInitializeInstruction), and signs and sends it via the connected wallet.
4. Create the associated token account for the connected wallet and mint the user-specified initial supply to it.

The implementation uses the TOKEN_2022 constants and helper functions (e.g., `getMintLen`, `pack`, `createMintToInstruction`, and `createAssociatedTokenAccountInstruction`).

## Important files and structure

- `package.json` — scripts and dependencies (dev and production).
- `index.html` — root HTML.
- `src/main.tsx` — React entry (Vite).
- `src/App.tsx` — Application wiring: ConnectionProvider, WalletProvider, Phantom adapter and uses `TokenLauchpad` component.
- `src/tokenLaunchpad.tsx` — Main form and token creation logic (with SPL Token & metadata calls).
- `src/App.css`, `src/index.css` — styles.

## Environment / configuration notes

- RPC endpoint: `src/App.tsx` currently sets the ConnectionProvider endpoint to an Alchemy Devnet URL. Replace this with your own RPC URL or an environment-based URL before deploying or testing in a different environment.

- Wallets: The app currently uses `PhantomWalletAdapter` by default. If you want to enable additional wallets, add them to the `wallets` array in `src/App.tsx`.

- Token program: The code uses `TOKEN_2022_PROGRAM_ID` from `@solana/spl-token` and related helper functions. This demo is aimed at developers learning token creation; production tokens and metadata may require more robust handling.

## Security & best practices

- DO NOT use this demo directly on Mainnet without an audit and careful review.
- Never put private keys, secrets, or API keys directly in repository files.
- Consider using a server-side signing or relay for production workflows if you need secure minting by an authority.
- Be cautious with RPC endpoints and rate limits. Use your own provider or a managed service for production.

## Troubleshooting

- Wallet not detected: ensure Phantom is installed and enabled for the site, then reload.
- Transaction failures: check that the connected wallet has enough SOL for rent and fees (Devnet faucet can provide test SOL).
- RPC issues: replace the Alchemy endpoint with another Devnet RPC (for example, https://api.devnet.solana.com) if you see connectivity issues.

If transactions silently fail, open the browser console to inspect errors logged by the app.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make changes and run the app locally to verify functionality.
4. Open a pull request with a clear description of the change.

Small, well-scoped PRs are preferred. If you add features that change on-chain behaviour, include tests and notes on how to verify them on Devnet.

## License

This project is licensed under the MIT License — see the `LICENSE` file for details.

---

If you want, I can also:

- add a small CONTRIBUTING.md with development checks,
- add environment variable support for the RPC endpoint (recommended), or
- add a minimal demo GIF/screenshot and a `docs/` page with annotated code.

Tell me which of those you'd like next.
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
