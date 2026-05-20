# Getting Started - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 👋 Welcome to CARRENT!

This guide will help you get started with the CARRENT project in less than 30 minutes.

---

## 🎯 What You'll Learn

1. ✅ Understand CARRENT's purpose and vision
2. ✅ Set up your development environment
3. ✅ Explore the codebase structure
4. ✅ Run the application locally
5. ✅ Make your first contribution

---

## 📚 30-Minute Learning Path

### Minutes 0-5: Understand the Project

**Read**: [docs/INDEX.md](../INDEX.md)

This will give you a quick overview of:

- What CARRENT is
- Why we're building it
- How documentation is organized

### Minutes 5-10: Understand the Architecture

**Read**: [docs/ARCHITECTURE.md](../ARCHITECTURE.md)

Key concepts:

- 4-layer architecture (API → Service → Repository → Database)
- How requests flow through the system
- Database structure overview

### Minutes 10-20: Setup Local Environment

**Follow**: [docs/DEVELOPMENT/DEVELOPMENT_SETUP.md](../DEVELOPMENT/DEVELOPMENT_SETUP.md)

Steps:

1. Clone repository
2. Install dependencies
3. Setup database
4. Start dev server
5. Open browser

### Minutes 20-30: Explore & Contribute

**Read**: [docs/DEVELOPMENT/CODING_STANDARDS.md](../DEVELOPMENT/CODING_STANDARDS.md)

Then:

1. Pick a simple task from Issues
2. Create a feature branch
3. Make changes
4. Submit PR for review

---

## 🛠️ Quick Setup Checklist

```bash
# 1. Clone
git clone https://github.com/carrent/carrent.git
cd carrent

# 2. Install
npm install

# 3. Configure
cp .env.example .env.local
# Edit .env.local with your values

# 4. Database
npm run db:setup

# 5. Run
npm run dev

# 6. Open
open http://localhost:3000
```

---

## 🎓 Learning Resources by Role

### For Backend Developers

**Week 1**:

1. docs/BACKEND/BACKEND_ARCHITECTURE.md
2. docs/BACKEND/ERD.md
3. docs/BACKEND/AUTHENTICATION.md

**Week 2**:

1. docs/BACKEND/API_SPECIFICATION.md
2. docs/TESTING/TESTING_STRATEGY.md
3. Start building API endpoints

### For Frontend Developers

**Week 1**:

1. docs/FRONTEND/FRONTEND_ARCHITECTURE.md
2. docs/FRONTEND/UI_UX_GUIDELINES.md
3. docs/FRONTEND/COMPONENT_LIBRARY.md

**Week 2**:

1. docs/DEVELOPMENT/CODING_STANDARDS.md
2. docs/USERFLOW.md
3. Start building UI components

### For DevOps Engineers

**Week 1**:

1. docs/DEPLOYMENT/DEPLOYMENT_STRATEGY.md
2. docs/DEPLOYMENT/ENVIRONMENT_SETUP.md
3. docs/SECURITY/SECURITY_GUIDELINES.md

**Week 2**:

1. docs/DEPLOYMENT/CI_CD_PIPELINE.md (when available)
2. docs/DEPLOYMENT/DOCKER_SETUP.md (when available)
3. Setup deployment pipelines

---

## 🚀 First Task Checklist

After setup, complete these to verify everything works:

```
☐ Run npm run dev without errors
☐ Open http://localhost:3000 in browser
☐ Homepage loads successfully
☐ Run npm test - all tests pass
☐ Run npm run lint - no errors
☐ Create feature branch: git checkout -b feature/test-branch
☐ Make a small code change
☐ Commit: git commit -m "feat: test commit"
☐ Push: git push -u origin feature/test-branch
☐ Create Pull Request on GitHub
```

---

## 🆘 Common Issues & Solutions

### Issue: Port 3000 already in use

```bash
# Solution
lsof -i :3000
kill -9 <PID>
npm run dev
```

### Issue: Database connection error

```bash
# Solution 1: Check MySQL is running
systemctl status mysql

# Solution 2: Check DATABASE_URL
echo $DATABASE_URL

# Solution 3: Recreate database
npm run db:setup
```

### Issue: npm install fails

```bash
# Solution
rm -rf node_modules package-lock.json
npm install
```

---

## 📞 Getting Help

1. **Check FAQ**: [docs/ADDITIONAL/FAQ.md](../ADDITIONAL/FAQ.md)
2. **Read relevant documentation**: Use INDEX.md to find it
3. **Search existing issues**: GitHub Issues
4. **Ask on Slack**: #dev-general channel
5. **Talk to tech lead**: Weekly sync

---

## 🎯 Next Steps

After completing this guide:

1. ✅ Join the dev Slack channel
2. ✅ Read the full PRD: docs/PRD.md
3. ✅ Pick your first task from GitHub Issues
4. ✅ Submit your first Pull Request
5. ✅ Get code review feedback
6. ✅ Merge your contribution! 🎉

---

## 📚 Full Documentation

For detailed information, see:

- **Architecture**: docs/ARCHITECTURE.md
- **Features**: docs/FEATURES/FEATURES_OVERVIEW.md
- **API**: docs/BACKEND/API_SPECIFICATION.md
- **Database**: docs/BACKEND/ERD.md
- **Deployment**: docs/DEPLOYMENT/DEPLOYMENT_STRATEGY.md

---

**Welcome to CARRENT! Happy coding! 🚀**
