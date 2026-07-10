require("dotenv").config();
const companyName = process.env.COMPANY_NAME;
const CLIENT_WEBSITE = process.env.CLIENT_WEBSITE;
const year = new Date().getFullYear();
const processDate = new Date().toLocaleDateString();

// Helper function to format currency
function formatCurrency(amount, currencySymbol = 'R', decimalCount = 2) {
  // Default to 0 if amount is not a valid number
  const numericAmount = Math.abs(Number(amount) || 0);
  
  // Handle negative numbers
  const sign = Number(amount) < 0 ? '-' : '';
  
  // Format with decimal places and thousand separators
  const formatted = numericAmount.toFixed(decimalCount)
    .replace(/\d(?=(\d{3})+\.)/g, '$&,');
  
  return `${sign}${currencySymbol} ${formatted}`;
}

const forgotPasswordEmailVerificationTemplate = (verificationCode, expiringTime) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify Your Email</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      line-height: 1.6; 
      color: #333; 
      max-width: 600px; 
      margin: 0 auto; 
      padding: 20px;
    }
    .code {
      font-size: 24px; 
      font-weight: bold; 
      letter-spacing: 2px; 
      color: #1a73e8;
      margin: 15px 0;
    }
    .footer { 
      font-size: 12px; 
      color: #666; 
      margin-top: 20px;
    }
  </style>
</head>
<body>
  <p>Your one-time verification code:</p>
  <div class="code">${verificationCode}</div>
  <p>This code expires after ${expiringTime}. If you did not request this, please ignore this email.</p>
  
  <div class="footer">
    <p>This message was sent from ${companyName}.</p>
    <p>© ${new Date().getFullYear()} ${companyName} | All rights reserved.</p>
  </div>
</body>
</html>
  `;
};

const emailVerificationTemplate = (hashedCompanyCode, expiringTime) => {
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="x-apple-disable-message-reformatting" />
      <title></title>
      <link
        href="https://fonts.googleapis.com/css?family=Raleway:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      <link
        href="https://fonts.googleapis.com/css?family=Rubik:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      
    </head>
    <body style="font-family:'Rubik','Raleway', sans-serif;margin:0;padding:0;box-sizing: border-box;line-height:1.5">
      <div style="color:#37474f; background-color:#eeeeee;">
        <div style="background-color:#37474f;display:flex;justify-content:center;align-items:center;padding:1rem;">
          <h1 style="font-weight:bold; font-size:1.28rem;color:white;margin-right:auto">${companyName}</h1>
        </div>
  
        <div style="padding:1.5rem; background-color:white">
          <h1 style="font-size:1.13rem;font-weight:bold;margin-bottom:1rem">Verify your email address</h1>
          <p style="font-size:0.8rem">
            Thanks for using ${companyName}. We want to make sure it's really you. Please click the following link
            to create account, If you don&#39;t want to create an account, you
            can ignore this message.
          </p>                  
          
          <p style="font-size:0.8rem text-align:center;">
            <a href="http://localhost:5173/register?code=${hashedCompanyCode}" style="color:#1a73e8;text-decoration:none;">http://localhost:5173/register?code=${hashedCompanyCode} </a>
          </p>

          <p style="font-size:0.8rem;margin-top:0.2rem; text-align:center;" >
          &#40;This email is valid for ${expiringTime}	&#41;
          </p>
        </div>
        <div style="padding:1rem 1.5rem; background-color:white; border-top:1px solid #bdbdbd;font-size:0.8rem;" >
          <p>
            ${companyName} will never email you and ask you to disclose or verify your
            password, credit card, or banking account number.
          </p>
        </div>
  
        <div style="padding:1rem 1.5rem; font-size:0.75rem;margin-top:0.2rem; text-align:center;">
          <p>This message was produced and distributed by ${companyName}.</p>
          <p>©${year} ${companyName} | All rights reserved.</p>
        </div>
      </div>
    </body>
  </html>`;
};

