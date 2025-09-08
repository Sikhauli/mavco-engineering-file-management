const PDFDocument = require('pdfkit');
const fs = require('fs');

// Excel to PDF conversion
const convertExcelToPDF = async (excelBuffer, payrollData, company) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
    const buffers = [];
    
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // PDF Header
    doc.fontSize(16).text(`${company.name} Monthly Payroll`, { align: 'center' });
    doc.moveDown();
    
    // Add company info
    doc.fontSize(10)
       .text(`UIF Number: ${company.uifNumber || 'N/A'}`, { continued: true })
       .text(`  SARS Number: ${company.sarsNumber || 'N/A'}`, { align: 'right' });
    
    doc.moveDown();

    // Create table with proper null checks
    const table = {
      headers: ['Name', 'ID', 'Gross Pay', 'Deductions', 'Net Pay', 'Bank Details'],
      rows: payrollData.map(emp => {
        // Safely handle undefined/null values
        const gross = Number(emp.gross) || 0;
        const uif = Number(emp.uif) || 0;
        const sdl = Number(emp.sdl) || 0;
        const paye = Number(emp.paye) || 0;
        const netPay = Number(emp.netPay) || 0;
        
        return [
          `${emp.surname || ''}, ${emp.names || ''}`,
          emp.idNumber || 'N/A',
          `R ${gross.toFixed(2)}`,
          `R ${(uif + sdl + paye).toFixed(2)}`,
          `R ${netPay.toFixed(2)}`,
          `${emp.bankName || ''} (${emp.accountNumber ? emp.accountNumber.slice(-4) : 'N/A'})`
        ];
      })
    };

    // Draw table
    drawTable(doc, table);
    
    // Add totals with null checks
    doc.moveDown();
    const totalGross = payrollData.reduce((sum, emp) => sum + (Number(emp.gross) || 0), 0);
    const totalDeductions = payrollData.reduce((sum, emp) => {
      return sum + (Number(emp.uif) || 0) + (Number(emp.sdl) || 0) + (Number(emp.paye) || 0);
    }, 0);
    const totalNet = payrollData.reduce((sum, emp) => sum + (Number(emp.netPay) || 0), 0);
    
    doc.font('Helvetica-Bold')
       .text(`Total Gross: R ${totalGross.toFixed(2)}`, { continued: true })
       .text(`  Total Deductions: R ${totalDeductions.toFixed(2)}`, { align: 'center' })
       .text(`  Total Net Pay: R ${totalNet.toFixed(2)}`, { align: 'right' });
    
    doc.end();
  });
};

// Helper function to draw table with error handling
function drawTable(doc, table) {
  try {
    const tableTop = 150;
    const rowHeight = 30;
    const colWidths = [150, 100, 80, 80, 80, 150];
    const leftMargin = 50;

    // Draw headers
    doc.font('Helvetica-Bold');
    table.headers.forEach((header, i) => {
      doc.text(header || '', leftMargin + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableTop, {
        width: colWidths[i],
        align: 'left'
      });
    });

    // Draw rows
    doc.font('Helvetica');
    table.rows.forEach((row, rowIndex) => {
      const y = tableTop + (rowIndex + 1) * rowHeight;
      
      row.forEach((cell, i) => {
        doc.text(cell || '', leftMargin + colWidths.slice(0, i).reduce((a, b) => a + b, 0), y, {
          width: colWidths[i],
          align: 'left'
        });
      });

      // Draw line under each row
      doc.moveTo(leftMargin, y + rowHeight - 10)
         .lineTo(leftMargin + colWidths.reduce((a, b) => a + b, 0), y + rowHeight - 10)
         .stroke();
    });
  } catch (error) {
    console.error('Error drawing table:', error);
    throw error;
  }
}
  
  // Helper function to draw table
function drawTable(doc, table) {
    const tableTop = 150;
    const rowHeight = 30;
    const colWidths = [150, 100, 80, 80, 80, 150];
    const leftMargin = 50;
  
    // Draw headers
    doc.font('Helvetica-Bold');
    table.headers.forEach((header, i) => {
      doc.text(header, leftMargin + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableTop, {
        width: colWidths[i],
        align: 'left'
      });
    });
  
    // Draw rows
    doc.font('Helvetica');
    table.rows.forEach((row, rowIndex) => {
      const y = tableTop + (rowIndex + 1) * rowHeight;
      
      row.forEach((cell, i) => {
        doc.text(cell, leftMargin + colWidths.slice(0, i).reduce((a, b) => a + b, 0), y, {
          width: colWidths[i],
          align: 'left'
        });
      });
  
      // Draw line under each row
      doc.moveTo(leftMargin, y + rowHeight - 10)
         .lineTo(leftMargin + colWidths.reduce((a, b) => a + b, 0), y + rowHeight - 10)
         .stroke();
    });
  }

module.exports = {
  convertExcelToPDF
};