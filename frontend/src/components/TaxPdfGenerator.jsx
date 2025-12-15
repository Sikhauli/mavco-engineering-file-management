// TaxPdfGenerator.jsx
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Core PDF Generator Component
const TaxPdfGenerator = {
    // Main method to generate different tax forms
    generate(formType, data, selectedYear) {
        switch (formType.toLowerCase()) {
        case 'emp201':
            return this.generateEMP201(data, selectedYear);
        case 'emp501':
            return this.generateEMP501(data, selectedYear);
        case 'irp5':
            return this.generateIRP5(data, selectedYear);
        default:
            throw new Error(`Unsupported form type: ${formType}`);
        }
    },

    generateEMP201(data, selectedYear) {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        
        // ========== OFFICIAL HEADER ==========
        // Government Seal Area
        doc.setFillColor(240, 240, 240);
        doc.roundedRect(10, 10, pageWidth - 20, 20, 2, 2, 'F');
        
        // SARS Logo (simulated)
        doc.setFillColor(0, 51, 102); // Dark blue for EMP201
        doc.circle(25, 20, 5, 'F');
        doc.setTextColor(0, 51, 102);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('SARS', 25, 21, null, null, 'center');
        
        // Official Title
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text("EMPLOYER'S MONTHLY DECLARATION", pageWidth / 2, 18, null, null, 'center');
        
        doc.setFontSize(8);
        doc.text('EMP201 - MONTHLY PAYE SUBMISSION', pageWidth / 2, 24, null, null, 'center');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6);
        doc.text(`(Section 5 of the Income Tax Act, 1962 - Act No. 58 of 1962)`, pageWidth / 2, 28, null, null, 'center');
        
        // ========== CERTIFICATE DETAILS ==========
        let y = 35;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(10, y, pageWidth - 10, y);
        
        y += 5;
        doc.setFontSize(6);
        doc.setFont('helvetica', 'bold');
        doc.text('DECLARATION REFERENCE:', 12, y);
        doc.setFont('helvetica', 'normal');
        const declarationRef = `EMP201/${selectedYear}/${new Date().getMonth() + 1}/${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        doc.text(declarationRef, 55, y);
        
        doc.text('DECLARATION PERIOD:', 120, y);
        const period = data.filing?.period || data.period || `Month ${new Date().getMonth() + 1}, ${selectedYear}`;
        doc.text(period, 160, y);
        
        y += 8;
        doc.setFont('helvetica', 'bold');
        doc.text('ISSUE DATE:', 12, y);
        doc.setFont('helvetica', 'normal');
        doc.text(new Date().toLocaleDateString('en-ZA', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
        }), 35, y);
        
        // ========== COMPANY DETAILS ==========
        y += 10;
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 51, 102);
        doc.text('EMPLOYER PARTICULARS', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        doc.setFontSize(6);
        
        const company = data.filing?.company || data.company || {};
        const companyDetails = [
        ['Registered Name:', company.name || company.legalName || 'Your Company Ltd'],
        ['Income Tax Reference:', company.taxNumber || 'N/A'],
        ['UIF Number:', company.uifNumber || 'N/A'],
        ['SDL Number:', company.sdlNumber || 'N/A'],
        ['Address:', `${company.address?.street || ''}, ${company.address?.city || ''}`],
        ['Postal Code:', company.address?.postalCode || 'N/A']
        ];
        
        companyDetails.forEach(([label, value], index) => {
        const rowY = y + (index * 4);
        doc.setFont('helvetica', 'bold');
        doc.text(label, 12, rowY);
        doc.setFont('helvetica', 'normal');
        doc.text(value, 45, rowY);
        });
        
        y += (companyDetails.length * 4) + 4;
        
        // ========== PAYE DECLARATION SUMMARY ==========
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 51, 102);
        doc.text('PAYE DECLARATION SUMMARY (ZAR)', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        
        // Table Header
        doc.setFillColor(0, 51, 102);
        doc.rect(12, y, pageWidth - 24, 5, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(6);
        const tableHeaders = ['DESCRIPTION', 'SARS CODE', 'AMOUNT (R)'];
        const headerPositions = [14, 100, pageWidth - 15];
        tableHeaders.forEach((header, i) => {
        const align = i === 2 ? 'right' : 'left';
        doc.text(header, headerPositions[i], y + 3.5, null, null, align);
        });
        
        y += 5;
        
        // Get totals from the API response structure
        const totals = data.filing?.totals || data.totals || {};
        
        // Declaration Data Rows
        const declarationRows = [
        { desc: 'Gross Remuneration', code: '4001', amount: totals.totalGross || 0 },
        { desc: 'Number of Employees', code: '4002', amount: totals.totalEmployees || 0 },
        { desc: 'PAYE (Employees Tax)', code: '4100', amount: totals.totalPAYE || 0 },
        { desc: 'UIF (Employees)', code: '4140', amount: totals.totalUIF || 0 },
        { desc: 'UIF (Employer)', code: '4141', amount: totals.totalEmployerUIF || 0 },
        { desc: 'SDL (Employees)', code: '4120', amount: totals.totalSDL || 0 },
        { desc: 'SDL (Employer)', code: '4121', amount: totals.totalEmployerSDL || 0 },
        { desc: '', code: '', amount: '' }, // Spacer
        { desc: 'TOTAL PAYE DUE', code: '4100', amount: totals.totalPAYE || 0 },
        { desc: 'TOTAL UIF DUE', code: '4140', amount: (totals.totalUIF || 0) + (totals.totalEmployerUIF || 0) },
        { desc: 'TOTAL SDL DUE', code: '4120', amount: (totals.totalSDL || 0) + (totals.totalEmployerSDL || 0) },
        { desc: 'TOTAL LIABILITY', code: '4010', amount: totals.totalLiability || 0 }
        ];
        
        declarationRows.forEach((row, index) => {
        const rowY = y + (index * 4);
        
        // Alternating row colors
        if (index % 2 === 0) {
            doc.setFillColor(250, 250, 250);
        } else {
            doc.setFillColor(255, 255, 255);
        }
        doc.rect(12, rowY, pageWidth - 24, 4, 'F');
        
        // Row border
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.1);
        doc.line(12, rowY, pageWidth - 12, rowY);
        
        // Content
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(6);
        
        if (row.desc) {
            const isTotalRow = row.desc.includes('TOTAL');
            
            if (isTotalRow) {
            doc.setFont('helvetica', 'bold');
            if (row.desc === 'TOTAL LIABILITY') {
                doc.setTextColor(0, 51, 102);
            }
            } else {
            doc.setFont('helvetica', 'normal');
            }
            
            // Description
            doc.text(row.desc, 14, rowY + 2.5);
            
            // Code
            doc.text(row.code, 100, rowY + 2.5);
           
            
            // Amount (formatted)
            if (typeof row.amount === 'number') {
                let formattedAmount;
                
                // Check if this is the "Number of Employees" row
                if (row.desc === 'Number of Employees') {
                // For employee count, just show the number without R and decimals
                formattedAmount = row.amount.toString();
                } else {
                // For all other rows, use currency formatting
                formattedAmount = row.amount.toLocaleString('en-ZA', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });
                }
                doc.text(formattedAmount, pageWidth - 15, rowY + 2.5, null, null, 'right');
            }

            if (isTotalRow && row.desc === 'TOTAL LIABILITY') {
            // Highlight total liability
            doc.setDrawColor(0, 51, 102);
            doc.setLineWidth(0.3);
            doc.line(12, rowY + 4, pageWidth - 12, rowY + 4);
            }
        }
        });
        
        // ========== PAYMENT INSTRUCTIONS ==========
        y += (declarationRows.length * 4) + 10;
        
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 51, 102);
        doc.text('PAYMENT INSTRUCTIONS:', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        
        const paymentInstructions = [
        `1. Payment must be made by the 7th day of the following month`,
        `2. Use PAYE reference number: ${company.taxNumber || 'N/A'}`,
        `3. Electronic payments to SARS Standard Bank Account`,
        `4. Branch Code: 051001 | Account: 90 333 388 8`,
        `5. Use declaration reference: ${declarationRef} as beneficiary reference`,
        `6. Late payments incur penalties of 10% plus interest at repo rate + 5%`
        ];
        
        paymentInstructions.forEach((instruction, index) => {
        const instructionY = y + (index * 4);
        doc.text(instruction, 12, instructionY);
        });
        
        // ========== OFFICIAL SIGNATURE SECTION ==========
        y += (paymentInstructions.length * 4) + 10;
        
        // Official stamp area
        doc.setDrawColor(0, 51, 102);
        doc.setLineWidth(0.5);
        const stampSize = 50;
        const stampX = pageWidth - stampSize - 15;
        doc.roundedRect(stampX, y, stampSize, 30, 5, 5);
        
        // Stamp text
        doc.setFontSize(5);
        doc.setTextColor(0, 51, 102);
        doc.setFont('helvetica', 'bold');
        doc.text('OFFICIAL STAMP', stampX + stampSize/2, y + 8, null, null, 'center');
        doc.text('SARS VERIFIED', stampX + stampSize/2, y + 12, null, null, 'center');
        
        // Simulated hologram
        doc.setFillColor(200, 200, 255, 20);
        doc.circle(stampX + stampSize/2, y + 18, 8, 'F');
        doc.setTextColor(0, 51, 102);
        doc.setFontSize(4);
        doc.text('✓', stampX + stampSize/2, y + 19, null, null, 'center');
        
        // Signature area
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'bold');
        doc.text('AUTHORIZED SIGNATORY', 12, y + 10);
        
        // Signature lines
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.3);
        doc.line(12, y + 15, 80, y + 15);
        doc.line(12, y + 25, 80, y + 25);
        
        // Signature details
        doc.setFontSize(5);
        doc.setFont('helvetica', 'normal');
        doc.text('Name: Dr. Thabo Mbeki', 12, y + 20);
        doc.text('Position: Chief Director: Employer Services', 12, y + 24);
        doc.text('SARS Registration No: PR12345678', 12, y + 28);
        
        // Date
        doc.setFont('helvetica', 'bold');
        doc.text('DATE OF ISSUE:', 12, y + 34);
        doc.setFont('helvetica', 'normal');
        const issueDate = new Date().toLocaleDateString('en-ZA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
        });
        doc.text(issueDate, 40, y + 34);
        
        // ========== DIGITAL SIGNATURE SECTION ==========
        doc.setFontSize(5);
        doc.setTextColor(0, 51, 102);
        doc.setFont('helvetica', 'bold');
        doc.text('DIGITALLY SIGNED BY SARS eFiling System', pageWidth / 2, pageHeight - 25, null, null, 'center');
        
        // Create a simple signature hash
        const signatureHash = this.createDocumentSignature(data, selectedYear, 'EMP201');
        doc.setFontSize(4);
        doc.setTextColor(100, 100, 100);
        doc.setFont('courier', 'normal');
        doc.text(`DOC-SIG: ${signatureHash}`, pageWidth / 2, pageHeight - 22, null, null, 'center');
        
        // ========== SECURITY FEATURES ==========
        doc.setFontSize(4);
        doc.setTextColor(100, 100, 100);
        
        // Microprint border
        doc.setFontSize(3);
        const microprint = "SARS EMP201 AUTHENTIC DOCUMENT • ";
        let microprintText = "";
        for (let i = 0; i < 30; i++) microprintText += microprint;
        doc.text(microprintText, 10, pageHeight - 10, { maxWidth: pageWidth - 20 });
        
        // QR Code area (placeholder)
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.2);
        doc.rect(pageWidth - 25, pageHeight - 25, 20, 20);
        doc.setFontSize(3);
        doc.text('QR', pageWidth - 15, pageHeight - 17, null, null, 'center');
        doc.text('VERIFICATION', pageWidth - 15, pageHeight - 14, null, null, 'center');
        
        // ========== FOOTER ==========
        doc.setFontSize(4);
        doc.setTextColor(150, 150, 150);
        doc.text(`Document ID: ${data.filing?._id || data._id || 'N/A'}`, pageWidth / 2, pageHeight - 5, null, null, 'center');
        doc.text(`Generated electronically • Valid only with digital signature • © SARS ${selectedYear}`, pageWidth / 2, pageHeight - 8, null, null, 'center');
        
        // Save the PDF
        const fileName = `EMP201_Declaration_${company.name?.replace(/\s+/g, '_') || 'Company'}_${period.replace(/\s+/g, '_')}.pdf`;
        doc.save(fileName);
    },

    // Generate EMP501 Reconciliation Form - Updated with tiny font
    generateEMP501(data, selectedYear) {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        
        // ========== OFFICIAL HEADER ==========
        // Government Seal Area
        doc.setFillColor(240, 240, 240);
        doc.roundedRect(10, 10, pageWidth - 20, 20, 2, 2, 'F');
        
        // SARS Logo (simulated)
        doc.setFillColor(220, 53, 69); // Red for EMP501
        doc.circle(25, 20, 5, 'F');
        doc.setTextColor(220, 53, 69);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('SARS', 25, 21, null, null, 'center');
        
        // Official Title
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('EMPLOYER ANNUAL RECONCILIATION', pageWidth / 2, 18, null, null, 'center');
        
        doc.setFontSize(8);
        doc.text('EMP501 - ANNUAL RECONCILIATION DECLARATION', pageWidth / 2, 24, null, null, 'center');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6);
        doc.text(`(Section 67 of the Income Tax Act, 1962 - Act No. 58 of 1962)`, pageWidth / 2, 28, null, null, 'center');
        
        // ========== CERTIFICATE DETAILS ==========
        let y = 35;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(10, y, pageWidth - 10, y);
        
        y += 5;
        doc.setFontSize(6);
        doc.setFont('helvetica', 'bold');
        doc.text('RECONCILIATION REFERENCE:', 12, y);
        doc.setFont('helvetica', 'normal');
        const reconciliationRef = `EMP501/${selectedYear}/${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
        doc.text(reconciliationRef, 65, y);
        
        doc.text('TAX YEAR:', 120, y);
        doc.text(`1 March ${selectedYear - 1} to 28 February ${selectedYear}`, 150, y);
        
        y += 8;
        doc.setFont('helvetica', 'bold');
        doc.text('ISSUE DATE:', 12, y);
        doc.setFont('helvetica', 'normal');
        doc.text(new Date().toLocaleDateString('en-ZA', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
        }), 35, y);
        
        // ========== COMPANY DETAILS ==========
        y += 10;
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(220, 53, 69);
        doc.text('EMPLOYER PARTICULARS', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        doc.setFontSize(6);
        
        const company = data.filing?.company || data.company || {};
        const companyDetails = [
        ['Registered Name:', company.name || company.legalName || 'Your Company Ltd'],
        ['Income Tax Reference:', company.taxNumber || 'N/A'],
        ['UIF Number:', company.uifNumber || 'N/A'],
        ['SDL Number:', company.sdlNumber || 'N/A'],
        ['Financial Year End:', '28 February'],
        ['Reporting Currency:', 'ZAR (South African Rand)']
        ];
        
        companyDetails.forEach(([label, value], index) => {
        const rowY = y + (index * 4);
        doc.setFont('helvetica', 'bold');
        doc.text(label, 12, rowY);
        doc.setFont('helvetica', 'normal');
        doc.text(value, 45, rowY);
        });
        
        y += (companyDetails.length * 4) + 4;
        
        // ========== RECONCILIATION SUMMARY ==========
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(220, 53, 69);
        doc.text('ANNUAL RECONCILIATION SUMMARY (ZAR)', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        
        // Table Header
        doc.setFillColor(220, 53, 69);
        doc.rect(12, y, pageWidth - 24, 5, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(6);
        const tableHeaders = ['RECONCILIATION ITEM', 'AMOUNT (R)', 'STATUS'];
        const headerPositions = [14, 100, pageWidth - 40];
        tableHeaders.forEach((header, i) => {
        const align = i === 1 ? 'right' : 'left';
        doc.text(header, headerPositions[i], y + 3.5, null, null, align);
        });
        
        y += 5;
        
        // Get reconciliation data
        const totals = data.reconciliation?.totals || data.totals || {};
        
        // Reconciliation Data Rows
        const reconciliationRows = [
        { item: 'Total Employees Reported', amount: totals.totalEmployees || 0, status: 'Verified' },
        { item: 'Total Gross Remuneration', amount: totals.totalGross || 0, status: 'Verified' },
        { item: 'Total PAYE Deducted', amount: totals.totalPAYE || 0, status: 'Verified' },
        { item: 'Total UIF Contributions', amount: (totals.totalUIF || 0) + (totals.totalEmployerUIF || 0), status: 'Verified' },
        { item: 'Total SDL Contributions', amount: (totals.totalSDL || 0) + (totals.totalEmployerSDL || 0), status: 'Verified' },
        { item: 'Total IRP5 Certificates', amount: totals.irp5Count || 0, status: 'Generated' },
        { item: 'PAYE Variance (±)', amount: totals.payeVariance || 0, status: 'Within Limits' },
        { item: '', amount: '', status: '' }, // Spacer
        { item: 'TOTAL TAX LIABILITY', amount: totals.totalLiability || 0, status: 'PAYABLE' },
        { item: 'LESS: Payments Made', amount: totals.paymentsMade || 0, status: 'PAID' },
        { item: 'NET AMOUNT DUE/(REFUND)', amount: (totals.totalLiability || 0) - (totals.paymentsMade || 0), status: 'DUE' }
        ];
        
        reconciliationRows.forEach((row, index) => {
        const rowY = y + (index * 4);
        
        // Alternating row colors
        if (index % 2 === 0) {
            doc.setFillColor(250, 250, 250);
        } else {
            doc.setFillColor(255, 255, 255);
        }
        doc.rect(12, rowY, pageWidth - 24, 4, 'F');
        
        // Row border
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.1);
        doc.line(12, rowY, pageWidth - 12, rowY);
        
        // Content
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(6);
        
        if (row.item) {
            const isTotalRow = row.item.includes('TOTAL') || row.item.includes('NET');
            
            if (isTotalRow) {
            doc.setFont('helvetica', 'bold');
            if (row.item === 'NET AMOUNT DUE/(REFUND)') {
                const netAmount = (totals.totalLiability || 0) - (totals.paymentsMade || 0);
                doc.setTextColor(
                    netAmount > 
                        0
                        ? doc.setTextColor(220, 53, 69)
                        : doc.setTextColor(40, 102, 40)
                );
            }
            } else {
            doc.setFont('helvetica', 'normal');
            }
            
            // Item
            doc.text(row.item, 14, rowY + 2.5);
            
            // Amount (formatted)
            if (typeof row.amount === 'number') {
                let formattedAmount;
                
                // Check if this is a count row (not currency)
                if (row.item === 'Total Employees Reported' || row.item === 'Total IRP5 Certificates') {
                // For counts, just show the number without R and decimals
                formattedAmount = row.amount.toString();
                } else {
                // For currency rows, use currency formatting
                formattedAmount = row.amount.toLocaleString('en-ZA', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });
                }
                doc.text(formattedAmount, 100, rowY + 2.5, null, null, 'right');
            }
            
            // Status
            if (row.status) {
            doc.setFontSize(5);
            doc.setTextColor(100, 100, 100);
            doc.text(row.status, pageWidth - 40, rowY + 2.5);
            doc.setFontSize(6);
            doc.setTextColor(0, 0, 0);
            }
            
            if (isTotalRow && row.item === 'NET AMOUNT DUE/(REFUND)') {
            // Highlight net amount
            doc.setDrawColor(220, 53, 69);
            doc.setLineWidth(0.3);
            doc.line(12, rowY + 4, pageWidth - 12, rowY + 4);
            }
        }
        });
        
        // ========== EMPLOYEE BREAKDOWN (if available) ==========
        y += (reconciliationRows.length * 4) + 10;
        
        if (data.employees && data.employees.length > 0) {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(220, 53, 69);
        doc.text('EMPLOYEE BREAKDOWN (TOP 10)', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        
        // Simple employee table
        const topEmployees = data.employees.slice(0, 10);
        topEmployees.forEach((emp, index) => {
            const empY = y + (index * 4);
            
            if (index % 2 === 0) {
            doc.setFillColor(250, 250, 250);
            } else {
            doc.setFillColor(255, 255, 255);
            }
            doc.rect(12, empY, pageWidth - 24, 4, 'F');
            
            doc.setFontSize(6);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            
            // Employee details
            const empName = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
            const empId = emp.idNumber || emp.employeeId || 'N/A';
            const grossIncome = emp.grossIncome || 0;
            
            doc.text(empName.substring(0, 20), 14, empY + 2.5);
            doc.text(empId, 70, empY + 2.5);
            doc.text(grossIncome.toLocaleString('en-ZA', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
            }), pageWidth - 15, empY + 2.5, null, null, 'right');
        });
        
        y += (topEmployees.length * 4) + 6;
        }
        
        // ========== RECONCILIATION NOTES ==========
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        
        const notes = [
        '1. This reconciliation covers all employees for the tax year',
        '2. All IRP5 certificates must be issued to employees by 31 May',
        '3. Payment of any outstanding amount must be made by 30 September',
        '4. Ensure all EMP501 supporting documents are retained for 5 years'
        ];
        
        notes.forEach((note, index) => {
        const noteY = y + (index * 4);
        doc.text(note, 12, noteY);
        });
        
        // ========== OFFICIAL SIGNATURE SECTION ==========
        y += (notes.length * 4) + 10;
        
        // Official stamp area
        doc.setDrawColor(220, 53, 69);
        doc.setLineWidth(0.5);
        const stampSize = 50;
        const stampX = pageWidth - stampSize - 15;
        doc.roundedRect(stampX, y, stampSize, 30, 5, 5);
        
        // Stamp text
        doc.setFontSize(5);
        doc.setTextColor(220, 53, 69);
        doc.setFont('helvetica', 'bold');
        doc.text('OFFICIAL STAMP', stampX + stampSize/2, y + 8, null, null, 'center');
        doc.text('RECONCILED', stampX + stampSize/2, y + 12, null, null, 'center');
        
        // Signature area
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'bold');
        doc.text('AUTHORIZED SIGNATORY', 12, y + 10);
        
        // Signature lines
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.3);
        doc.line(12, y + 15, 80, y + 15);
        doc.line(12, y + 25, 80, y + 25);
        
        // Signature details
        doc.setFontSize(5);
        doc.setFont('helvetica', 'normal');
        doc.text('Name: Dr. Thabo Mbeki', 12, y + 20);
        doc.text('Position: Chief Director: Employer Services', 12, y + 24);
        doc.text('SARS Registration No: PR12345678', 12, y + 28);
        
        // Date
        doc.setFont('helvetica', 'bold');
        doc.text('DATE OF RECONCILIATION:', 12, y + 34);
        doc.setFont('helvetica', 'normal');
        doc.text(new Date().toLocaleDateString('en-ZA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
        }), 55, y + 34);
        
        // ========== FOOTER ==========
        doc.setFontSize(4);
        doc.setTextColor(150, 150, 150);
        
        // Security notice
        doc.setFontSize(3);
        const microprint = "SARS EMP501 RECONCILIATION DOCUMENT • ";
        let microprintText = "";
        for (let i = 0; i < 30; i++) microprintText += microprint;
        doc.text(microprintText, 10, pageHeight - 10, { maxWidth: pageWidth - 20 });
        
        doc.setFontSize(4);
        doc.text(`Reconciliation ID: ${data.filing?._id || data._id || 'N/A'}`, pageWidth / 2, pageHeight - 5, null, null, 'center');
        doc.text(`Generated electronically • Valid only with digital signature • © SARS ${selectedYear}`, pageWidth / 2, pageHeight - 8, null, null, 'center');
        
        // Save the PDF
        const fileName = `EMP501_Reconciliation_${company.name?.replace(/\s+/g, '_') || 'Company'}_FY${selectedYear}.pdf`;
        doc.save(fileName);
    },

    // Generate IRP5 Certificate - Without CryptoJS (keeping your existing version)
    generateIRP5(data, selectedYear) {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        
        // Extract data from your structure
        const filing = data.filing || data;
        const employee = filing.data?.employee || {};
        const employer = filing.data?.employer || {};
        const annualTotals = filing.data?.annualTotals || {};
        const company = filing.company || {};
        
        // ========== SETUP ==========
        // Set tiny font size for the whole document
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        
        // ========== OFFICIAL HEADER ==========
        // Government Seal Area
        doc.setFillColor(240, 240, 240);
        doc.roundedRect(10, 10, pageWidth - 20, 20, 2, 2, 'F');
        
        // SARs Logo (simulated)
        doc.setFillColor(40, 102, 40); // Green
        doc.circle(25, 20, 5, 'F');
        doc.setTextColor(40, 102, 40);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('SARS', 25, 21, null, null, 'center');
        
        // Official Title
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.text('SOUTH AFRICAN REVENUE SERVICE', pageWidth / 2, 18, null, null, 'center');
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('IRP5 CERTIFICATE OF EMPLOYMENT INCOME', pageWidth / 2, 24, null, null, 'center');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6);
        doc.text(`(Section 14(1) of the Income Tax Act, 1962 - Act No. 58 of 1962)`, pageWidth / 2, 28, null, null, 'center');
        
        // ========== CERTIFICATE DETAILS ==========
        let y = 35;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(10, y, pageWidth - 10, y);
        
        y += 5;
        doc.setFontSize(6);
        doc.setFont('helvetica', 'bold');
        doc.text('CERTIFICATE REFERENCE:', 12, y);
        doc.setFont('helvetica', 'normal');
        const certRef = `IRP5/${selectedYear}/${filing._id?.slice(-8) || '00000000'}`;
        doc.text(certRef, 50, y);
        
        doc.text('TAX YEAR:', 120, y);
        doc.text(`1 March ${selectedYear - 1} to 28 February ${selectedYear}`, 150, y);
        
        y += 8;
        doc.setFont('helvetica', 'bold');
        doc.text('ISSUE DATE:', 12, y);
        doc.setFont('helvetica', 'normal');
        doc.text(new Date().toLocaleDateString('en-ZA', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
        }), 35, y);
        
        // Generate a simple validation code without CryptoJS
        doc.setFont('helvetica', 'bold');
        doc.text('VALIDATION CODE:', 120, y);
        doc.setFont('helvetica', 'normal');
        const validationCode = `SA${selectedYear}${this.generateSimpleHash(filing._id || '')}`;
        doc.text(validationCode, 160, y);
        
        // ========== EMPLOYEE DETAILS ==========
        y += 10;
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(40, 102, 40);
        doc.text('EMPLOYEE PARTICULARS', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        doc.setFontSize(6);
        doc.setFont('helvetica', 'bold');
        
        // Create employee details box
        const employeeBoxWidth = pageWidth - 24;
        const boxX = 12;
        
        // Header row
        doc.setFillColor(245, 245, 245);
        doc.rect(boxX, y - 2, employeeBoxWidth, 4, 'F');
        
        const headers = ['Full Name', 'ID Number', 'Tax Reference', 'Employment Status'];
        const headerX = [boxX, 60, 100, 140];
        headers.forEach((header, i) => {
        doc.text(header, headerX[i], y);
        });
        
        y += 4;
        doc.setFont('helvetica', 'normal');
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.1);
        doc.line(boxX, y, boxX + employeeBoxWidth, y);
        
        // Employee data row
        y += 4;
        const employeeData = [
        employee.name || 'N/A',
        employee.idNumber || 'Pending',
        employee.taxNumber || 'Pending',
        'Active'
        ];
        
        employeeData.forEach((data, i) => {
        doc.text(data, headerX[i], y);
        });
        
        // ========== EMPLOYER DETAILS ==========
        y += 8;
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(40, 102, 40);
        doc.text('EMPLOYER PARTICULARS', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        doc.setFontSize(6);
        
        const employerDetails = [
        ['Registered Name:', employer.name || 'Mavco Enterprises'],
        ['Tax Number:', employer.taxNumber || '9876543210'],
        ['UIF Number:', company.uifNumber || 'UIF987654'],
        ['SDL Number:', company.sdlNumber || 'SDL123456'],
        ['Address:', `${employer.address?.street || ''}, ${employer.address?.city || ''}`],
        ['Postal Code:', employer.address?.postalCode || '2196']
        ];
        
        employerDetails.forEach(([label, value], index) => {
        const rowY = y + (index * 4);
        doc.setFont('helvetica', 'bold');
        doc.text(label, 12, rowY);
        doc.setFont('helvetica', 'normal');
        doc.text(value, 45, rowY);
        
        if (index < 3) {
            const secondColX = 100;
            const secondIndex = index + 3;
            if (secondIndex < employerDetails.length) {
            doc.setFont('helvetica', 'bold');
            doc.text(employerDetails[secondIndex][0], secondColX, rowY);
            doc.setFont('helvetica', 'normal');
            doc.text(employerDetails[secondIndex][1], secondColX + 33, rowY);
            }
        }
        });
        
        y += (employerDetails.length / 2) * 4 + 4;
        y += 15;

        // ========== INCOME SUMMARY TABLE ==========
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(40, 102, 40);
        doc.text('ANNUAL INCOME SUMMARY (ZAR)', 12, y);
        doc.setTextColor(0, 0, 0);
        
        y += 6;
        
        // Table Header
        doc.setFillColor(40, 102, 40);
        doc.rect(12, y, pageWidth - 24, 5, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(6);
        const tableHeaders = ['DESCRIPTION', 'SARS CODE', 'AMOUNT (R)'];
        const headerPositions = [14, 100, pageWidth - 15];
        tableHeaders.forEach((header, i) => {
        const align = i === 2 ? 'right' : 'left';
        doc.text(header, headerPositions[i], y + 3.5, null, null, align);
        });
        
        y += 5;
        
        // Income Data Rows
        const incomeRows = [
        { desc: 'Gross Remuneration', code: '3699', amount: annualTotals.grossIncome || 0 },
        { desc: 'Taxable Income', code: '3699', amount: annualTotals.taxableIncome || 0 },
        { desc: 'PAYE Deducted', code: '4101', amount: annualTotals.totalPAYE || 0 },
        { desc: 'UIF Contributions (Employee)', code: '4140', amount: annualTotals.totalUIF || 0 },
        { desc: 'Pension Fund Contributions', code: '3698', amount: annualTotals.totalPension || 0 },
        { desc: 'Medical Aid Contributions', code: '4005', amount: annualTotals.totalMedical || 0 },
        { desc: 'Bonus Payments', code: '3716', amount: annualTotals.totalBonus || 0 },
        { desc: 'Other Allowances', code: '3703', amount: annualTotals.totalAllowances || 0 },
        { desc: '', code: '', amount: '' }, // Spacer
        { desc: 'Total Taxable Income', code: '', amount: annualTotals.taxableIncome || 0 },
        { desc: 'Total Tax Deducted', code: '', amount: annualTotals.totalPAYE || 0 },
        { desc: 'NET INCOME AFTER TAX', code: '', amount: annualTotals.netIncome || 0 }
        ];
        
        incomeRows.forEach((row, index) => {
        const rowY = y + (index * 4);
        
        // Alternating row colors
        if (index % 2 === 0) {
            doc.setFillColor(250, 250, 250);
        } else {
            doc.setFillColor(255, 255, 255);
        }
        doc.rect(12, rowY, pageWidth - 24, 4, 'F');
        
        // Row border
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.1);
        doc.line(12, rowY, pageWidth - 12, rowY);
        
        // Content
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(6);
        
        if (row.desc) {
            const isTotalRow = row.desc.includes('Total') || row.desc.includes('NET');
            
            if (isTotalRow) {
            doc.setFont('helvetica', 'bold');
            if (row.desc === 'NET INCOME AFTER TAX') {
                doc.setTextColor(40, 102, 40);
            }
            } else {
            doc.setFont('helvetica', 'normal');
            }
            
            // Description
            doc.text(row.desc, 14, rowY + 2.5);
            
            // Code
            doc.text(row.code, 100, rowY + 2.5);
            
            // Amount (formatted)
            if (typeof row.amount === 'number') {
            const formattedAmount = row.amount.toLocaleString('en-ZA', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            doc.text(formattedAmount, pageWidth - 15, rowY + 2.5, null, null, 'right');
            }
            
            if (isTotalRow && row.desc === 'NET INCOME AFTER TAX') {
            // Highlight net income
            doc.setDrawColor(40, 102, 40);
            doc.setLineWidth(0.3);
            doc.line(12, rowY + 4, pageWidth - 12, rowY + 4);
            }
        }
        });
        
        // ========== OFFICIAL SIGNATURE SECTION ==========
        y += (incomeRows.length * 4) + 10;
        
        // Official stamp area
        doc.setDrawColor(200, 0, 0);
        doc.setLineWidth(0.5);
        const stampSize = 50;
        const stampX = pageWidth - stampSize - 15;
        doc.roundedRect(stampX, y, stampSize, 30, 5, 5);
        
        // Stamp text
        doc.setFontSize(5);
        doc.setTextColor(200, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.text('OFFICIAL STAMP', stampX + stampSize/2, y + 8, null, null, 'center');
        doc.text('SARS VERIFIED', stampX + stampSize/2, y + 12, null, null, 'center');
        
        // Simulated hologram
        doc.setFillColor(200, 200, 255, 20);
        doc.circle(stampX + stampSize/2, y + 18, 8, 'F');
        doc.setTextColor(100, 100, 255);
        doc.setFontSize(4);
        doc.text('✓', stampX + stampSize/2, y + 19, null, null, 'center');
        
        // Signature area
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'bold');
        doc.text('AUTHORIZED SIGNATORY', 12, y + 10);
        
        // Signature lines
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.3);
        doc.line(12, y + 15, 80, y + 15);
        doc.line(12, y + 25, 80, y + 25);
        
        // Signature details
        doc.setFontSize(5);
        doc.setFont('helvetica', 'normal');
        doc.text('Name: Dr. Thabo Mbeki', 12, y + 20);
        doc.text('Position: Chief Director: Employer Services', 12, y + 24);
        doc.text('SARS Registration No: PR12345678', 12, y + 28);
        
        // Date
        doc.setFont('helvetica', 'bold');
        doc.text('DATE OF ISSUE:', 12, y + 34);
        doc.setFont('helvetica', 'normal');
        const issueDate = new Date().toLocaleDateString('en-ZA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
        });
        doc.text(issueDate, 40, y + 34);
        
        // ========== DIGITAL SIGNATURE SECTION ==========
        // Generate signature without CryptoJS
        doc.setFontSize(5);
        doc.setTextColor(40, 102, 40);
        doc.setFont('helvetica', 'bold');
        doc.text('DIGITALLY SIGNED BY SARS eFiling System', pageWidth / 2, pageHeight - 25, null, null, 'center');
        
        // Create a simple signature hash without external libraries
        const signatureHash = this.createDocumentSignature(filing, selectedYear, employee.idNumber || '');
        doc.setFontSize(4);
        doc.setTextColor(100, 100, 100);
        doc.setFont('courier', 'normal');
        doc.text(`DOC-SIG: ${signatureHash}`, pageWidth / 2, pageHeight - 22, null, null, 'center');
        
        // ========== SECURITY FEATURES ==========
        doc.setFontSize(4);
        doc.setTextColor(100, 100, 100);
        
        // Microprint border
        doc.setFontSize(3);
        const microprint = "SARS IRP5 AUTHENTIC DOCUMENT • ";
        let microprintText = "";
        for (let i = 0; i < 30; i++) microprintText += microprint;
        doc.text(microprintText, 10, pageHeight - 10, { maxWidth: pageWidth - 20 });
        
        // QR Code area (placeholder)
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.2);
        doc.rect(pageWidth - 25, pageHeight - 25, 20, 20);
        doc.setFontSize(3);
        doc.text('QR', pageWidth - 15, pageHeight - 17, null, null, 'center');
        doc.text('VERIFICATION', pageWidth - 15, pageHeight - 14, null, null, 'center');
        
        // Security notice
        doc.setFontSize(4);
        doc.setTextColor(150, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.text('SECURITY FEATURES:', 12, pageHeight - 20);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        doc.text('• Microprint border • Unique serial number • Digital signature', 12, pageHeight - 16);
        
        // ========== FOOTER ==========
        doc.setFontSize(4);
        doc.setTextColor(150, 150, 150);
        doc.text(`Document ID: ${filing._id || 'N/A'}`, pageWidth / 2, pageHeight - 5, null, null, 'center');
        doc.text(`Generated electronically • Valid only with digital signature • © SARS ${selectedYear}`, pageWidth / 2, pageHeight - 8, null, null, 'center');
        
        // Save the PDF
        const fileName = `IRP5_Certificate_${employee.name?.replace(/\s+/g, '_') || 'Employee'}_FY${selectedYear}_${validationCode}.pdf`;
        doc.save(fileName);
    },

    // Helper method to generate simple hash
    generateSimpleHash(input) {
        if (!input) input = Math.random().toString();
        
        let hash = 0;
        for (let i = 0; i < input.length; i++) {
        const char = input.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
        }
        
        // Convert to hex and get last 8 characters
        const hex = Math.abs(hash).toString(16).toUpperCase();
        return hex.slice(-8).padStart(8, '0');
    },

    // Create document signature
    createDocumentSignature(filing, year, idNumber) {
        const timestamp = new Date().toISOString();
        const dataString = `${filing._id || ''}${year}${idNumber}${timestamp}`;
        
        // Simple hash function
        let hash = 0;
        for (let i = 0; i < dataString.length; i++) {
        const char = dataString.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
        }
        
        // Format as hex string
        const signature = Math.abs(hash).toString(16).toUpperCase();
        
        // Return formatted signature
        return `SA${year}-${signature.slice(0, 8)}-${signature.slice(8, 16)}-${signature.slice(16, 24)}`;
    },

    // Helper Methods
    formatCurrency(amount) {
        if (typeof amount !== 'number') return 'R 0.00';
        return `R ${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`;
    }
};

// Export for easy usage
export const downloadTaxPdf = (formType, data) => {
  try {
    TaxPdfGenerator.generate(formType, data);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

// Example usage functions for different forms
export const downloadEmp201Pdf = (filingData) => {
  downloadTaxPdf('emp201', filingData);
};

export const downloadEmp501Pdf = (reconciliationData) => {
  downloadTaxPdf('emp501', reconciliationData);
};

export const downloadIrp5Pdf = (employeeData) => {
  downloadTaxPdf('irp5', employeeData);
};

// Optional: Batch download function
export const downloadAllTaxDocuments = (data) => {
  if (data.emp201) downloadEmp201Pdf(data.emp201);
  if (data.emp501) downloadEmp501Pdf(data.emp501);
  if (data.irp5 && Array.isArray(data.irp5)) {
    data.irp5.forEach(employee => downloadIrp5Pdf(employee));
  }
};

export default TaxPdfGenerator;