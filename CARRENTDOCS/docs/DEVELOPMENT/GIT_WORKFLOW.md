# Git Workflow - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📋 Git Flow Strategy

CARRENT menggunakan **Git Flow** untuk version control dengan branch strategy yang jelas.

---

## 🌳 Branch Structure

```
main (production)
  │
  ├─ release/v1.0.0 (release branches)
  │  │
  │  └─ hotfix/bug-name (production fixes)
  │
develop (staging)
  │
  ├─ feature/feature-name
  ├─ feature/another-feature
  ├─ bugfix/bug-name
  └─ chore/task-name
```

---

## 📝 Branch Naming

### Feature Branches

```bash
feature/vehicle-listing        # New feature
feature/booking-payment-integration

# Naming: feature/short-description
```

### Bug Fix Branches

```bash
bugfix/login-error             # Bug in development
hotfix/payment-crash           # Bug in production

# Naming: bugfix/ or hotfix/short-description
```

### Chore Branches

```bash
chore/update-dependencies      # Dependencies, docs
chore/refactor-api

# Naming: chore/short-description
```

---

## 🔄 Development Workflow

### 1. Create Feature Branch

```bash
# Update develop branch
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/vehicle-search

# Or track remote
git checkout --track origin/feature/vehicle-search
```

### 2. Make Changes

```bash
# Edit files
nano src/pages/vehicles/index.tsx

# Stage changes
git add src/pages/vehicles/index.tsx

# Or stage all
git add .

# Commit with clear message
git commit -m "feat: add vehicle search filter"
```

### 3. Commit Messages

Format: `<type>: <description>`

```bash
# Examples:
git commit -m "feat: add vehicle search functionality"
git commit -m "fix: resolve booking date validation bug"
git commit -m "docs: update API documentation"
git commit -m "style: format code with Prettier"
git commit -m "test: add unit tests for payment service"
git commit -m "refactor: simplify booking logic"
git commit -m "chore: update dependencies"
```

**Types**:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting, missing semi-colons)
- `test`: Add tests
- `refactor`: Code refactor
- `chore`: Maintenance

### 4. Push to Remote

```bash
# First push
git push -u origin feature/vehicle-search

# Subsequent pushes
git push
```

### 5. Create Pull Request

On GitHub/GitLab:

1. Click "Create Pull Request"
2. Set title (same as commit message)
3. Add description:

   ```
   ## What
   Add search filter to vehicle listing

   ## Why
   Users need to filter vehicles by type and price

   ## How
   - Added SearchFilter component
   - Updated vehicles API to accept filters
   - Added tests for filter logic

   Closes #123
   ```

### 6. Code Review

Reviewers:

- ✅ Check code quality
- ✅ Run tests locally
- ✅ Test functionality
- ✅ Approve or request changes

### 7. Merge

```bash
# Option 1: Squash commits (recommended for features)
git checkout develop
git pull origin develop
git merge --squash feature/vehicle-search
git commit -m "feat: add vehicle search functionality"
git push origin develop

# Option 2: Merge commit (for releases)
git merge --no-ff feature/vehicle-search

# Option 3: Rebase (for clean history)
git rebase develop
```

---

## 📊 Example Workflow

```bash
# 1. Start feature
git checkout develop
git pull origin develop
git checkout -b feature/add-ratings

# 2. Make changes
# ... edit files ...
git add .
git commit -m "feat: add review and rating system"
git commit -m "test: add rating component tests"

# 3. Push
git push -u origin feature/add-ratings

# 4. Create PR on GitHub
# (someone reviews and approves)

# 5. Merge to develop
git checkout develop
git pull origin develop
git merge --squash feature/add-ratings
git commit -m "feat: add review and rating system"
git push origin develop

# 6. Delete feature branch
git branch -d feature/add-ratings
git push origin --delete feature/add-ratings
```

---

## 🚀 Release Process

### Create Release Branch

```bash
# When ready to release
git checkout -b release/v1.0.0

# Update version in package.json
npm version 1.0.0

# Commit
git commit -m "chore: bump version to 1.0.0"
git push -u origin release/v1.0.0
```

### Merge to Main

```bash
# On GitHub:
# 1. Create PR from release/v1.0.0 to main
# 2. Get approval
# 3. Merge with commit message

git checkout main
git pull origin main
git merge --no-ff release/v1.0.0

# Tag release
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin main --tags

# Merge back to develop
git checkout develop
git merge release/v1.0.0
git push origin develop
```

---

## 🚨 Hotfix Process

### For Production Bugs

```bash
# Create hotfix branch from main
git checkout -b hotfix/payment-crash

# Make fix
# ... edit files ...
git add .
git commit -m "fix: resolve payment crash on mobile"

# Push and create PR to main
git push -u origin hotfix/payment-crash

# After approval and merge to main:
# Tag version
git tag -a v1.0.1 -m "Hotfix version 1.0.1"

# Merge back to develop
git checkout develop
git merge hotfix/payment-crash
git push origin develop
```

---

## ✅ Best Practices

### Do ✅

```bash
# Small, focused commits
git commit -m "fix: correct date validation in booking"

# Descriptive branch names
git checkout -b feature/user-profile-settings

# Pull before pushing
git pull before git push

# Use meaningful messages
git commit -m "feat: add SMS notifications for bookings"

# Keep branches up to date
git fetch origin
git rebase origin/develop
```

### Don't ❌

```bash
# Vague messages
git commit -m "update stuff"
git commit -m "fix bug"

# Long-lived branches
# (merge within 1-2 days)

# Force push to shared branches
git push --force origin develop  # ❌ NEVER!

# Merge without reviewing
git merge without PR

# Commit directly to main/develop
# Always use feature branches
```

---

## 🔍 Useful Commands

```bash
# Check branch status
git status

# See commit history
git log --oneline --graph --decorate --all

# See changes
git diff

# Undo changes
git checkout -- src/file.tsx

# Undo commit (keep changes)
git reset --soft HEAD~1

# Undo commit (discard changes)
git reset --hard HEAD~1

# Stash changes temporarily
git stash
git stash pop

# Cherry-pick specific commit
git cherry-pick abc123

# Find commit that broke something
git bisect start
```

---

## 📚 Related Documentation

- [CODING_STANDARDS.md](CODING_STANDARDS.md) - Code standards
- [CODE_REVIEW.md](CODE_REVIEW.md) - Review guidelines

---

**Always follow the workflow for consistent, clean code history!**
