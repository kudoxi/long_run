# Project Name

Brief description of the project.

## Quick Start

```bash
npm install
npm run dev
```

## Project Structure

```
.
├── .agent/              # Agent working directory
│   ├── feature_list.json
│   ├── progress.md
│   └── init.sh
├── src/                 # Source code
├── tests/               # Test files
├── public/              # Static assets
└── README.md
```

## Development

### Run Development Server
```bash
npm run dev
```

### Run Tests
```bash
npm test
```

### Run E2E Tests
```bash
npm run test:e2e
```

## Agent Workflow

This project uses the long-running-coder agent system:

1. Each session starts by reading `.agent/progress.md`
2. Pick one feature from `.agent/feature_list.json`
3. Implement, test, and commit
4. Update progress before session ends
