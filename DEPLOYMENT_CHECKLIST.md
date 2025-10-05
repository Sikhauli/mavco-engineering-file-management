# Deployment Checklist 🚀

Use this checklist before deploying your payroll system to production.

## Pre-Deployment

### Environment Setup
- [ ] All environment variables configured in production
  - [ ] `DB_CONNECT` - MongoDB connection string
  - [ ] `ACCESS_TOKEN` - Strong JWT secret (min 32 characters)
  - [ ] `PORT` - Production port
  - [ ] `CLIENT_WEBSITE` - Production frontend URL
  - [ ] `PRODUCTION_WEBSITE` - Production backend URL
  - [ ] `NODE_ENV=production`

### Security
- [ ] Change default JWT secret to strong random string
- [ ] Enable HTTPS on production server
- [ ] Update CORS origins to production domains only
- [ ] Review rate limiting settings (adjust if needed)
- [ ] Set secure cookie flags in production
- [ ] Disable error stack traces in production

### Database
- [ ] MongoDB production instance set up
- [ ] Database indexes created (check models)
- [ ] Database backups configured
- [ ] Connection pooling configured
- [ ] Database user with appropriate permissions

### Code
- [ ] All console.logs reviewed (remove sensitive data)
- [ ] Error handling tested
- [ ] Authentication flows tested
- [ ] All routes tested with Postman/Thunder Client
- [ ] Integration test passes: `npm test`

### Dependencies
- [ ] Run `npm audit` and fix vulnerabilities
- [ ] Review and update outdated packages
- [ ] Remove unnecessary dependencies

## Deployment

### Backend Deployment
- [ ] Choose hosting platform (Heroku, DigitalOcean, AWS, etc.)
- [ ] Configure build scripts if needed
- [ ] Set up process manager (PM2 recommended)
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up SSL certificates (Let's Encrypt)
- [ ] Configure logging (file-based or service)
- [ ] Set up monitoring (Sentry, New Relic, etc.)

### Frontend Deployment
- [ ] Update API_URL in constants to production backend
- [ ] Build production bundle: `npm run build`
- [ ] Deploy to hosting (Netlify, Vercel, etc.)
- [ ] Configure redirects for SPA routing
- [ ] Set up CDN if needed

### Post-Deployment Testing
- [ ] Test authentication flow
- [ ] Test payrun creation and processing
- [ ] Test reports generation
- [ ] Test leave management
- [ ] Test file uploads
- [ ] Test all CRUD operations
- [ ] Check error handling
- [ ] Verify email notifications (if implemented)

## Monitoring & Maintenance

### Monitoring
- [ ] Set up uptime monitoring
- [ ] Configure error tracking
- [ ] Set up performance monitoring
- [ ] Configure log aggregation
- [ ] Set up alerts for critical errors

### Backups
- [ ] Database backup schedule configured
- [ ] File storage backup (if using local storage)
- [ ] Backup restoration tested

### Documentation
- [ ] API documentation accessible to team
- [ ] Deployment process documented
- [ ] Environment variables documented
- [ ] Recovery procedures documented

## Optional Enhancements

### Performance
- [ ] Configure Redis for caching (optional)
- [ ] Set up CDN for static assets
- [ ] Enable compression (already in code)
- [ ] Optimize database queries

### Features
- [ ] Email service integration (SendGrid, AWS SES)
- [ ] SMS notifications (Twilio, etc.)
- [ ] PDF generation for payslips
- [ ] Recurring payrun scheduling
- [ ] Audit log retention policy

### Compliance
- [ ] POPIA compliance review (South Africa)
- [ ] Data retention policies implemented
- [ ] User data export functionality
- [ ] Right to be forgotten implementation

## Production URLs

Update these in your code:

**Backend:**
```javascript
// In .env
PRODUCTION_WEBSITE=https://your-backend.com
CLIENT_WEBSITE=https://your-frontend.com
```

**Frontend:**
```javascript
// In frontend/src/helpers/constants.jsx
export const API_URL = "https://your-backend.com/api/";
```

## PM2 Configuration (Recommended)

Create `ecosystem.config.js` in backend root:

```javascript
module.exports = {
  apps: [{
    name: 'payroll-backend',
    script: './src/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

Start with: `pm2 start ecosystem.config.js`

## Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name your-backend.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Emergency Contacts

- Database Admin: _________________
- DevOps Lead: _________________
- System Admin: _________________
- On-call Developer: _________________

## Rollback Plan

If deployment fails:

1. Revert to previous backend version
2. Restore database from backup (if schema changed)
3. Revert frontend deployment
4. Notify team and users
5. Investigate issues
6. Plan next deployment

---

**Note:** This checklist should be reviewed and updated based on your specific infrastructure and requirements.
