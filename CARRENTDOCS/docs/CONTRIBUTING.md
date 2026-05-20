# Contributing Guidelines - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🤝 Welcome Contributors!

We're excited to have you contribute to CARRENT! This guide will help you get started.

### What We Accept

- ✅ Bug fixes
- ✅ Feature implementations
- ✅ Documentation improvements
- ✅ Performance optimizations
- ✅ Test improvements
- ✅ UI/UX enhancements

### What We Don't Accept

- ❌ Breaking changes without discussion
- ❌ Major refactors without approval
- ❌ Unstyled code not following standards
- ❌ PRs without tests
- ❌ PRs without documentation

---

## 🚀 Getting Started

### 1. Fork the Repository

```bash
# Go to GitHub: https://github.com/carrent/carrent
# Click "Fork" button
```

### 2. Clone Your Fork

```bash
git clone https://github.com/YOUR_USERNAME/carrent.git
cd carrent
```

### 3. Add Upstream Remote

```bash
git remote add upstream https://github.com/carrent/carrent.git
```

### 4. Create Development Branch

```bash
git checkout -b feature/your-feature-name
# OR
git checkout -b bugfix/your-bug-fix
```

### 5. Install Dependencies

```bash
npm install
npm run setup  # Setup database
```

### 6. Start Development

```bash
npm run dev
```

---

## 📝 Commit Guidelines

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation
- **style**: Formatting (no code change)
- **refactor**: Code restructuring
- **test**: Test additions/changes
- **chore**: Build process, dependencies

### Scope

- api
- auth
- booking
- vehicle
- ui
- db
- test

### Examples

```
✅ Good
feat(booking): add date validation for rentals
fix(auth): prevent token expiry issues
docs(readme): update setup instructions
test(booking): add payment verification tests

❌ Bad
fixed stuff
update
changes
wip
```

### Subject Line

- Imperative mood ("add" not "added")
- No period at the end
- Max 50 characters
- Lowercase first letter

### Body

```
Explain WHAT and WHY, not HOW.

The commit body explains the problem being solved
and the approach used to solve it.

- Separate paragraphs with blank lines
- Use bullet points for multiple reasons
- Keep lines under 72 characters
```

### Example

```
feat(vehicle): implement soft delete for vehicles

Previously, when a vehicle was deleted, all data was
permanently removed. This caused issues when analyzing
historical bookings.

Now vehicles are soft-deleted by updating the deletedAt
timestamp. Historical data is preserved for analytics.

- Added deletedAt column to vehicles table
- Updated queries to exclude soft-deleted vehicles
- Added recovery endpoint for admins

Closes #123
```

---

## 🌿 Git Workflow

### 1. Keep Branch Updated

```bash
# Before starting work
git fetch upstream
git rebase upstream/main
```

### 2. Commit Regularly

```bash
# Make small, focused commits
git add src/components/Button.tsx
git commit -m "feat(ui): add primary button component"

git add tests/button.test.tsx
git commit -m "test(ui): add button component tests"
```

### 3. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 4. Create Pull Request

- Go to GitHub
- Click "Create Pull Request"
- Fill in template
- Request reviewers

### 5. Handle Feedback

```bash
# Make changes
# Commit with message explaining feedback
git commit -m "refactor(ui): address PR feedback on button styling"

# No need to force push - we squash on merge
git push origin feature/your-feature-name
```

---

## ✅ Pull Request Checklist

Before submitting:

- [ ] Branch is up-to-date with main
- [ ] Tests added/updated
- [ ] Tests pass locally: `npm test`
- [ ] Linting passes: `npm run lint`
- [ ] Build passes: `npm run build`
- [ ] No console errors/warnings
- [ ] Documentation updated
- [ ] Commit messages follow guidelines
- [ ] No hardcoded secrets/credentials
- [ ] PR description is clear

---

## 📋 PR Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation

## Related Issues

Closes #123

## Changes Made

- Change 1
- Change 2
- Change 3

## Testing

- [ ] Unit tests added
- [ ] Integration tests added
- [ ] Manual testing done

## Screenshots (if UI change)

[Add screenshots here]

## Notes

Any additional context

## Checklist

