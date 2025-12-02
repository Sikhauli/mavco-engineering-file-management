# Complete Payroll Workflow Documentation

## Overview
This document outlines the complete step-by-step workflow from onboarding new employees/learners to running payroll with correct calculations using the flexible payroll date logic.

## System Architecture

### Backend Components
- **Models**: User, Learner, Payrun, Payslip
- **Controllers**: payrunController, userController, learnersController
- **Services**: PayrollCalculator
- **Routes**: /api/users, /api/learners, /api/payruns

### Frontend Components
- **Pages**: PayrunCreate, AddPayrollData, EmployeePayrollEditor
- **Features**: Flexible frequency selection, automatic payday calculation

## Complete Workflow

### Phase 1: Employee/Learner Onboarding

#### 1.1 User Registration
**Endpoint**: `POST /api/users/onbording`
**Frontend**: User registration form

**Required Fields**:
```json
{
  "firstName": "John",
  "lastName": "Doe", 
  "email": "john.doe@company.com",
  "employeeNumber": "EMP001",
  "type": "EMPLOYEE",
  "password": "securePassword123",
  "identityNumber": "1234567890123"
}
```

#### 1.2 Learner Registration
**Endpoint**: `POST /api/learners/add`
**Frontend**: Learner registration form

**Required Fields**:
```json
{
  "learnerName": "Jane",
  "surname": "Smith",
  "email": "jane.smith@company.com",
  "idNumber": "9876543210987",
  "type": "LEARNER",
  "password": "securePassword123"
}
```

### Phase 2: Payroll Data Configuration

#### 2.1 Add Payroll Data for Users
**Endpoint**: `PATCH /api/users/:id/payroll-data`
**Frontend**: AddPayrollData component

**Payload Structure**:
```json
{
  "basicSalary": 50000,
  "salaryType": "monthly",
  "paymentMethod": "bank",
  "housingAllowance": 5000,
  "transportAllowance": 2000,
  "mealAllowance": 1500,
  "otherAllowance": 1000,
  "taxDeduction": 0,
  "uifDeduction": 0,
  "sdlDeduction": 0,
  "pensionDeduction": 5000,
  "otherDeduction": 0,
  "bankName": "FNB",
  "accountNumber": "1234567890",
  "branchCode": "250655",
  "accountType": "savings",
  "taxNumber": "1234567890",
  "taxStatus": "active",
  "uifExempt": false,
  "sdlExempt": false,
  "payrollFrequency": "monthly"
}
```

#### 2.2 Add Payroll Data for Learners
**Endpoint**: `PATCH /api/learners/:id/payroll-data`
**Frontend**: AddPayrollData component

**Payload Structure**:
```json
{
  "stipendAmount": 3000,
  "stipendType": "monthly",
  "paymentMethod": "bank",
  "housingAllowance": 1000,
  "transportAllowance": 500,
  "mealAllowance": 300,
  "otherAllowance": 200,
  "taxDeduction": 0,
  "uifDeduction": 0,
  "sdlDeduction": 0,
  "pensionDeduction": 0,
  "otherDeduction": 0,
  "bankName": "ABSA",
  "accountNumber": "9876543210",
  "branchCode": "632005",
  "accountType": "savings",
  "taxNumber": "9876543210",
  "taxStatus": "active",
  "uifExempt": true,
  "sdlExempt": true,
  "payrollFrequency": "monthly"
}
```

### Phase 3: Payrun Creation

#### 3.1 Create Payrun
**Endpoint**: `POST /api/payruns`
**Frontend**: PayrunCreate component

**Flexible Frequency Logic**:

##### Monthly Payroll
- **Frequency**: `monthly`
- **Payday**: Any day from 1st to last day of the month
- **Default**: Last day of the month
- **Validation**: No restrictions on day of week

##### Weekly Payroll
- **Frequency**: `weekly`
- **Payday**: Same day of week as start date
- **Validation**: Must be Monday to Friday
- **Auto-adjustment**: Sunday → Monday, Saturday → Friday

##### Bi-weekly Payroll
- **Frequency**: `biweekly`
- **Payday**: Every 2nd Friday
- **Calculation**: Find next Friday after start date, then add 7 days
- **Validation**: Must be Friday

**Payload Structure**:
```json
{
  "name": "January 2024 Payroll",
  "frequency": "monthly",
  "payPeriod": {
    "startDate": "2024-01-01",
    "endDate": "2024-01-31",
    "payDate": "2024-01-31"
  },
  "employeeIds": ["user_id_1", "learner_id_1", "user_id_2"]
}
```

#### 3.2 Automatic Payday Calculation
The system automatically calculates payday based on frequency:

```javascript
// Monthly: Last day of the month
const lastDay = new Date(start.getFullYear(), start.getMonth() + 1, 0);

// Weekly: Same day of week (Monday-Friday only)
const dayOfWeek = start.getDay();
if (dayOfWeek === 0) payDate.setDate(start.getDate() + 1); // Sunday → Monday
if (dayOfWeek === 6) payDate.setDate(start.getDate() - 1); // Saturday → Friday

// Bi-weekly: Every 2nd Friday
const daysUntilFriday = (5 - start.getDay() + 7) % 7;
payDate.setDate(start.getDate() + daysUntilFriday + 7);
```

### Phase 4: Payroll Processing

#### 4.1 Calculate Payrun
**Endpoint**: `POST /api/payruns/:id/calculate`
**Process**: Automatic calculation of earnings, deductions, and taxes

