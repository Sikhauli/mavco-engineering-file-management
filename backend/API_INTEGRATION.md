# Backend-Frontend Integration Guide

## Overview
This document describes the complete backend API integration for the payroll system.

## Base URL
```
Development: http://localhost:5000/api
Production: [Your production URL]/api
```

## Authentication
All protected endpoints require authentication via cookies. The system uses JWT tokens stored in `TAST` cookie.

### Authentication Endpoints
- `POST /api/auth/register-user` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/logout` - Logout
- `GET /api/auth/authenticate` - Verify authentication
- `POST /api/auth/forgot-password` - Password reset
- `POST /api/auth/email-verification` - Email verification

## Payroll Routes

### Payruns
**Base Path:** `/api/payruns`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | User | List all payruns with filters |
| GET | `/:id` | User | Get single payrun details |
| POST | `/` | Admin | Create new payrun |
| POST | `/:id/calculate` | Admin | Calculate payrun |
| POST | `/:id/submit` | Admin | Submit for approval |
| POST | `/:id/approve` | Admin | Approve payrun |
| POST | `/:id/process` | Admin | Process payrun |

**Query Parameters for GET /**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `status` - Filter by status (draft, pending_approval, approved, processed, paid, cancelled)
- `year` - Filter by year
- `month` - Filter by month

### Reports
**Base Path:** `/api/reports`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/payroll-summary` | User | Get payroll summary with charts data |
| GET | `/tax-summary` | User | Get tax liability summary |

**Query Parameters:**
- `startDate` - Start date (YYYY-MM-DD)
- `endDate` - End date (YYYY-MM-DD)
- `year` - Year for tax summary

### Filing
**Base Path:** `/api/filing`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/periods` | User | Get filing periods status |
| POST | `/emp201` | Admin | Generate EMP201 |
| POST | `/irp5` | Admin | Generate IRP5 |

### Companies
**Base Path:** `/api/companies`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | Admin | List companies |
| GET | `/:id` | Admin | Get company details |
| GET | `/:id/stats` | Admin | Get company statistics |
| POST | `/` | Admin | Create company |
| PUT | `/:id` | Admin | Update company |

### Leave Management
**Base Path:** `/api/leaves`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/add` | User | Apply for leave |
| GET | `/my-leaves` | User | Get my leaves |
| GET | `/:id` | User | Get leave details |
| DELETE | `/:id` | User | Cancel leave |
| GET | `/admin/all` | Admin | Get all leaves |
| GET | `/admin/pending` | Admin | Get pending leaves |
| PATCH | `/admin/:id/approve` | Admin | Approve leave |
| PATCH | `/admin/:id/reject` | Admin | Reject leave |

### Settings
**Base Path:** `/api/settings`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/company` | User | Get company settings |
| PUT | `/company` | Admin | Update company settings |
| GET | `/user` | User | Get user settings |
| PUT | `/user` | User | Update user settings |
| POST | `/change-password` | User | Change password |

### Employees (Users)
**Base Path:** `/api/users`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | User | List employees |
| GET | `/:id` | User | Get employee details |
| POST | `/invite` | Admin | Invite new employee |
| PUT | `/:id` | Admin | Update employee |
| DELETE | `/:id` | Admin | Delete employee |

### Webhooks
**Base Path:** `/api/webhooks`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/accounting` | None | Accounting software webhook |
| GET | `/v1/employees` | User | External API for employees |

## Response Formats

### Success Response
```json
{
  "message": "Success message",
  "data": { ... }
}
```

### Error Response
```json
{
  "message": "Error message",
  "error": "Detailed error"
}
```

## Frontend Integration

### Using the API from Frontend

The frontend constants file (`frontend/src/helpers/constants.jsx`) already defines all endpoints. Use them like:

```javascript
import { PAYRUN_ENDPOINTS } from '@/helpers/constants';

// Example: Get payruns
const { data } = await PAYRUN_ENDPOINTS.getPayruns({ page: 1, limit: 10 });

// Example: Create payrun
await PAYRUN_ENDPOINTS.createPayrun({
  name: 'January 2024 Payroll',
  payPeriod: { startDate: '2024-01-01', endDate: '2024-01-31' },
  employeeIds: ['emp1', 'emp2']
});
```

## Authentication Middleware

Two middleware functions protect routes:
- `userAuthentication` - For any authenticated user
- `adminAuthentication` - For admin/super-admin only

## Models Reference

### Key Models
- **Payrun** - Main payroll run
- **Payslip** - Individual employee payslip
- **Wallet** - Employee/Learner wallet for payments
- **Company** - Company with payroll settings
- **User** - Employee/user accounts
- **Leave** - Leave requests
- **LeaveBalance** - Employee leave balances
- **AuditLog** - Audit trail for compliance

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 402 | Access Denied (custom) |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |

## CORS Configuration

The backend accepts requests from:
- `https://mavco-preview.netlify.app`
- `https://mavco-client-site.netlify.app`
- `http://localhost:5173`

Credentials (cookies) are supported.

## Rate Limiting

- **Window:** 15 minutes
- **Limit:** 100 requests per IP

## Security Features

✅ Helmet security headers
✅ CORS configured
✅ Rate limiting
✅ Cookie-based JWT authentication
✅ Password hashing (bcrypt)
✅ Input validation
✅ Audit logging

## Development Setup

1. Install dependencies:
```bash
cd backend
npm install
```

2. Set environment variables in `.env`:
```
DB_CONNECT=mongodb://...
ACCESS_TOKEN=your_jwt_secret
PORT=5000
CLIENT_WEBSITE=http://localhost:5173
```

3. Start server:
```bash
npm start
# or for development
npm run dev
```

## Testing Endpoints

Use tools like:
- Postman
- Thunder Client (VS Code)
- curl

Example curl request:
```bash
curl -X GET http://localhost:5000/api/payruns \
  -H "Cookie: TAST=your_token_here" \
  -H "Content-Type: application/json"
```

## Next Steps for Full Production

1. ✅ Routes connected with authentication
2. ✅ Controllers using new models
3. ✅ Middleware properly configured
4. ⏳ Add notification service integration
5. ⏳ Set up PDF generation service
6. ⏳ Configure Redis for queues (optional)
7. ⏳ Add comprehensive logging
8. ⏳ Set up monitoring (e.g., Sentry)

## Support

For issues or questions, contact the development team.