const adminEmailVerificationTemplate = (companyNumber, email) => {
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="x-apple-disable-message-reformatting" />
      <title></title>
      <link
        href="https://fonts.googleapis.com/css?family=Raleway:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      <link
        href="https://fonts.googleapis.com/css?family=Rubik:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      
    </head>
    <body style="font-family:'Rubik','Raleway', sans-serif;margin:0;padding:0;box-sizing: border-box;line-height:1.5">
      <div style="color:#37474f; background-color:#eeeeee;">
        <div style="background-color:#37474f;display:flex;justify-content:center;align-items:center;padding:1rem;">
          <h1 style="font-weight:bold; font-size:1.28rem;color:white;margin-right:auto">${companyName}</h1>
        </div>
  
        <div style="padding:1.5rem; background-color:white">
          <h1 style="font-size:1.13rem;font-weight:bold;margin-bottom:1rem">Verify your email address</h1>
          <p style="font-size:0.8rem">
            Thanks for using ${companyName}. We want to make sure it's really you. Please click the following link
            to create account, If you don&#39;t want to create an account, you
            can ignore this message.
          </p>                  
          
          <p style="font-size:0.8rem text-align:center;">
            <a href="http://localhost:5173/auth/onboarding?companyNumber=${companyNumber}&email=${email}">
                Click here to Onboard
            </a>
          </p>

          <p style="font-size:0.8rem;margin-top:0.2rem; text-align:center;" >
          &#40;This email is valid for 30 minutes	&#41;
          </p>
        </div>
        <div style="padding:1rem 1.5rem; background-color:white; border-top:1px solid #bdbdbd;font-size:0.8rem;" >
          <p>
            ${companyName} will never email you and ask you to disclose or verify your
            password, credit card, or banking account number.
          </p>
        </div>
  
        <div style="padding:1rem 1.5rem; font-size:0.75rem;margin-top:0.2rem; text-align:center;">
          <p>This message was produced and distributed by ${companyName}.</p>
          <p>©${year} ${companyName} | All rights reserved.</p>
        </div>
      </div>
    </body>
  </html>`;
};

const EmployeeEmailVerificationTemplate = (email, token, companyName = process.env.COMPANY_NAME) => {
  const currentYear = new Date().getFullYear();
  const clientWebsite = process.env.CLIENT_WEBSITE || 'https://yourwebsite.com';
  const onboardingLink = `${clientWebsite}/auth/onboarding?email=${encodeURIComponent(email)}&token=${token}`;
  const expiryHours = process.env.INVITATION_EXPIRY_HOURS || 168; 
  
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Invitation - ${companyName}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
                line-height: 1.6;
                color: #374151;
                background-color: #f9fafb;
                margin: 0;
                padding: 20px;
            }
            
            .email-container {
                max-width: 600px;
                margin: 0 auto;
                background: white;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            }
            
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                padding: 32px 40px;
                text-align: center;
                color: white;
            }
            
            .logo {
                font-size: 28px;
                font-weight: 700;
                margin-bottom: 8px;
                letter-spacing: -0.5px;
            }
            
            .logo-subtitle {
                font-size: 16px;
                font-weight: 400;
                opacity: 0.9;
            }
            
            .content {
                padding: 40px;
            }
            
            .greeting {
                font-size: 24px;
                font-weight: 600;
                color: #111827;
                margin-bottom: 16px;
            }
            
            .message {
                font-size: 16px;
                color: #6b7280;
                margin-bottom: 32px;
                line-height: 1.7;
            }
            
            .highlight {
                color: #111827;
                font-weight: 500;
                background: #f3f4f6;
                padding: 2px 6px;
                border-radius: 4px;
                font-family: 'SF Mono', Monaco, 'Cascadia Mono', monospace;
            }
            
            .cta-button {
                display: inline-block;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-decoration: none;
                padding: 16px 32px;
                border-radius: 8px;
                font-weight: 600;
                font-size: 16px;
                text-align: center;
                margin: 32px 0;
                transition: all 0.3s ease;
                box-shadow: 0 4px 6px rgba(102, 126, 234, 0.2);
            }
            
            .cta-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 8px rgba(102, 126, 234, 0.3);
            }
            
            .expiry-notice {
                background: #fef3c7;
                border-left: 4px solid #f59e0b;
                padding: 16px;
                border-radius: 6px;
                margin: 24px 0;
            }
            
            .expiry-notice strong {
                color: #92400e;
            }
            
            .expiry-notice p {
                margin: 0;
                color: #92400e;
                font-size: 14px;
            }
            
            .alternative-link {
                font-size: 14px;
                color: #6b7280;
                margin-top: 16px;
                word-break: break-all;
            }
            
            .alternative-link a {
                color: #667eea;
                text-decoration: none;
            }
            
            .security-notice {
                background: #f0f9ff;
                border: 1px solid #e0f2fe;
                border-radius: 8px;
                padding: 20px;
                margin-top: 40px;
            }
            
            .security-title {
                display: flex;
                align-items: center;
                gap: 8px;
                font-weight: 600;
                color: #0369a1;
                margin-bottom: 8px;
            }
            
            .security-text {
                font-size: 14px;
                color: #4b5563;
                line-height: 1.5;
            }
            
            .footer {
                background: #f9fafb;
                padding: 32px 40px;
                text-align: center;
                border-top: 1px solid #e5e7eb;
            }
            
            .company-info {
                font-size: 14px;
                color: #6b7280;
                margin-bottom: 16px;
            }
            
            .copyright {
                font-size: 13px;
                color: #9ca3af;
            }
            
            .divider {
                height: 1px;
                background: #e5e7eb;
                margin: 24px 0;
            }
            
            .steps {
                margin: 24px 0;
            }
            
            .step {
                display: flex;
                align-items: flex-start;
                margin-bottom: 16px;
            }
            
            .step-number {
                background: #667eea;
                color: white;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: 600;
                margin-right: 12px;
                flex-shrink: 0;
            }
            
            .step-text {
                font-size: 14px;
                color: #4b5563;
            }
            
            @media (max-width: 600px) {
                body {
                    padding: 12px;
                }
                
                .header {
                    padding: 24px 20px;
                }
                
                .content {
                    padding: 24px;
                }
                
                .greeting {
                    font-size: 20px;
                }
                
                .cta-button {
                    display: block;
                    padding: 14px 24px;
                    font-size: 15px;
                }
            }
        </style>
    </head>
    <body>
        <div class="email-container">
            <div class="header">
                <div class="logo">${companyName}</div>
                <div class="logo-subtitle">Team Invitation</div>
            </div>
            
            <div class="content">
                <h1 class="greeting">You're Invited to Join ${companyName}! 👋</h1>
                
                <p class="message">
                    Hello! You've been invited to create an account at <strong>${companyName}</strong>. 
                    This invitation gives you access to our internal platform where you'll be able to collaborate with the team.
                </p>
                
                <div class="steps">
                    <div class="step">
                        <div class="step-number">1</div>
                        <div class="step-text">Click the button below to start your onboarding process</div>
                    </div>
                    <div class="step">
                        <div class="step-number">2</div>
                        <div class="step-text">Create your account with a secure password</div>
                    </div>
                    <div class="step">
                        <div class="step-number">3</div>
                        <div class="step-text">Complete your profile and get started</div>
                    </div>
                </div>
                
                <div style="text-align: center;">
                    <a href="${onboardingLink}" class="cta-button">
                        🚀 Accept Invitation & Create Account
                    </a>
                </div>
                
                <div class="expiry-notice">
                    <p><strong>⏰ Important:</strong> This invitation link will expire in ${expiryHours / 24} days. Please complete your registration before then.</p>
                </div>
                
                <p class="alternative-link">
                    If the button above doesn't work, copy and paste this link into your browser:<br>
                    <a href="${onboardingLink}">${onboardingLink}</a>
                </p>
                
                <div class="divider"></div>
                
                <div class="security-notice">
                    <div class="security-title">🔒 Security Information</div>
                    <p class="security-text">
                        <strong>${companyName}</strong> will never email you asking for your password, credit card, or banking details. 
                        If you received this invitation unexpectedly, please contact our support team immediately.
                    </p>
                </div>
            </div>
            
            <div class="footer">
                <div class="company-info">
                    This invitation was sent to: <span class="highlight">${email}</span>
                </div>
                <div class="copyright">
                    © ${currentYear} ${companyName}. All rights reserved.<br>
                    This email was sent automatically by the ${companyName} invitation system.
                </div>
            </div>
        </div>
    </body>
    </html>`;
};

