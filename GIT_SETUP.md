# Git Setup Guide for Bestway Realty

## Initialize Git Repository

```bash
# Initialize git repository
git init

# Add the main folders and files
git add backend/
git add frontend/
git add scripts/
git add package.json
git add package-lock.json
git add README.md
git add SETUP_INSTRUCTIONS.md
git add GIT_SETUP.md

# Create .gitignore file
echo "# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Firebase
serviceAccountKey.json
serviceAccountKey.json.json

# Build outputs
build/
dist/

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
node_modules/
jspm_packages/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db" > .gitignore

# Add .gitignore
git add .gitignore

# Make initial commit
git commit -m "Initial commit: Bestway Realty application"

# Add remote repository (replace with your actual repository URL)
git remote add origin <your-repository-url>

# Push to remote
git push -u origin main
```

## What Gets Uploaded:

### ✅ **Included:**

- `backend/` - Complete backend code
- `frontend/` - Complete frontend code
- `scripts/` - Utility scripts
- `package.json` files
- `README.md`
- `SETUP_INSTRUCTIONS.md`
- `.gitignore`

### ❌ **Excluded:**

- `node_modules/` (will be installed via npm)
- `.env` files (sensitive data)
- `serviceAccountKey.json.json` (Firebase credentials)
- Build folders
- Log files

## After Downloading on Another PC:

1. Clone the repository
2. Run `npm install` in both `backend/` and `frontend/` folders
3. Create `.env` file in `backend/` folder
4. Follow the `SETUP_INSTRUCTIONS.md` guide
