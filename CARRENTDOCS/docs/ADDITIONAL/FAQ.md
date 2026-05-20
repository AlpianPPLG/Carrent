# FAQ - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🔧 Setup Questions

### Q: How do I setup the project?

A: Follow [QUICK_START.md](../../QUICK_START.md) (5 min) or [DEVELOPMENT_SETUP.md](../DEVELOPMENT/DEVELOPMENT_SETUP.md) (detailed).

---

### Q: What's the difference between .env.example and .env.local?

A:

- `.env.example` is template (safe to commit)
- `.env.local` is your actual values (never commit)

```bash
cp .env.example .env.local
# Edit .env.local with YOUR values
```

---

### Q: How do I setup MySQL locally?

A: See [DATABASE_SETUP.md](../BACKEND/DATABASE_SETUP.md) for 3 options:

1. Local MySQL installation
2. Docker MySQL
3. Cloud MySQL (Railway, AWS, etc)

---

### Q: Can I use Docker instead?

A: Yes! See docker-compose example in [DEVELOPMENT_SETUP.md](../DEVELOPMENT/DEVELOPMENT_SETUP.md).

---

## 💻 Development Questions

### Q: Where do I put new files?

A: Follow folder structure in [FRONTEND_ARCHITECTURE.md](../FRONTEND/FRONTEND_ARCHITECTURE.md) and [BACKEND_ARCHITECTURE.md](../BACKEND/BACKEND_ARCHITECTURE.md).

---

### Q: What code style should I follow?

A: Read [CODING_STANDARDS.md](../DEVELOPMENT/CODING_STANDARDS.md) for:

- Naming conventions
- TypeScript best practices
- React patterns
- Comments & documentation

---

### Q: How do I run tests?

A:

```bash
npm test                          # All tests
npm test -- --watch              # Watch mode
npm test -- --coverage           # With coverage
npx playwright test               # E2E tests
```

See [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md) for details.

---

### Q: How do I format/lint my code?

A:

```bash
npm run lint         # Check for errors
npm run lint:fix     # Fix automatically
npm run format       # Format code
npm run type-check   # Check TypeScript
```

---

### Q: Where should I add a new component?

A: See [COMPONENT_LIBRARY.md](../FRONTEND/COMPONENT_LIBRARY.md):

- **Atoms**: Basic elements (Button, Input, etc)
- **Molecules**: Simple combinations
- **Organisms**: Complex components
- **Layouts**: Page layouts

---

## 🚀 Deployment Questions

### Q: How do I deploy to production?

A: Read [DEPLOYMENT_STRATEGY.md](../DEPLOYMENT/DEPLOYMENT_STRATEGY.md) for complete process.

---

### Q: Where should I host the app?

A: See options in [DEPLOYMENT_STRATEGY.md](../DEPLOYMENT/DEPLOYMENT_STRATEGY.md):

- Railway (recommended for beginners)
- Vercel (Next.js optimized)
- AWS (most control)
- DigitalOcean (cost-effective)

---

### Q: How do I setup environment variables?

A: See [ENVIRONMENT_SETUP.md](../DEPLOYMENT/ENVIRONMENT_SETUP.md) for:

- Development setup
- Staging setup
- Production setup
- Secret management

---

## 🐛 Troubleshooting

### Q: npm install fails with dependency errors

A:

```bash
rm -rf node_modules package-lock.json
npm install
```

---

### Q: Database migrations won't run

A:

```bash
# 1. Check database is running
systemctl status mysql

# 2. Verify DATABASE_URL
echo $DATABASE_URL

# 3. Run migrations
npx prisma migrate dev
```

---

### Q: Port 3000 already in use

A:

```bash
# Find process
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
npm run dev -- -p 3001
```

---

### Q: TypeScript errors after changes

A:

```bash
npm run type-check    # Check for errors
npm run lint:fix      # Fix auto-fixable errors
```

---

## 📖 Documentation Questions

### Q: Where do I find information about [topic]?

A: Use [INDEX.md](../INDEX.md) "I want to..." quick links or search the docs.

---

### Q: How is the documentation organized?

A: See [INDEX.md](../INDEX.md) for complete structure and navigation guide.

---

### Q: Is there a glossary of terms?

A: Yes! See [GLOSSARY.md](GLOSSARY.md) (coming soon).

---

## 🔐 Security Questions

### Q: Where do I store sensitive data?

A: Use environment variables (.env.local for dev, platform secrets for prod).

---

### Q: How do I handle authentication?

A: See [AUTHENTICATION.md](../BACKEND/AUTHENTICATION.md) for:

- JWT token management
- Password hashing with bcrypt
- Role-Based Access Control (RBAC)

---

### Q: What should I do if I accidentally commit secrets?

A:

1. Rotate the secret immediately
2. Use `git-filter-branch` or `git-filter-repo` to remove from history
3. Contact security team
4. Add `.env.local` to .gitignore

---

## 🤝 Contributing Questions

### Q: How do I contribute?

A:

1. Create feature branch (see [GIT_WORKFLOW.md](../DEVELOPMENT/GIT_WORKFLOW.md))
2. Make changes following [CODING_STANDARDS.md](../DEVELOPMENT/CODING_STANDARDS.md)
3. Write tests (see [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md))
4. Submit PR for review
5. Address feedback
6. Merge when approved

---

### Q: What should I include in a PR?

A: See [GIT_WORKFLOW.md](../DEVELOPMENT/GIT_WORKFLOW.md) for PR template and guidelines.

---

### Q: How long does code review take?

A: Typically 24-48 hours. Urgent PRs can be escalated to tech lead.

---

## 📊 API Questions

### Q: What API endpoints exist?

A: See [API_SPECIFICATION.md](../BACKEND/API_SPECIFICATION.md) for complete list with examples.

---

### Q: What's the API rate limit?

A: See [API_SPECIFICATION.md](../BACKEND/API_SPECIFICATION.md):

- Unauthenticated: 10 requests/minute
- Authenticated: 100 requests/minute
- Admin: 1000 requests/minute

---

### Q: How do I authenticate API requests?

A: See [AUTHENTICATION.md](../BACKEND/AUTHENTICATION.md) for JWT token usage.

---

## 💰 Payment Questions

### Q: Which payment gateway do we use?

A: Midtrans. See [BACKEND_ARCHITECTURE.md](../BACKEND/BACKEND_ARCHITECTURE.md) for integration details.

---

### Q: How do I test payments?

A: Use Midtrans sandbox environment:

- Set `MIDTRANS_ENVIRONMENT=sandbox` in .env.local
- Use test card numbers provided in Midtrans docs

---

## 🗄️ Database Questions

### Q: What's the database schema?

A: See [ERD.md](../BACKEND/ERD.md) for complete schema with explanations.

---

### Q: How do I add a new database table?

A:

1. Add schema to `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name add_table_name`
3. Update types if needed

---

### Q: How do I seed test data?

A: See `prisma/seed.ts` or [DATABASE_SETUP.md](../BACKEND/DATABASE_SETUP.md).

---

## 📞 Still Can't Find Answer?

1. **Check INDEX.md**: Use "I want to..." quick links
2. **Search documentation**: Look for keywords
3. **Ask on Slack**: #dev-general
4. **Email tech lead**: carrent-dev@example.com
5. **Open GitHub issue**: For bugs or feature requests

---

**Happy coding! 🚀**