const PayslipEmailTemplate = (employee, company, payPeriod) => {
 

    // Calculate payroll details from employee data
    const payrollDetails = {
      basicSalary: employee.salary?.baseSalary || 0,
      bonus: employee.salary?.bonus || 0,
      overtime: employee.salary?.overtime || 0,
      allowances: 0, // Add any additional allowances if available
      grossPay: (employee.salary?.baseSalary || 0) + 
                 (employee.salary?.bonus || 0) + 
                 (employee.salary?.overtime || 0),
      tax: employee.taxInformation?.monthlyTax || 0,
      uif: employee.salary?.deductions?.uif || 0,
      medicalAid: employee.salary?.deductions?.medicalAid || 0,
      pension: employee.salary?.deductions?.retirementFund || 0,
      loanRepayment: 0, // Add loan repayment if available
      totalDeductions: (employee.taxInformation?.monthlyTax || 0) + 
                      (employee.salary?.deductions?.uif || 0) + 
                      (employee.salary?.deductions?.medicalAid || 0) + 
                      (employee.salary?.deductions?.retirementFund || 0),
      netPay: employee.salary?.netSalary || 
             ((employee.salary?.baseSalary || 0) + 
              (employee.salary?.bonus || 0) + 
              (employee.salary?.overtime || 0)) - 
             ((employee.taxInformation?.monthlyTax || 0) + 
              (employee.salary?.deductions?.uif || 0) + 
              (employee.salary?.deductions?.medicalAid || 0) + 
              (employee.salary?.deductions?.retirementFund || 0))
    };
  
  return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your ${payPeriod} Payslip | ${company.name}</title>
      <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&family=Roboto:wght@500&display=swap" rel="stylesheet">
      <style>
        body {
          font-family: 'Open Sans', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          margin: 0;
          padding: 0;
          background-color: #f5f7fa;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background: #ffffff;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        .header {
          background-color: #2c3e50;
          padding: 25px;
          text-align: center;
          color: white;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
          font-family: 'Roboto', sans-serif;
        }
        .header p {
          margin: 5px 0 0;
          font-size: 14px;
          opacity: 0.9;
        }
        .content {
          padding: 25px;
        }
        .greeting {
          font-size: 16px;
          margin-bottom: 20px;
        }
        .section-title {
          font-size: 18px;
          font-weight: 700;
          color: #2c3e50;
          margin: 25px 0 15px;
          padding-bottom: 8px;
          border-bottom: 2px solid #eaeaea;
        }
        .summary-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        .summary-table th {
          background-color: #f8f9fa;
          text-align: left;
          padding: 12px 15px;
          font-weight: 600;
          font-size: 14px;
        }
        .summary-table td {
          padding: 12px 15px;
          border-bottom: 1px solid #eaeaea;
          font-size: 14px;
        }
        .summary-table .highlight {
          background-color: #f8f9fa;
        }
        .summary-table .total-row td {
          font-weight: 700;
          background-color: #f1f8fe;
          border-top: 2px solid #eaeaea;
        }
        .net-pay {
          background-color: #e8f5e9 !important;
          font-size: 16px !important;
          color: #2e7d32 !important;
        }
        .button {
          display: inline-block;
          padding: 12px 24px;
          background-color: #3498db;
          color: white !important;
          text-decoration: none;
          border-radius: 4px;
          font-weight: 600;
          margin: 20px 0;
          text-align: center;
        }
        .footer {
          padding: 20px;
          background-color: #f8f9fa;
          border-top: 1px solid #eaeaea;
          font-size: 12px;
          color: #7f8c8d;
        }
        .confidential {
          background-color: #f8f9fa;
          padding: 15px;
          font-size: 11px;
          color: #95a5a6;
          border-top: 1px solid #eaeaea;
        }
        .bank-details {
          background-color: #f1f8fe;
          padding: 15px;
          border-radius: 4px;
          margin: 20px 0;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1>${company.name}</h1>
          <p>${payPeriod} Payslip Notification</p>
        </div>
        
        <!-- Main Content -->
        <div class="content">
          <p class="greeting">Dear ${employee.firstName},</p>
          
          <h2 class="section-title">Payslip Summary</h2>
          <p>Your payslip for ${payPeriod} (processed on ${processDate}) is ready. Below is a summary of your payment details:</p>
          
          <!-- Earnings Summary -->
          <table class="summary-table">
            <thead>
              <tr>
                <th colspan="2">Earnings</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Basic Salary</td>
                <td>${formatCurrency(payrollDetails.basicSalary)}</td>
              </tr>
              ${payrollDetails.bonus > 0 ? `
              <tr>
                <td>Bonus Payment</td>
                <td>${formatCurrency(payrollDetails.bonus)}</td>
              </tr>
              ` : ''}
              ${payrollDetails.overtime > 0 ? `
              <tr>
                <td>Overtime</td>
                <td>${formatCurrency(payrollDetails.overtime)}</td>
              </tr>
              ` : ''}
              ${payrollDetails.allowances > 0 ? `
              <tr>
                <td>Allowances</td>
                <td>${formatCurrency(payrollDetails.allowances)}</td>
              </tr>
              ` : ''}
              <tr class="total-row">
                <td>Total Earnings</td>
                <td>${formatCurrency(payrollDetails.grossPay)}</td>
              </tr>
            </tbody>
          </table>
          
          <!-- Deductions Summary -->
          <table class="summary-table">
            <thead>
              <tr>
                <th colspan="2">Deductions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>PAYE Tax</td>
                <td>${formatCurrency(payrollDetails.tax)}</td>
              </tr>
              <tr>
                <td>UIF Contribution</td>
                <td>${formatCurrency(payrollDetails.uif)}</td>
              </tr>
              ${payrollDetails.medicalAid > 0 ? `
              <tr>
                <td>Medical Aid</td>
                <td>${formatCurrency(payrollDetails.medicalAid)}</td>
              </tr>
              ` : ''}
              ${payrollDetails.pension > 0 ? `
              <tr>
                <td>Pension Contribution</td>
                <td>${formatCurrency(payrollDetails.pension)}</td>
              </tr>
              ` : ''}
              ${payrollDetails.loanRepayment > 0 ? `
              <tr>
                <td>Loan Repayment</td>
                <td>${formatCurrency(payrollDetails.loanRepayment)}</td>
              </tr>
              ` : ''}
              <tr class="total-row">
                <td>Total Deductions</td>
                <td>${formatCurrency(payrollDetails.totalDeductions)}</td>
              </tr>
            </tbody>
          </table>
          
          <!-- Net Pay -->
          <div class="bank-details">
            <table class="summary-table">
              <tr>
                <td class="net-pay">Net Pay Amount</td>
                <td class="net-pay">${formatCurrency(payrollDetails.netPay)}</td>
              </tr>
            </table>
            <p style="margin-top: 10px;">This amount has been deposited to your ${employee.bankingDetails?.bankName || 'bank'} account (•••• ${employee.bankingDetails?.bankAccountNumber?.slice(-4) || 'XXXX'})</p>
          </div>
          
          <div style="text-align: center;">
            <a href="${company.portalUrl || '#'}" class="button">View Full Payslip in Portal</a>
          </div>
          
          <p style="font-size: 13px; color: #7f8c8d;">
            Please review your attached payslip for complete details. If you notice any discrepancies, 
            contact <a href="mailto:${company.payrollEmail || 'payroll@company.com'}" style="color: #3498db;">Payroll Department</a> 
            within 7 days of receipt.
          </p>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <p>Thank you for being a valued employee of ${company.name}.</p>
        </div>
        
        <div class="confidential">
          <p><strong>CONFIDENTIAL:</strong> This message and any attachments are intended only for the use of the individual or entity to which they are addressed and may contain information that is privileged, confidential and exempt from disclosure under applicable law.</p>
          <p style="margin-top: 5px;">© ${year} ${company.name}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>`;
  };

const CompanyPayrollSummaryTemplate = (company, payrollPeriod, payrollTotals) => {
  
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="x-apple-disable-message-reformatting" />
      <title>${payrollPeriod} Payroll Summary</title>
      <link
        href="https://fonts.googleapis.com/css?family=Raleway:400,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      <link
        href="https://fonts.googleapis.com/css?family=Rubik:400,500,700&display=swap"
        rel="stylesheet"
        type="text/css"
      />
      <style>
        .stats-container {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          margin: 1.5rem 0;
        }
        .stat-card {
          flex: 1;
          min-width: 200px;
          background: #f5f5f5;
          padding: 1rem;
          border-radius: 4px;
        }
        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: #37474f;
        }
        .stat-label {
          font-size: 0.8rem;
          color: #616161;
          margin-top: 0.25rem;
        }
        .notice {
          background: #fff8e1;
          padding: 1rem;
          border-left: 4px solid #ffc107;
          margin: 1rem 0;
          font-size: 0.85rem;
        }
      </style>
    </head>
    <body style="font-family:'Rubik','Raleway', sans-serif;margin:0;padding:0;box-sizing: border-box;line-height:1.5;color:#37474f;">
      <div style="max-width:700px; margin:0 auto; background-color:#eeeeee;">
        <!-- Header -->
        <div style="background-color:#37474f;padding:1.5rem;text-align:center;">
          <h1 style="font-weight:bold; font-size:1.5rem;color:white;margin:0;">${company.name} PAYROLL</h1>
          <p style="color:#cfd8dc;margin:0.5rem 0 0;font-size:0.9rem;">Management Summary Report</p>
        </div>
        
        <!-- Main Content -->
        <div style="padding:1.5rem; background-color:white;">
          <p style="font-size:0.9rem;margin-top:0;">Dear Finance Team,</p>
          
          <h2 style="font-size:1.25rem;font-weight:bold;margin-bottom:0.5rem;">
            ${payrollPeriod} Payroll Processed
          </h2>
          
          <p style="font-size:0.9rem;color:#616161;margin-top:0;">
            Processed on ${processDate} by ${companyName}
          </p>
          
          <!-- Key Stats -->
          <div class="stats-container">
            <div class="stat-card">
              <div class="stat-value">${payrollTotals.totalEmployees}</div>
              <div class="stat-label">Employees Paid</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${formatCurrency(payrollTotals.totalGross)}</div>
              <div class="stat-label">Total Gross Pay</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${formatCurrency(payrollTotals.totalPAYE)}</div>
              <div class="stat-label">Total PAYE</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${formatCurrency(payrollTotals.totalNet)}</div>
              <div class="stat-label">Total Net Pay</div>
            </div>
          </div>
          
          <p style="font-size:0.9rem;">
            The complete payroll register for ${payrollPeriod} is attached to this email, containing:
          </p>
          
          <ul style="font-size:0.9rem;padding-left:1.25rem;">
            <li>Individual employee payslip details</li>
            <li>Departmental breakdown</li>
            <li>Tax and deduction summaries</li>
            <li>Bank payment instructions</li>
            <li>Payroll journal entries</li>
          </ul>
          
          <div class="notice">
            <strong>Action Required:</strong> Please verify the attached payroll register and 
            authorize bank payments by ${payrollPeriod}.
          </div>
          
          <p style="font-size:0.9rem;">
            <strong>Processing Notes:</strong><br>
            ${company.payrollNotes || 'No special notes for this pay period.'}
          </p>
          
          <p style="font-size:0.9rem;margin-top:1.5rem;">
            You may also access this report in the 
            <a href="${company.portalUrl}/payroll" style="color:#37474f;font-weight:500;">Payroll Dashboard</a>.
          </p>
        </div>
        
        <!-- Approval Section -->
        <div style="padding:1.5rem; background-color:#e8f5e9;border-top:1px solid #c8e6c9;">
          <h3 style="font-size:1rem;font-weight:500;margin-top:0;">Approval Status</h3>
          <div style="display:flex;gap:2rem;font-size:0.85rem;">
            <div>
              <strong>Prepared By:</strong><br>
              ${companyName}<br>
              <span style="color:#616161;">${processDate}</span>
            </div>
            <div>
              <strong>Reviewed By:</strong><br>
              <span style="color:#616161;">Pending</span>
            </div>
            <div>
              <strong>Approved By:</strong><br>
              <span style="color:#616161;">Pending</span>
            </div>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="padding:1rem 1.5rem; background-color:white; border-top:1px solid #bdbdbd;font-size:0.75rem;color:#616161;">
          <p>
            <strong>Confidential:</strong> This document contains sensitive payroll information. 
            Distribution should be limited to authorized personnel only.
          </p>
          <p style="text-align:center;margin-top:0.5rem;">
            © ${year} ${company.name} Payroll System | Version ${processDate}
          </p>
        </div>
      </div>
    </body>
  </html>`;
};

const invitationTemplate = (email, name, programme, applicationId) => {
  const year = new Date().getFullYear();
  const companyName = "Mavco Engineering";
  const frontendUrl = process.env.CLIENT_WEBSITE || 'http://localhost:5173';
  
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Application Accepted</title>
      <link href="https://fonts.googleapis.com/css?family=Inter:400,500,600&display=swap" rel="stylesheet">
    </head>
    <body style="margin:0;padding:0;font-family:'Inter',Helvetica,Arial,sans-serif;background:#f9f9f9;">
      <div style="max-width:500px;margin:0 auto;padding:20px;">
        
        <div style="background:#fff;border-radius:12px;padding:32px 28px;box-shadow:0 2px 8px rgba(0,0,0,0.03);border:1px solid #eee;">
          
          <div style="width:56px;height:56px;background:linear-gradient(135deg, #0d9488, #1e293b);border-radius:12px;margin:0 auto 20px auto;display:flex;align-items:center;justify-content:center;">
            <span style="font-size:28px;">🎉</span>
          </div>
          
          <h2 style="font-size:18px;font-weight:600;color:#111;margin:0 0 6px 0;text-align:center;">
            Congratulations ${name}!
          </h2>
          
          <p style="font-size:14px;color:#666;margin:0 0 20px 0;text-align:center;">
            You've been accepted into <strong>${programme}</strong>
          </p>
          
          <div style="height:1px;background:#eee;margin:0 0 20px 0;"></div>
          
          <p style="font-size:14px;color:#555;margin:0 0 20px 0;line-height:1.6;">
            We are pleased to inform you that your application has been reviewed and accepted. 
            Please complete your registration using the link below:
          </p>
          
          <div style="text-align:center;margin-bottom:24px;">
            <a href="${frontendUrl}/auth/onboarding/learners/${applicationId}" 
               style="display:inline-block;background:#0d9488;color:#fff;padding:12px 36px;border-radius:8px;font-size:14px;font-weight:500;text-decoration:none;">
              Complete Registration →
            </a>
          </div>
          
          <p style="font-size:12px;color:#999;text-align:center;margin:0;">
            ⏳ This link expires in 7 days
          </p>
        </div>
        
        <p style="font-size:11px;color:#bbb;text-align:center;margin-top:20px;">
          ©${year} ${companyName} • ${email}
        </p>
      </div>
    </body>
  </html>`;
};

const minimalOtpTemplate = (otpCode, userName) => {
  const year = new Date().getFullYear();
  const companyName = "Mavco Engineering";
  
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your OTP Code</title>
      <link href="https://fonts.googleapis.com/css?family=Inter:400,500,600&display=swap" rel="stylesheet">
    </head>
    <body style="margin:0;padding:0;font-family:'Inter',Helvetica,Arial,sans-serif;background:#f9f9f9;">
      <div style="max-width:400px;margin:0 auto;padding:20px;">
        
        <!-- Simple Card -->
        <div style="background:#fff;border-radius:12px;padding:32px 24px;box-shadow:0 2px 8px rgba(0,0,0,0.03);border:1px solid #eee;">
          
          <!-- Logo Placeholder -->
          <div style="width:40px;height:40px;background:#10b981;border-radius:8px;margin:0 auto 20px auto;"></div>
          
          <h2 style="font-size:16px;font-weight:500;color:#111;margin:0 0 8px 0;text-align:center;">
            Verification Code
          </h2>
          
          <p style="font-size:14px;color:#666;margin:0 0 24px 0;text-align:center;">
            Hello ${userName}, use this code to sign in
          </p>
          
          <!-- OTP Display -->
          <div style="background:#f5f5f5;padding:16px;border-radius:8px;text-align:center;margin-bottom:24px;">
            <span style="font-size:32px;font-weight:500;letter-spacing:8px;color:#10b981;font-family:monospace;">
              ${otpCode}
            </span>
          </div>
          
          <p style="font-size:12px;color:#999;text-align:center;margin:0 0 8px 0;">
            ⏱️ Valid for 10 minutes
          </p>
          
          <p style="font-size:11px;color:#aaa;text-align:center;margin:0;">
            If you didn't request this, please ignore.
          </p>
          
        </div>
        
        <!-- Footer -->
        <p style="font-size:11px;color:#bbb;text-align:center;margin-top:20px;">
          ©${year} ${companyName}
        </p>
      </div>
    </body>
  </html>`;
};


module.exports = {
  forgotPasswordEmailVerificationTemplate, 
  emailVerificationTemplate,
  adminEmailVerificationTemplate,
  EmployeeEmailVerificationTemplate,
  PayslipEmailTemplate,
  CompanyPayrollSummaryTemplate,
  minimalOtpTemplate,
  invitationTemplate
};
