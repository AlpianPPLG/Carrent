# Code Review Guidelines - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 👀 Reviewer Responsibilities

### Before Reviewing

- ✅ Allocate 30 minutes for review
- ✅ Have full context (understand feature/bug)
- ✅ Setup code locally if needed
- ✅ Run tests locally
- ✅ Be respectful & constructive

### During Review

- ✅ Check code quality
- ✅ Verify tests are included
- ✅ Check for security issues
- ✅ Look for performance problems
- ✅ Ensure documentation is updated

---

## ✅ Code Review Checklist

### Functionality

- [ ] Code does what PR description says
- [ ] All test cases pass
- [ ] No obvious bugs
- [ ] Handles edge cases
- [ ] Error handling is proper

### Code Quality

- [ ] Follows CODING_STANDARDS.md
- [ ] No code duplication
- [ ] Functions are focused (<50 lines)
- [ ] Variable names are clear
- [ ] Comments explain WHY, not WHAT

### TypeScript

- [ ] All types defined
- [ ] No `any` types
- [ ] Props interfaces defined
- [ ] Return types specified
- [ ] No implicit any

### Tests

- [ ] Unit tests included
- [ ] Tests cover main paths
- [ ] Tests cover edge cases
- [ ] Tests are clear & readable
- [ ] All tests pass locally

### Performance

- [ ] No N+1 queries
- [ ] Efficient algorithms
- [ ] No unnecessary re-renders
- [ ] Bundle size reasonable
- [ ] API responses paginated

### Security

- [ ] Input validation present
- [ ] No SQL injection risk
- [ ] Passwords/tokens not logged
- [ ] Authorization checks included
- [ ] No hardcoded secrets

### Database

- [ ] Schema changes documented
- [ ] Migrations created
- [ ] Backward compatible
- [ ] Indexes added if needed
- [ ] Null constraints checked

### Documentation

- [ ] README updated if needed
- [ ] Function comments clear
- [ ] API changes documented
- [ ] Breaking changes flagged
- [ ] Examples provided if needed

---

## 💬 Review Comments

### Good Comments

````
# ✅ Explains the issue
Why: This N+1 query will cause performance issues.
Suggestion: Use `include` in Prisma to fetch related data.
Example:
```typescript
const bookings = await prisma.booking.findMany({
  include: { vehicle: true }
});
````

# ✅ Praises good code

Nice! The error handling here is comprehensive.

# ✅ Asks clarifying questions

How will this handle if the user is null? Should we add a check?

```

### Avoid These Comments

```

# ❌ Vague

This is bad code.

# ❌ Harsh

This is the worst implementation ever.

# ❌ Unactionable

Use better variable names.

# ❌ Bikeshedding

Why use `const` instead of `let`?

````

---

## 🎯 Review Priority

### MUST FIX (Blocker)
- Security issues
- Breaking production
- Test failures
- Memory leaks

### SHOULD FIX (Important)
- Performance problems
- Code duplication
- Missing error handling
- Type issues

### NICE TO HAVE (Enhancement)
- Comment improvements
- Refactoring suggestions
- Code style improvements
- Documentation enhancements

---

## ⚡ Quick Review Process

1. **Read PR Description** (2 min)
   - Understand what changed
   - Check if tests included

2. **Review Code** (15 min)
   - Use checklist above
   - Comment on issues
   - Praise good code

3. **Run Locally** (10 min)
   - Git checkout branch
   - `npm install`
   - Run tests: `npm test`
   - Manual testing

4. **Make Decision** (3 min)
   - Approve with `/approve`
   - Request changes with `/request-changes`
   - Comment for feedback

---

## 👍 Approval Criteria

Approve if:
- ✅ All checklist items pass
- ✅ Tests pass
- ✅ No security issues
- ✅ Code quality is good
- ✅ No blockers remain

---

## 📝 PR Review Template

```markdown
## Summary
Brief overview of changes

## What I Reviewed
- [ ] Functionality matches description
- [ ] Tests are comprehensive
- [ ] Code follows standards
- [ ] No security issues
- [ ] Documentation updated

## Comments
### Blockers
- Issue 1: ...
- Issue 2: ...

### Improvements
- Suggestion 1: ...
- Suggestion 2: ...

### Praise
- Well done on: ...

## Decision
- [ ] Approve
- [ ] Request Changes
- [ ] Comment
````

---

## 🤝 Author Responsibilities

### When Submitting PR

- ✅ Self-review first
- ✅ Check tests pass locally
- ✅ Write clear PR description
- ✅ Link relevant issues
- ✅ Request reviewers

### Responding to Review

- ✅ Address all comments
- ✅ Don't get defensive
- ✅ Ask clarifying questions
- ✅ Push fixes & reply
- ✅ Request re-review

---

## ⏱️ Review SLA

| Severity      | SLA      |
| ------------- | -------- |
| Blocker       | 2 hours  |
| High Priority | 4 hours  |
| Normal        | 24 hours |
| Low Priority  | 48 hours |

---

## 🚀 Tips for Faster Reviews

1. **Keep PRs small**
   - <400 lines of code
   - One feature per PR
   - Easier to review

2. **Write good PR description**
   - Why did you make this change?
   - How to test?
   - Any concerns?

3. **Include tests**
   - Reviewers don't write tests for you
   - Shows you tested it

4. **Follow standards**
   - Pre-commit checks pass
   - No lint errors
   - Code formatted

5. **Add comments to complex code**
   - Explain non-obvious logic
   - Reference docs/issues

---

## 📚 Related Documentation

- [GIT_WORKFLOW.md](GIT_WORKFLOW.md) - Git workflow
- [CODING_STANDARDS.md](CODING_STANDARDS.md) - Code standards
- [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md) - Testing

---

**Good reviews make better code! 👍**
