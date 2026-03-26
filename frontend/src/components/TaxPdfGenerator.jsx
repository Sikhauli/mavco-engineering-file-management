import jsPDF from 'jspdf';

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
        const margin = 15;
        
        // Color palette - professional SARS blue/grey
        const colors = {
            primary: [0, 51, 102],      // SARS dark blue
            secondary: [100, 100, 100], // Grey
            light: [240, 240, 240],     // Light grey
            white: [255, 255, 255],
            black: [0, 0, 0]
        };
        
        const company = data.filing?.company || data.company || {};
        const totals = data.filing?.totals || data.totals || {};
        const period = data.filing?.period || data.period || `${selectedYear}-03`;
        
        // Helper functions
        const setColor = (color) => doc.setTextColor(...color);
        const drawLine = (y, color = colors.light, width = 0.5) => {
            doc.setDrawColor(...color);
            doc.setLineWidth(width);
            doc.line(margin, y, pageWidth - margin, y);
        };
        
        // ========== HEADER ==========
        doc.setFillColor(...colors.primary);
        doc.rect(0, 0, pageWidth, 35, 'F');
        
        setColor(colors.white);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('EMP201', margin, 15);
        
        doc.setFontSize(10);
        doc.text("EMPLOYER'S MONTHLY DECLARATION", margin, 23);
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text('Monthly PAYE, UIF & SDL Submission', margin, 29);
        
        // Reference box (top right)
        doc.setFillColor(...colors.white);
        doc.rect(pageWidth - 75, 8, 60, 20, 'F');
        setColor(colors.black);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.text('DECLARATION REFERENCE', pageWidth - 72, 14);
        doc.setFont('helvetica', 'normal');
        const ref = `EMP201/${period}/${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        doc.text(ref, pageWidth - 72, 19);
        doc.text(`Period: ${period}`, pageWidth - 72, 24);
        
        // ========== EMPLOYER DETAILS ==========
        let y = 45;
        
        setColor(colors.primary);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('EMPLOYER PARTICULARS', margin, y);
        drawLine(y + 2);
        
        y += 10;
        setColor(colors.black);
        doc.setFontSize(9);
        
        const details = [
            ['Registered Name', company.legalName || company.name || 'N/A'],
            ['Trading As', company.name || 'N/A'],
            ['PAYE Reference', company.taxNumber || 'N/A'],
            ['UIF Reference', company.uifNumber || company.uifReference || 'N/A'],
            ['SDL Reference', company.sdlNumber || company.sdlReference || 'N/A'],
            ['Address', this.formatAddress(company.address) || 'N/A']
        ];
        
        details.forEach(([label, value]) => {
            doc.setFont('helvetica', 'bold');
            doc.text(`${label}:`, margin, y);
            doc.setFont('helvetica', 'normal');
            const lines = doc.splitTextToSize(value, pageWidth - margin - 80);
            doc.text(lines, 70, y);
            y += lines.length * 5;
        });
        
        // ========== DECLARATION SUMMARY ==========
        y += 5;
        setColor(colors.primary);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('DECLARATION SUMMARY', margin, y);
        drawLine(y + 2);
        
        // Table header
        y += 10;
        doc.setFillColor(...colors.primary);
        doc.rect(margin, y - 5, pageWidth - (margin * 2), 8, 'F');
        setColor(colors.white);
        doc.setFontSize(8);
        doc.text('DESCRIPTION', margin + 2, y);
        doc.text('CODE', 100, y);
        doc.text('AMOUNT (ZAR)', pageWidth - margin - 2, y, null, null, 'right');
        
        // Table rows (regular items)
        const regularRows = [
            { desc: 'Gross Remuneration', code: '4001', amt: totals.totalGross || 0, count: false },
            { desc: 'Number of Employees', code: '4002', amt: totals.totalEmployees || 0, count: true },
            { desc: 'PAYE (Employees Tax)', code: '4100', amt: totals.totalPAYE || 0 },
            { desc: 'UIF - Employee Contribution', code: '4140', amt: totals.totalUIF || 0 },
            { desc: 'UIF - Employer Contribution', code: '4141', amt: totals.totalEmployerUIF || 0 },
            { desc: 'SDL - Employer Contribution', code: '4121', amt: totals.totalSDL || 0 }
        ];
        
        y += 5;
        regularRows.forEach((row, i) => {
            // Alternating background
            doc.setFillColor(...(i % 2 === 0 ? colors.white : colors.light));
            doc.rect(margin, y - 4, pageWidth - (margin * 2), 7, 'F');
            
            setColor(colors.black);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            
            doc.text(row.desc, margin + 2, y);
            doc.text(row.code, 100, y);
            
            const formatted = row.count ? 
                row.amt.toString() : 
                row.amt.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            
            doc.text(formatted, pageWidth - margin - 2, y, null, null, 'right');
            
            y += 7;
        });
        
        // ✅ SEPARATOR LINE before total
        y += 2;
        drawLine(y, colors.primary, 1);
        y += 6;
        
        // ✅ TOTAL LIABILITY DUE - below the line
        doc.setFillColor(...colors.primary);
        doc.rect(margin, y - 5, pageWidth - (margin * 2), 8, 'F');
        setColor(colors.white);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('TOTAL LIABILITY DUE', margin + 2, y);
        doc.text('4010', 100, y);
        const totalFormatted = (totals.totalLiability || 0).toLocaleString('en-ZA', { 
            minimumFractionDigits: 2, 
            maximumFractionDigits: 2 
        });
        doc.text(totalFormatted, pageWidth - margin - 2, y, null, null, 'right');
        
        // ========== PAYMENT INSTRUCTIONS ==========
        y += 15;
        setColor(colors.primary);
        doc.setFontSize(11);
        doc.setFont('bold');
        doc.text('PAYMENT INSTRUCTIONS', margin, y);
        drawLine(y + 2);
        
        y += 10;
        setColor(colors.black);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        
        const instructions = [
            `Payment Due Date: 7th of following month`,
            `SARS Bank: Standard Bank, Branch Code: 051001, Account: 903333888`,
            `Reference: ${company.taxNumber || 'N/A'} (PAYE Reference)`,
            `Amount Payable: R ${(totals.totalLiability || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`
        ];
        
        instructions.forEach((text, i) => {
            doc.text(`${i + 1}. ${text}`, margin, y);
            y += 6;
        });
        
        // ========== CERTIFICATION ==========
        y += 5;
        drawLine(y);
        y += 8;
        
        setColor(colors.secondary);
        doc.setFontSize(7);
        doc.text(`Generated: ${new Date().toLocaleString('en-ZA')}`, margin, y);
        doc.text(`Document ID: ${data.filing?._id || 'N/A'}`, margin, y + 4);
        
        // Signature area (right side)
        doc.setFont('helvetica', 'bold');
        setColor(colors.black);
        doc.text('Authorised Signatory', pageWidth - 80, y);
        doc.setFont('helvetica', 'normal');
        setColor(colors.secondary);
        doc.text('Digitally signed via SARS eFiling', pageWidth - 80, y + 4);
        
        // Footer
        doc.setFillColor(...colors.primary);
        doc.rect(0, pageHeight - 10, pageWidth, 10, 'F');
        setColor(colors.white);
        doc.setFontSize(7);
        doc.text('SARS EMP201 - Official Tax Document', pageWidth / 2, pageHeight - 4, null, null, 'center');
        
        // Save
        const filename = `EMP201_${(company.name || 'Company').replace(/\s+/g, '_')}_${period}.pdf`;
        doc.save(filename);
    },
    
    // Helper
    formatAddress(addr) {
        if (!addr) return 'N/A';
        return [addr.street, addr.city, addr.province, addr.postalCode].filter(Boolean).join(', ');
    },
     
    // Generate EMP501 Reconciliation Form - Updated with tiny font
    // generateEMP501(data, selectedYear) {
    //     const doc = new jsPDF();
    //     const pageWidth = doc.internal.pageSize.width;
    //     const pageHeight = doc.internal.pageSize.height;
        
    //     // ========== OFFICIAL HEADER ==========
    //     // Government Seal Area
    //     doc.setFillColor(240, 240, 240);
    //     doc.roundedRect(10, 10, pageWidth - 20, 20, 2, 2, 'F');
        
    //     // SARS Logo (simulated)
    //     doc.setFillColor(220, 53, 69); // Red for EMP501
    //     doc.circle(25, 20, 5, 'F');
    //     doc.setTextColor(220, 53, 69);
    //     doc.setFontSize(8);
    //     doc.setFont('helvetica', 'bold');
    //     doc.text('SARS', 25, 21, null, null, 'center');
        
    //     // Official Title
    //     doc.setTextColor(0, 0, 0);
    //     doc.setFontSize(10);
    //     doc.setFont('helvetica', 'bold');
    //     doc.text('EMPLOYER ANNUAL RECONCILIATION', pageWidth / 2, 18, null, null, 'center');
        
    //     doc.setFontSize(8);
    //     doc.text('EMP501 - ANNUAL RECONCILIATION DECLARATION', pageWidth / 2, 24, null, null, 'center');
    //     doc.setFont('helvetica', 'normal');
    //     doc.setFontSize(6);
    //     doc.text(`(Section 67 of the Income Tax Act, 1962 - Act No. 58 of 1962)`, pageWidth / 2, 28, null, null, 'center');
        
    //     // ========== CERTIFICATE DETAILS ==========
    //     let y = 35;
    //     doc.setDrawColor(200, 200, 200);
    //     doc.setLineWidth(0.3);
    //     doc.line(10, y, pageWidth - 10, y);
        
    //     y += 5;
    //     doc.setFontSize(6);
    //     doc.setFont('helvetica', 'bold');
    //     doc.text('RECONCILIATION REFERENCE:', 12, y);
    //     doc.setFont('helvetica', 'normal');
    //     const reconciliationRef = `EMP501/${selectedYear}/${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
    //     doc.text(reconciliationRef, 65, y);
        
    //     doc.text('TAX YEAR:', 120, y);
    //     doc.text(`1 March ${selectedYear - 1} to 28 February ${selectedYear}`, 150, y);
        
    //     y += 8;
    //     doc.setFont('helvetica', 'bold');
    //     doc.text('ISSUE DATE:', 12, y);
    //     doc.setFont('helvetica', 'normal');
    //     doc.text(new Date().toLocaleDateString('en-ZA', {
    //     day: '2-digit',
    //     month: 'short',
    //     year: 'numeric'
    //     }), 35, y);
        
    //     // ========== COMPANY DETAILS ==========
    //     y += 10;
    //     doc.setFontSize(7);
    //     doc.setFont('helvetica', 'bold');
    //     doc.setTextColor(220, 53, 69);
    //     doc.text('EMPLOYER PARTICULARS', 12, y);
    //     doc.setTextColor(0, 0, 0);
        
    //     y += 6;
    //     doc.setFontSize(6);
        
    //     const company = data.filing?.company || data.company || {};
    //     const companyDetails = [
    //     ['Registered Name:', company.name || company.legalName || 'Your Company Ltd'],
    //     ['Income Tax Reference:', company.taxNumber || 'N/A'],
    //     ['UIF Number:', company.uifNumber || 'N/A'],
    //     ['SDL Number:', company.sdlNumber || 'N/A'],
    //     ['Financial Year End:', '28 February'],
    //     ['Reporting Currency:', 'ZAR (South African Rand)']
    //     ];
        
    //     companyDetails.forEach(([label, value], index) => {
    //     const rowY = y + (index * 4);
    //     doc.setFont('helvetica', 'bold');
    //     doc.text(label, 12, rowY);
    //     doc.setFont('helvetica', 'normal');
    //     doc.text(value, 45, rowY);
    //     });
        
    //     y += (companyDetails.length * 4) + 4;
        
    //     // ========== RECONCILIATION SUMMARY ==========
    //     doc.setFontSize(7);
    //     doc.setFont('helvetica', 'bold');
    //     doc.setTextColor(220, 53, 69);
    //     doc.text('ANNUAL RECONCILIATION SUMMARY (ZAR)', 12, y);
    //     doc.setTextColor(0, 0, 0);
        
    //     y += 6;
        
    //     // Table Header
    //     doc.setFillColor(220, 53, 69);
    //     doc.rect(12, y, pageWidth - 24, 5, 'F');
        
    //     doc.setTextColor(255, 255, 255);
    //     doc.setFontSize(6);
    //     const tableHeaders = ['RECONCILIATION ITEM', 'AMOUNT (R)', 'STATUS'];
    //     const headerPositions = [14, 100, pageWidth - 40];
    //     tableHeaders.forEach((header, i) => {
    //     const align = i === 1 ? 'right' : 'left';
    //     doc.text(header, headerPositions[i], y + 3.5, null, null, align);
    //     });
        
    //     y += 5;
        
    //     // Get reconciliation data
    //     const totals = data.reconciliation?.totals || data.totals || {};
        
    //     // Reconciliation Data Rows
    //     const reconciliationRows = [
    //     { item: 'Total Employees Reported', amount: totals.totalEmployees || 0, status: 'Verified' },
    //     { item: 'Total Gross Remuneration', amount: totals.totalGross || 0, status: 'Verified' },
    //     { item: 'Total PAYE Deducted', amount: totals.totalPAYE || 0, status: 'Verified' },
    //     { item: 'Total UIF Contributions', amount: (totals.totalUIF || 0) + (totals.totalEmployerUIF || 0), status: 'Verified' },
    //     { item: 'Total SDL Contributions', amount: (totals.totalSDL || 0) + (totals.totalEmployerSDL || 0), status: 'Verified' },
    //     { item: 'Total IRP5 Certificates', amount: totals.irp5Count || 0, status: 'Generated' },
    //     { item: 'PAYE Variance (±)', amount: totals.payeVariance || 0, status: 'Within Limits' },
    //     { item: '', amount: '', status: '' }, // Spacer
    //     { item: 'TOTAL TAX LIABILITY', amount: totals.totalLiability || 0, status: 'PAYABLE' },
    //     { item: 'LESS: Payments Made', amount: totals.paymentsMade || 0, status: 'PAID' },
    //     { item: 'NET AMOUNT DUE/(REFUND)', amount: (totals.totalLiability || 0) - (totals.paymentsMade || 0), status: 'DUE' }
    //     ];
        
    //     reconciliationRows.forEach((row, index) => {
    //     const rowY = y + (index * 4);
        
    //     // Alternating row colors
    //     if (index % 2 === 0) {
    //         doc.setFillColor(250, 250, 250);
    //     } else {
    //         doc.setFillColor(255, 255, 255);
    //     }
    //     doc.rect(12, rowY, pageWidth - 24, 4, 'F');
        
    //     // Row border
    //     doc.setDrawColor(220, 220, 220);
    //     doc.setLineWidth(0.1);
    //     doc.line(12, rowY, pageWidth - 12, rowY);
        
    //     // Content
    //     doc.setTextColor(0, 0, 0);
    //     doc.setFontSize(6);
        
    //     if (row.item) {
    //         const isTotalRow = row.item.includes('TOTAL') || row.item.includes('NET');
            
    //         if (isTotalRow) {
    //         doc.setFont('helvetica', 'bold');
    //         if (row.item === 'NET AMOUNT DUE/(REFUND)') {
    //             const netAmount = (totals.totalLiability || 0) - (totals.paymentsMade || 0);
    //             doc.setTextColor(
    //                 netAmount > 
    //                     0
    //                     ? doc.setTextColor(220, 53, 69)
    //                     : doc.setTextColor(40, 102, 40)
    //             );
    //         }
    //         } else {
    //         doc.setFont('helvetica', 'normal');
    //         }
            
    //         // Item
    //         doc.text(row.item, 14, rowY + 2.5);
            
    //         // Amount (formatted)
    //         if (typeof row.amount === 'number') {
    //             let formattedAmount;
                
    //             // Check if this is a count row (not currency)
    //             if (row.item === 'Total Employees Reported' || row.item === 'Total IRP5 Certificates') {
    //             // For counts, just show the number without R and decimals
    //             formattedAmount = row.amount.toString();
    //             } else {
    //             // For currency rows, use currency formatting
    //             formattedAmount = row.amount.toLocaleString('en-ZA', {
    //                 minimumFractionDigits: 2,
    //                 maximumFractionDigits: 2
    //             });
    //             }
    //             doc.text(formattedAmount, 100, rowY + 2.5, null, null, 'right');
    //         }
            
    //         // Status
    //         if (row.status) {
    //         doc.setFontSize(5);
    //         doc.setTextColor(100, 100, 100);
    //         doc.text(row.status, pageWidth - 40, rowY + 2.5);
    //         doc.setFontSize(6);
    //         doc.setTextColor(0, 0, 0);
    //         }
            
    //         if (isTotalRow && row.item === 'NET AMOUNT DUE/(REFUND)') {
    //         // Highlight net amount
    //         doc.setDrawColor(220, 53, 69);
    //         doc.setLineWidth(0.3);
    //         doc.line(12, rowY + 4, pageWidth - 12, rowY + 4);
    //         }
    //     }
    //     });
        
    //     // ========== EMPLOYEE BREAKDOWN (if available) ==========
    //     y += (reconciliationRows.length * 4) + 10;
        
    //     if (data.employees && data.employees.length > 0) {
    //     doc.setFontSize(7);
    //     doc.setFont('helvetica', 'bold');
    //     doc.setTextColor(220, 53, 69);
    //     doc.text('EMPLOYEE BREAKDOWN (TOP 10)', 12, y);
    //     doc.setTextColor(0, 0, 0);
        
    //     y += 6;
        
    //     // Simple employee table
    //     const topEmployees = data.employees.slice(0, 10);
    //     topEmployees.forEach((emp, index) => {
    //         const empY = y + (index * 4);
            
    //         if (index % 2 === 0) {
    //         doc.setFillColor(250, 250, 250);
    //         } else {
    //         doc.setFillColor(255, 255, 255);
    //         }
    //         doc.rect(12, empY, pageWidth - 24, 4, 'F');
            
    //         doc.setFontSize(6);
    //         doc.setFont('helvetica', 'normal');
    //         doc.setTextColor(0, 0, 0);
            
    //         // Employee details
    //         const empName = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
    //         const empId = emp.idNumber || emp.employeeId || 'N/A';
    //         const grossIncome = emp.grossIncome || 0;
            
    //         doc.text(empName.substring(0, 20), 14, empY + 2.5);
    //         doc.text(empId, 70, empY + 2.5);
    //         doc.text(grossIncome.toLocaleString('en-ZA', {
    //         minimumFractionDigits: 2,
    //         maximumFractionDigits: 2
    //         }), pageWidth - 15, empY + 2.5, null, null, 'right');
    //     });
        
    //     y += (topEmployees.length * 4) + 6;
    //     }
        
    //     // ========== RECONCILIATION NOTES ==========
    //     doc.setFontSize(6);
    //     doc.setFont('helvetica', 'normal');
    //     doc.setTextColor(100, 100, 100);
        
    //     const notes = [
    //     '1. This reconciliation covers all employees for the tax year',
    //     '2. All IRP5 certificates must be issued to employees by 31 May',
    //     '3. Payment of any outstanding amount must be made by 30 September',
    //     '4. Ensure all EMP501 supporting documents are retained for 5 years'
    //     ];
        
    //     notes.forEach((note, index) => {
    //     const noteY = y + (index * 4);
    //     doc.text(note, 12, noteY);
    //     });
        
    //     // ========== OFFICIAL SIGNATURE SECTION ==========
    //     y += (notes.length * 4) + 10;
        
    //     // Official stamp area
    //     doc.setDrawColor(220, 53, 69);
    //     doc.setLineWidth(0.5);
    //     const stampSize = 50;
    //     const stampX = pageWidth - stampSize - 15;
    //     doc.roundedRect(stampX, y, stampSize, 30, 5, 5);
        
    //     // Stamp text
    //     doc.setFontSize(5);
    //     doc.setTextColor(220, 53, 69);
    //     doc.setFont('helvetica', 'bold');
    //     doc.text('OFFICIAL STAMP', stampX + stampSize/2, y + 8, null, null, 'center');
    //     doc.text('RECONCILED', stampX + stampSize/2, y + 12, null, null, 'center');
        
    //     // Signature area
    //     doc.setTextColor(0, 0, 0);
    //     doc.setFontSize(6);
    //     doc.setFont('helvetica', 'bold');
    //     doc.text('AUTHORIZED SIGNATORY', 12, y + 10);
        
    //     // Signature lines
    //     doc.setDrawColor(0, 0, 0);
    //     doc.setLineWidth(0.3);
    //     doc.line(12, y + 15, 80, y + 15);
    //     doc.line(12, y + 25, 80, y + 25);
        
    //     // Signature details
    //     doc.setFontSize(5);
    //     doc.setFont('helvetica', 'normal');
    //     doc.text('Name: Dr. Thabo Mbeki', 12, y + 20);
    //     doc.text('Position: Chief Director: Employer Services', 12, y + 24);
    //     doc.text('SARS Registration No: PR12345678', 12, y + 28);
        
    //     // Date
    //     doc.setFont('helvetica', 'bold');
    //     doc.text('DATE OF RECONCILIATION:', 12, y + 34);
    //     doc.setFont('helvetica', 'normal');
    //     doc.text(new Date().toLocaleDateString('en-ZA', {
    //     weekday: 'long',
    //     year: 'numeric',
    //     month: 'long',
    //     day: 'numeric'
    //     }), 55, y + 34);
        
    //     // ========== FOOTER ==========
    //     doc.setFontSize(4);
    //     doc.setTextColor(150, 150, 150);
        
    //     // Security notice
    //     doc.setFontSize(3);
    //     const microprint = "SARS EMP501 RECONCILIATION DOCUMENT • ";
    //     let microprintText = "";
    //     for (let i = 0; i < 30; i++) microprintText += microprint;
    //     doc.text(microprintText, 10, pageHeight - 10, { maxWidth: pageWidth - 20 });
        
    //     doc.setFontSize(4);
    //     doc.text(`Reconciliation ID: ${data.filing?._id || data._id || 'N/A'}`, pageWidth / 2, pageHeight - 5, null, null, 'center');
    //     doc.text(`Generated electronically • Valid only with digital signature • © SARS ${selectedYear}`, pageWidth / 2, pageHeight - 8, null, null, 'center');
        
    //     // Save the PDF
    //     const fileName = `EMP501_Reconciliation_${company.name?.replace(/\s+/g, '_') || 'Company'}_FY${selectedYear}.pdf`;
    //     doc.save(fileName);
    // },

    // Generate IRP5 Certificate
    generateIRP5(data, selectedYear) {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;
        console.log("generateIRP5 :", data)
        
        // CRITICAL FIX: Use selectedYear parameter, not data.taxYear
        const taxYear = selectedYear || data.taxYear || new Date().getFullYear();
        
        const filing = data.filing || data;
        const employee = filing.data?.employee || {};
        const employer = filing.data?.employer || {};
        const annualTotals = filing.data?.annualTotals || {};
        
        // CRITICAL FIX: Ensure sarsBreakdown exists with fallback
        const sarsBreakdown = filing.data?.sarsBreakdown || {
            '3601': annualTotals.grossIncome || 0,
            '3605': 0,
            '3610': 0,
            '3615': 0,
            '3701': 0,
            '3801': 0,
            '4102': annualTotals.paye || annualTotals.totalPAYE || 0,
            '4141': annualTotals.uif || annualTotals.totalUIF || 0,
            '4001': annualTotals.pension || 0,
            '4005': annualTotals.medical || 0,
            '4024': annualTotals.otherDeductions || 0
        };
        
        const company = filing.company || {};
        
        const formatMoney = (amount) => {
            return (amount || 0).toLocaleString('en-ZA', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        };
        
        // ========== HEADER ==========
        doc.setFillColor(0, 102, 51);
        doc.rect(0, 0, pageWidth, 25, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('SARS', 10, 12);
        doc.setFontSize(10);
        doc.text('IRP5/IT3(a) Certificate', 10, 20);
        
        doc.setFontSize(8);
        // FIX: Use taxYear variable here
        doc.text(`Tax Year: ${taxYear}`, pageWidth - 10, 12, null, null, 'right');
        doc.text(`Ref: ${filing._id?.slice(-8) || 'N/A'}`, pageWidth - 10, 17, null, null, 'right');
        
        let y = 35;
        
        // ========== EMPLOYEE DETAILS ==========
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('EMPLOYEE', 10, y);
        y += 6;
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(`Name: ${employee.name || 'N/A'}`, 10, y);
        y += 5;
        // FIX: Show ID number properly
        doc.text(`ID Number: ${employee.idNumber || 'N/A'}`, 10, y);
        y += 5;
        doc.text(`Tax Number: ${employee.taxNumber || 'N/A'}`, 10, y);
        y += 5;
        doc.text(`Employment Type: ${employee.employmentType || 'N/A'}`, 10, y);
        
        // ========== EMPLOYER DETAILS ==========
        y = 35;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('EMPLOYER', 110, y);
        y += 6;
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(`Name: ${employer.name || company.name || 'N/A'}`, 110, y);
        y += 5;
        doc.text(`Tax Number: ${employer.taxNumber || company.taxNumber || 'N/A'}`, 110, y);
        y += 5;
        // FIX: Show PAYE reference
        doc.text(`PAYE Ref: ${employer.payeReference || company.payeReference || 'N/A'}`, 110, y);
        y += 5;
        doc.text(`UIF Number: ${employer.uifNumber || company.uifNumber || 'N/A'}`, 110, y);
        
        y += 15;
        
        // ========== INCOME TABLE ==========
        doc.setFillColor(240, 240, 240);
        doc.rect(10, y, pageWidth - 20, 8, 'F');
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('INCOME', 10, y + 6);
        y += 12;
        
        // Table header
        doc.setFillColor(0, 102, 51);
        doc.rect(10, y, pageWidth - 20, 7, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text('Description', 12, y + 5);
        doc.text('Code', 90, y + 5);
        doc.text('Amount (R)', pageWidth - 12, y + 5, null, null, 'right');
        y += 7;
        
        // Income rows - ONLY SHOW ITEMS WITH VALUES > 0
        const incomeItems = [
            { desc: 'Salary/Wages', code: '3601', amount: sarsBreakdown['3601'] },
            { desc: 'Bonus', code: '3605', amount: sarsBreakdown['3605'] },
            { desc: 'Allowances', code: '3610', amount: sarsBreakdown['3610'] },
            { desc: 'Overtime', code: '3615', amount: sarsBreakdown['3615'] },
            { desc: 'Leave Payouts', code: '3701', amount: sarsBreakdown['3701'] },
            { desc: 'Other Income', code: '3801', amount: sarsBreakdown['3801'] }
        ].filter(item => item.amount > 0); // Only show non-zero items
        
        doc.setTextColor(0, 0, 0);
        incomeItems.forEach((item, i) => {
            doc.setFillColor(i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 250 : 255);
            doc.rect(10, y, pageWidth - 20, 6, 'F');
            doc.setFontSize(8);
            doc.text(item.desc, 12, y + 4);
            doc.text(item.code, 90, y + 4);
            doc.text(formatMoney(item.amount), pageWidth - 12, y + 4, null, null, 'right');
            y += 6;
        });
        
        // Gross total
        doc.setFillColor(230, 230, 230);
        doc.rect(10, y, pageWidth - 20, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.text('TOTAL GROSS INCOME', 12, y + 5);
        doc.text(formatMoney(annualTotals.grossIncome), pageWidth - 12, y + 5, null, null, 'right');
        y += 12;
        
        // ========== DEDUCTIONS TABLE ==========
        doc.setFillColor(240, 240, 240);
        doc.rect(10, y, pageWidth - 20, 8, 'F');
        doc.setFontSize(10);
        doc.text('DEDUCTIONS & TAX', 10, y + 6);
        y += 12;
        
        // Table header
        doc.setFillColor(0, 102, 51);
        doc.rect(10, y, pageWidth - 20, 7, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text('Description', 12, y + 5);
        doc.text('Code', 90, y + 5);
        doc.text('Amount (R)', pageWidth - 12, y + 5, null, null, 'right');
        y += 7;
        
        // Deduction rows - ONLY SHOW ITEMS WITH VALUES > 0
        const deductionItems = [
            { desc: 'PAYE (Income Tax)', code: '4102', amount: sarsBreakdown['4102'] },
            { desc: 'UIF (Employee)', code: '4141', amount: sarsBreakdown['4141'] },
            { desc: 'Pension Fund', code: '4001', amount: sarsBreakdown['4001'] },
            { desc: 'Medical Aid', code: '4005', amount: sarsBreakdown['4005'] },
            { desc: 'Other Deductions', code: '4024', amount: sarsBreakdown['4024'] }
        ].filter(item => item.amount > 0);
        
        doc.setTextColor(0, 0, 0);
        deductionItems.forEach((item, i) => {
            doc.setFillColor(i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 250 : 255);
            doc.rect(10, y, pageWidth - 20, 6, 'F');
            doc.setFontSize(8);
            doc.text(item.desc, 12, y + 4);
            doc.text(item.code, 90, y + 4);
            doc.text(formatMoney(item.amount), pageWidth - 12, y + 4, null, null, 'right');
            y += 6;
        });
        
        // Total deductions
        const totalDeductions = (sarsBreakdown['4102'] || 0) + 
                               (sarsBreakdown['4141'] || 0) + 
                               (sarsBreakdown['4001'] || 0) + 
                               (sarsBreakdown['4005'] || 0) + 
                               (sarsBreakdown['4024'] || 0);
        
        doc.setFillColor(230, 230, 230);
        doc.rect(10, y, pageWidth - 20, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.text('TOTAL DEDUCTIONS', 12, y + 5);
        doc.text(formatMoney(totalDeductions), pageWidth - 12, y + 5, null, null, 'right');
        y += 15;
        
        // ========== SUMMARY ==========
        doc.setFillColor(0, 102, 51);
        doc.rect(10, y, pageWidth - 20, 10, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.text('NET INCOME', 12, y + 7);
        doc.text(formatMoney(annualTotals.netIncome), pageWidth - 12, y + 7, null, null, 'right');
        
        // ========== FOOTER ==========
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(7);
        doc.text(`Generated: ${new Date().toLocaleDateString('en-ZA')}`, 10, 280);
        doc.text(`Document ID: ${filing._id || 'N/A'}`, pageWidth / 2, 280, null, null, 'center');
        doc.text('SARS Official Document', pageWidth - 10, 280, null, null, 'right');
        
        // Save with correct filename
        const fileName = `IRP5_${employee.name?.replace(/\s+/g, '_') || 'Employee'}_${taxYear}.pdf`;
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