# Security Audit Checklist - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🔒 Pre-Launch Security Checklist

### Authentication & Authorization

- [ ] JWT tokens have short expiry (15-30 min access token)
- [ ] Refresh tokens have longer expiry (7-30 days)
- [ ] Tokens include user role and permissions (not stored client-side)
- [ ] Password requirements enforced (min 8 chars, mixed case, numbers)
- [ ] Passwords hashed with bcryptjs or similar (10+ rounds)
- [ ] Forgot password flow has token expiry (15-30 min)
- [ ] Two-factor authentication considered for admin accounts
- [ ] RBAC properly implemented (CUSTOMER, OWNER, ADMIN)
- [ ] No admin functions accessible via API without role check
- [ ] Session timeout implemented (15 min for admin, 1 hour for users)

### Input Validation

- [ ] All API inputs validated with Zod/Joi
- [ ] Email validation includes format AND domain check
- [ ] Phone numbers validated for correct format
- [ ] Numbers within acceptable ranges (price > 0, date valid, etc.)
- [ ] String lengths limited (name < 100, description < 1000)
- [ ] Special characters escaped in database queries
- [ ] File uploads restricted by type and size
- [ ] No dangerous file types accepted (.exe, .php, .sh)
- [ ] CSV/Excel uploads scanned for formulas

### API Security

- [ ] CORS properly configured (specific origins only)
- [ ] CSRF tokens implemented for state-changing requests
- [ ] API rate limiting enabled (100 req/min per IP)
- [ ] API requires authentication (except public endpoints)
- [ ] No sensitive data in URL parameters
- [ ] No sensitive data in error messages
- [ ] Request/response logged without passwords/tokens
- [ ] API versions tracked and deprecated properly
- [ ] Pagination limits enforced (max 1000 items)
- [ ] No SQL injection vulnerabilities (use parameterized queries)

### Data Protection

- [ ] Sensitive data encrypted at rest (AES-256)
- [ ] HTTPS/TLS enforced (no HTTP)
- [ ] Database passwords use strong characters
- [ ] Backup files encrypted
- [ ] Database backups tested monthly
- [ ] Data retention policies implemented
- [ ] PII deletion implemented (GDPR right to be forgotten)
- [ ] Database connection uses SSL
- [ ] No hardcoded secrets in code or config files
- [ ] Secrets stored in environment variables or vaults

### Frontend Security

- [ ] HTML properly escaped (XSS prevention)
- [ ] Content Security Policy (CSP) headers set
- [ ] No sensitive data in localStorage (use httpOnly cookies)
- [ ] Form inputs sanitized on client
- [ ] CSRF tokens validated on forms
- [ ] Dependencies scanned for vulnerabilities (npm audit)
- [ ] No debugging code in production
- [ ] Source maps not exposed in production
- [ ] Sensitive operations confirm with user

### File Upload Security

- [ ] File size limited (max 10MB per file)
- [ ] File type validated on both client and server
- [ ] Uploaded files scanned with antivirus
- [ ] Files stored outside web root
- [ ] Files not executable
- [ ] Upload directory permissions 755 max
- [ ] Filename sanitized (no path traversal)
- [ ] Virus scan API integrated (ClamAV, etc.)

### Database Security

- [ ] No default credentials (change admin/root passwords)
- [ ] Database user has minimal required permissions
- [ ] Unnecessary ports closed
- [ ] Database monitoring enabled
- [ ] Audit logging enabled
- [ ] Prepared statements used for all queries
- [ ] No admin access over internet (only VPN/bastion)
- [ ] Connection pooling configured (max connections set)
- [ ] Query timeouts set (prevent long-running queries)

### Third-Party Integrations

- [ ] Midtrans API key secured (not in frontend)
- [ ] Midtrans webhook validates callback signature
- [ ] Email service API key secured
- [ ] SMS provider API key secured
- [ ] OAuth providers properly configured
- [ ] Webhook endpoints verified before processing
- [ ] API keys rotated regularly
- [ ] Third-party services use HTTPS only

### Infrastructure Security

- [ ] Firewall rules properly configured
- [ ] SSH key-based auth only (no password ssh)
- [ ] SSH port changed from default (22)
- [ ] Unnecessary services disabled
- [ ] Security patches applied monthly
- [ ] Logs centralized and monitored
- [ ] Server hardening checklist completed
- [ ] VPC/private networks used for databases
- [ ] Load balancer properly configured
- [ ] DDoS protection enabled

### Monitoring & Logging