- [ ] Tests pass
- [ ] Linting passes
- [ ] No breaking changes
- [ ] Documentation updated
```

---

## 🧪 Testing Requirements

### Unit Tests Required For

- Utility functions
- Service methods
- React components
- Hooks

### Integration Tests Required For

- API endpoints
- Database operations
- Authentication flow
- Booking workflow

### Minimum Coverage

- New code: 80% coverage
- Modified code: Maintain current coverage
- Overall project: 70% minimum

### Running Tests

```bash
# All tests
npm test

# Specific file
npm test button.test.tsx

# Watch mode
npm test -- --watch

# Coverage report
npm test -- --coverage
```

---

## 📚 Code Style

### Follow These Standards

1. **TypeScript**: No `any` types, full type safety
2. **Naming**: camelCase for variables, PascalCase for components
3. **Functions**: <50 lines each, single responsibility
4. **Comments**: Explain WHY, not WHAT
5. **Formatting**: Use Prettier automatically

### Automated Checks

```bash
# Format code
npm run format

# Fix linting errors
npm run lint:fix

# Type check
npm run type-check
```

---

## 📖 Documentation Updates

### Update These When Making Changes

- [ ] README.md
- [ ] Relevant documentation in `/docs`
- [ ] API endpoint documentation
- [ ] Component documentation
- [ ] Database schema changes

### Examples

```
// API endpoint changes
POST /api/vehicles/:vehicleId/reviews

// Component changes
export function ReviewForm({ booking }: ReviewFormProps)

// Database changes
ALTER TABLE reviews ADD COLUMN verified BOOLEAN DEFAULT TRUE
```

---

## 🐛 Reporting Issues

### Bug Report Template

```markdown
## Description

Brief description of bug

## Steps to Reproduce

1. Step 1
2. Step 2
3. Step 3

## Expected Behavior

What should happen

## Actual Behavior

What actually happened

## Environment

- OS: macOS/Windows/Linux
- Node version: 18.x
- Browser: Chrome 120

## Screenshots

[Add screenshots]

## Logs
```

Relevant error logs

```

```

### Feature Request Template

```markdown
## Description

Problem you're trying to solve

## Proposed Solution

How you'd like to solve it

## Alternatives Considered

Other approaches

## Additional Context

Any other information
```

---

## 🔄 Review Process

### We Look For

1. ✅ Code quality & standards
2. ✅ Test coverage
3. ✅ Documentation
4. ✅ Performance impact
5. ✅ Security implications
6. ✅ API/UI design

### Response Time

- **Your PR**: Please respond to feedback within 48 hours
- **Reviews**: We aim to review within 24 hours

### Getting Unstuck

- Ask questions in PR comments
- Mention `@tech-lead` for urgent issues
- Ping in Slack #dev-help

---

## 🎓 Resources

### Documentation

- [CODING_STANDARDS.md](../DEVELOPMENT/CODING_STANDARDS.md)
- [GIT_WORKFLOW.md](../DEVELOPMENT/GIT_WORKFLOW.md)
- [CODE_REVIEW.md](../DEVELOPMENT/CODE_REVIEW.md)
- [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md)

### Setup Guides

- [DEVELOPMENT_SETUP.md](../DEVELOPMENT/DEVELOPMENT_SETUP.md)
- [QUICK_START_GUIDE.md](../QUICK_START_GUIDE.md)

### Getting Help

- GitHub Issues: Report bugs
- GitHub Discussions: Ask questions
- Slack #dev-help: Quick questions
- Weekly standup: Major blockers

---

## 🎉 What to Expect

### Before Merge

- ✅ Code review approval
- ✅ All tests passing
- ✅ Automated checks passing
- ✅ Documentation verified

### After Merge

- ✅ Your name in CHANGELOG.md
- ✅ Credit in release notes
- ✅ Merge to staging automatically
- ✅ Deploy to production after testing

---

## 💡 Tips for Success

1. **Start small**: Make focused changes, not everything at once
2. **Ask early**: Discuss major changes before implementing
3. **Keep updated**: Sync with main frequently
4. **Test thoroughly**: Your testing saves reviewer time
5. **Document clearly**: Good docs = faster approval
6. **Be responsive**: Reply to feedback promptly
7. **Be kind**: We're all learning and building together

---

## ⭐ Great First Issues

Looking to get started? Check these out:

- Issues tagged `good first issue`
- Issues tagged `documentation`
- Issues tagged `bug` with good description

---

## 🙏 Thank You!

We appreciate every contribution, no matter how small. You're helping build the future of CARRENT! 🚗

---

**Happy contributing! 🎉**