**Calculation Logic**:
1. **Basic Salary/Stipend**: From employment details
2. **Allowances**: Housing, transport, meal, other
3. **Statutory Deductions**:
   - PAYE (Progressive tax calculation)
   - UIF (1% of gross, capped at R17,712)
   - SDL (1% of gross, employer contribution)
4. **ETI (Employment Tax Incentive)**: For eligible employees
5. **Leave Deductions**: Unpaid leave calculations

#### 4.2 Submit for Approval
**Endpoint**: `POST /api/payruns/:id/submit`
**Status Change**: `draft` → `pending_approval`

#### 4.3 Approve Payrun
**Endpoint**: `POST /api/payruns/:id/approve`
**Status Change**: `pending_approval` → `approved`

#### 4.4 Process Payrun
**Endpoint**: `POST /api/payruns/:id/process`
**Status Change**: `approved` → `processed`
**Action**: Generate individual payslips

#### 4.5 Mark as Paid
**Endpoint**: `POST /api/payruns/:id/mark-paid`
**Status Change**: `processed` → `paid`

### Phase 5: Payment Distribution

#### 5.1 Bank Transfer (EFT)
**Endpoint**: `GET /api/payruns/:id/export-eft`
**Output**: Bank-compatible EFT file

#### 5.2 Digital Wallet
**Endpoint**: `POST /api/payruns/:id/disburse-wallets`
**Process**: Transfer to employee digital wallets

#### 5.3 Batch CSV Export
**Endpoint**: `GET /api/payruns/:id/export-csv`
**Output**: CSV file for manual bank upload

## Key Features Implemented

### 1. Flexible Payroll Frequency
- **Monthly**: Any day 1-31, defaults to last day
- **Weekly**: Monday-Friday only, auto-adjusts weekends
- **Bi-weekly**: Every 2nd Friday

### 2. Automatic Payday Calculation
- Smart calculation based on frequency
- Weekend adjustment for weekly payrolls
- Validation to ensure business days

### 3. Comprehensive Payroll Data Management
- Separate endpoints for Users and Learners
- PATCH endpoints for updating payroll data
- Support for allowances, deductions, bank details

### 4. Tax Compliance
- PAYE calculation with progressive brackets
- UIF and SDL calculations
- ETI (Employment Tax Incentive) support
- Tax exemption handling

### 5. Multi-Employee Support
- Batch processing of multiple employees
- Conflict detection for overlapping periods
- Mixed User/Learner support in same payrun

## API Endpoints Summary

### User Management
- `POST /api/users/onbording` - Create user
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user details
- `PATCH /api/users/:id` - Update user
- `PATCH /api/users/:id/payroll-data` - Update payroll data
- `DELETE /api/users/:id` - Delete user

### Learner Management
- `POST /api/learners/add` - Create learner
- `GET /api/learners` - List learners
- `GET /api/learners/:id` - Get learner details
- `PATCH /api/learners/:id` - Update learner
- `PATCH /api/learners/:id/payroll-data` - Update payroll data
- `DELETE /api/learners/:id` - Delete learner

### Payrun Management
- `POST /api/payruns` - Create payrun
- `GET /api/payruns` - List payruns
- `GET /api/payruns/:id` - Get payrun details
- `POST /api/payruns/:id/calculate` - Calculate payroll
- `POST /api/payruns/:id/submit` - Submit for approval
- `POST /api/payruns/:id/approve` - Approve payrun
- `POST /api/payruns/:id/process` - Process payrun
- `POST /api/payruns/:id/mark-paid` - Mark as paid
- `GET /api/payruns/:id/export-eft` - Export EFT file
- `GET /api/payruns/:id/export-csv` - Export CSV file
- `POST /api/payruns/:id/disburse-wallets` - Disburse to wallets

## Frontend Components

### PayrunCreate Component
- Frequency selection (monthly, weekly, bi-weekly)
- Automatic payday calculation
- Employee selection with availability checking
- Multi-group payrun support

### AddPayrollData Component
- Comprehensive payroll data form
- Support for both Users and Learners
- Real-time validation
- PATCH endpoint integration

### EmployeePayrollEditor Component
- Detailed payroll configuration
- Bank details management
- Tax exemption settings
- Stipend/salary configuration

## Testing Checklist

### Backend Testing
- [x] Model syntax validation
- [x] Controller syntax validation
- [x] Route configuration
- [x] Payday calculation logic
- [x] PATCH endpoint functionality

### Frontend Testing
- [x] Component syntax validation
- [x] API integration
- [x] Form validation
- [x] Frequency selection logic

### Integration Testing
- [ ] End-to-end payroll flow
- [ ] Multi-frequency payrun creation
- [ ] Payroll data updates
- [ ] Payment processing

## Security Considerations

1. **Authentication**: All endpoints require valid JWT token
2. **Authorization**: Role-based access control
3. **Data Validation**: Input sanitization and validation
4. **Audit Logging**: All payroll actions are logged
5. **Sensitive Data**: Bank details and tax information encrypted

## Performance Optimizations

1. **Database Indexing**: Optimized queries for large datasets
2. **Caching**: Employee data caching for frequent lookups
3. **Batch Processing**: Efficient multi-employee processing
4. **Pagination**: Large dataset handling

## Error Handling

1. **Validation Errors**: Clear error messages for invalid inputs
2. **Business Logic Errors**: Conflict detection and resolution
3. **System Errors**: Graceful degradation and recovery
4. **User Feedback**: Real-time error notifications

This comprehensive workflow ensures a smooth, compliant, and efficient payroll processing system that handles both traditional employees and learners with flexible frequency options.