- [ ] Failed login attempts logged
- [ ] Admin action audit trail maintained
- [ ] API errors logged with context
- [ ] Performance anomalies alerted
- [ ] Suspicious patterns detected (multiple failed logins)
- [ ] Log retention policy (90+ days)
- [ ] Logs not accessible to non-admins
- [ ] Error alerting configured for critical errors
- [ ] Security scanning scheduled weekly

### Compliance & Documentation

- [ ] Privacy policy published and linked
- [ ] Terms of service published and linked
- [ ] Data retention policy documented
- [ ] Security policy documented
- [ ] Incident response plan created
- [ ] Responsible disclosure policy created
- [ ] GDPR compliance verified (if EU users)
- [ ] Security contacts published
- [ ] Cookie consent implemented
- [ ] Terms link from login page

---

## 🧪 Vulnerability Scanning

### Automated Tools

```bash
# Dependency vulnerabilities
npm audit
npm audit --fix

# OWASP dependency check
npm install --save-dev snyk
snyk test

# Static code analysis
npm install --save-dev sonarqube-scanner
npm run sonar

# Security headers
npm install --save-dev helmet

# Environment variables
npm install --save-dev dotenv-safe
```

### Manual Code Review

```bash
# Check for secrets in code
git log -p -S 'password=' | head -100
npm install --save-dev truffleHog

# Check for vulnerabilities
npm install --save-dev bandit
npm install --save-dev eslint-plugin-security
```

---

## 🔍 Penetration Testing Scope

### API Testing

- [ ] SQL injection attempts
- [ ] XSS payloads
- [ ] CSRF attacks
- [ ] Broken authentication
- [ ] Privilege escalation
- [ ] Data exposure
- [ ] Rate limiting bypass
- [ ] CORS policy bypass

### Frontend Testing

- [ ] JavaScript injection
- [ ] DOM-based XSS
- [ ] Client-side logic bypass
- [ ] Local storage access
- [ ] Cache poisoning
- [ ] Session hijacking
- [ ] Man-in-the-middle

### Business Logic Testing

- [ ] Negative price bookings
- [ ] Double payment
- [ ] Admin escalation
- [ ] Booking without payment
- [ ] Review duplication
- [ ] Rating manipulation

---

## 📋 Post-Launch Monitoring

### Weekly Checks

```bash
# Security updates
npm audit
brew upgrade
aws s3 ls s3://bucket # Check backup integrity

# Log review
grep -i "error" /var/log/app.log
grep -i "unauthorized" /var/log/app.log
grep -i "failed" /var/log/app.log
```

### Monthly Tasks

- [ ] Review failed login attempts
- [ ] Review admin activity
- [ ] Update dependencies
- [ ] Test backup restoration
- [ ] Review firewall logs
- [ ] Review database audit logs
- [ ] Rotate API keys
- [ ] Run vulnerability scan

### Quarterly Tasks

- [ ] Penetration test
- [ ] Security training for team
- [ ] Review access permissions
- [ ] Disaster recovery drill
- [ ] Update security policies
- [ ] Review third-party integrations

---

## 🚨 Incident Response Plan

### When Breach Discovered

1. **Immediate (0-1 hour)**
   - [ ] Take affected system offline
   - [ ] Notify security team
   - [ ] Preserve logs for forensics
   - [ ] Document timeline

2. **Short-term (1-4 hours)**
   - [ ] Identify scope of breach
   - [ ] Determine affected users
   - [ ] Begin notification process
   - [ ] Activate backup systems

3. **Medium-term (4-24 hours)**
   - [ ] Notify affected users
   - [ ] File incident report
   - [ ] Begin root cause analysis
   - [ ] Patch vulnerability

4. **Long-term (24+ hours)**
   - [ ] Complete forensic analysis
   - [ ] Implement improvements
   - [ ] Update security policies
   - [ ] Conduct post-mortem
   - [ ] Communicate findings

---

## 📞 Security Contacts

```markdown
# Security Response Contacts

**Security Lead**: [email]
**Incident Hotline**: [phone]
**Email**: security@carrent.com

# Responsible Disclosure

Found a security issue?
Email: security@carrent.com
Do not disclose publicly until we respond.
Response time: 48 hours
```

---

## 🔗 Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Cybersecurity](https://www.nist.gov/cyberframework)
- [CWE Top 25](https://cwe.mitre.org/top25/)

---

## ✅ Sign-Off

**Checklist Status**: \_\_\_ %

**Reviewed by**: ********\_******** Date: **\_\_\_**

**Approved by**: ********\_******** Date: **\_\_\_**

**Launch OK**: [ ] Yes [ ] No

---

**Security is never done, it's continuous! 🔒**
