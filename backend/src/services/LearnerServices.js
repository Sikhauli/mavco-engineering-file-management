const Learner = require('../models/learner')
const xlsx = require('xlsx');
const moment = require('moment');
const fs = require('fs');

// Column mapping configuration
const COLUMN_MAPPING = {
  0: 'ofoCode',
  1: 'tradeDescription',
  2: 'sspNeeds',
  3: 'learnerName',
  4: 'otherNames',
  5: 'surname',
  7: 'idNumber',
  8: 'passportNumber',
  9: 'dateOfBirth',
  10: 'citizenship',
  11: 'race',
  12: 'gender',
  13: 'pwd',
  14: 'municipality',
  15: 'seta',
  16: 'knowledgeProvider',
  17: 'knowledgeAccreditation',
  18: 'practicalProvider',
  19: 'practicalAccreditation',
  20: 'leadEmployer',
  21: 'employerApprovalNumber',
  22: 'agreementRegistrationDate',
  23: 'agreementCancelationDate',
  24: 'cancelationReason',
  25: 'agreementCompletionDate',
  26: 'tradeTestStages',
  27: 'tradeTestDate',
  28: 'notYetCompetentReason',
  29: 'tradeTestCentre',
  30: 'tradeTestAccreditation',
  31: 'assessorName',
  32: 'assessorSurname',
  33: 'assessorID',
  34: 'moderatorName',
  35: 'moderatorSurname',
  36: 'moderatorID',
  37: 'competentDate',
  38: 'certificationDate',
  39: 'certificationNumber'
};

// Excel headers matching the column mapping
const EXCEL_HEADERS = [
  'OFO Code',
  'Artisan Trade Description',
  'Does the programme address SSP needs/SIP skills needs',
  'Learner Name',
  'Learner Other Names',
  'Learner Surname',
  // Column G (Learner Permanently Employed?) - SKIPPED
  'Learner ID number',
  'Learner Alternate ID / Passport number',
  'Date of Birth (Non SA Citizens)',
  'SA / Non SA Citizen',
  'Race',
  'Gender',
  'PWD',
  'Learner Municipality',
  'SETA / Indlela or Public FET(Acronym)',
  'Lead Skills Development Provider - Knowledge components',
  'Accreditation Number -knowledge component',
  'Lead Skills Development Provider - Practical components',
  'Accreditation Number -practical component',
  'Lead Employer',
  'Lead Employer Approval Number',
  'DATE: Learner Agreement Registration',
  'DATE: Learner Agreement Cancelation',
  'Reason for Cancelation',
  'DATE: Learner Agreement Completion',
  'Trade Test 1,2 and 3',
  'DATE: Trade Test 1, 2 or 3',
  'Reason for Not Yet Competent 1, 2 or 3',
  'Trade Test Centre',
  'Trade Test Centre Accreditation Number',
  'Trade Test Assessor Name',
  'Trade Test Assessor Surname',
  'Trade Test Assessor ID number',
  'Trade Test Internal Moderator Name',
  'Trade Test Internal Moderator Surname',
  'Trade Test internal Moderator ID number',
  'Date Learner is declared Competent',
  'Date Learner Certification',
  'Learner Certification Number'
];

// Helper function to format dates as DD/MM/YYYY
function formatDate(date, format = 'DD/MM/YYYY') {
  if (!date) return '';
  return moment(date).format(format);
}

const parseExcelAndSave = async (buffer, editorId) => {
  try {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });

    const learners = [];
    const duplicateIds = [];
    
    // First pass: collect all valid ID numbers from the file
    const idNumbersInFile = [];
    for (let i = 2; i < rawData.length; i++) {
      const row = rawData[i];
      if (!row || row.length === 0) continue;

      const idColIndex = parseInt(Object.keys(COLUMN_MAPPING).find(key => COLUMN_MAPPING[key] === 'idNumber'));
      if (idColIndex === undefined || idColIndex >= row.length) continue;

      const idValue = row[idColIndex];
      if (idValue === null || idValue === undefined || idValue === '') continue;

      const idStr = String(idValue).padStart(13, '0').trim();
      if (/^\d{13}$/.test(idStr)) {
        idNumbersInFile.push(idStr);
      }
    }

    // Check which IDs already exist in the database
    const existingLearners = await Learner.find({ 
      idNumber: { $in: idNumbersInFile } 
    }).select('idNumber').lean();
    
    const existingIds = new Set(existingLearners.map(learner => learner.idNumber));

    // Second pass: process only learners with unique IDs
    for (let i = 2; i < rawData.length; i++) {
      const row = rawData[i];
      if (!row || row.length === 0) continue;

      const learner = { editor: editorId };
      let hasRequiredFields = true;
      let hasValidId = false;

      for (const [index, field] of Object.entries(COLUMN_MAPPING)) {
        const colIndex = parseInt(index);
        const value = row[colIndex];

        if (value === null || value === undefined || value === '') {
          if (field === 'learnerName' || field === 'surname' || field === 'idNumber') {
            hasRequiredFields = false;
          }
          continue;
        }

        if (field === 'idNumber') {
          const idStr = String(value).padStart(13, '0').trim();
          if (!/^\d{13}$/.test(idStr)) {
            console.warn(`Invalid ID in row ${i+2}: ${idStr}`);
            hasRequiredFields = false;
            continue;
          }
          
          if (existingIds.has(idStr)) {
            duplicateIds.push(idStr);
            hasRequiredFields = false;
            continue;
          }
          
          learner[field] = idStr;
          hasValidId = true;
        }
        else if (field === 'gender') {
          const normalized = String(value).toUpperCase().trim();
          learner[field] = ['MALE', 'FEMALE'].includes(normalized) ? normalized : 'OTHER';
        }
        else if (field.match(/date/i)) {
          let dateValue = new Date(value);
          if (dateValue instanceof Date && !isNaN(dateValue.getTime())) {
            learner[field] = dateValue;
          } else {
            console.warn(`Invalid date in row ${i+2}, field ${field}: ${value}`);
          }
        }
        else {
          learner[field] = String(value).trim();
        }
      }

      if (hasRequiredFields && hasValidId && learner.learnerName && learner.surname) {
        learners.push(learner);
      }
    }

    if (learners.length > 0) {
      await Learner.insertMany(learners);
    }

    return { 
      success: true,
      processed: learners.length,
      skipped: rawData.length - 2 - learners.length,
      duplicates: duplicateIds.length,
      duplicateIds: duplicateIds
    };

  } catch (error) {
    console.error('Excel processing failed:', error);
    throw error;
  }
};

// Process Excel import
// const parseExcelAndSave = async (buffer, editorId) => {
//   try {
//     const workbook = xlsx.read(buffer, { type: 'buffer' });
//     const sheetName = workbook.SheetNames[0];
//     const sheet = workbook.Sheets[sheetName];
//     const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });

//     const learners = [];
//     for (let i = 2; i < rawData.length; i++) {
//       const row = rawData[i];
//       if (!row || row.length === 0) continue;

//       const learner = { editor: editorId };

//       for (const [index, field] of Object.entries(COLUMN_MAPPING)) {
//         const colIndex = parseInt(index);
//         const value = row[colIndex];

//         if (value === null || value === undefined || value === '') continue;

//         if (field === 'idNumber') {
//           const idStr = String(value).padStart(13, '0').trim();
//           if (!/^\d{13}$/.test(idStr)) {
//             console.warn(`Invalid ID in row ${i+2}: ${idStr}`);
//             continue;
//           }
//           learner[field] = idStr;
//         }
//         else if (field === 'gender') {
//           const normalized = String(value).toUpperCase().trim();
//           learner[field] = ['MALE', 'FEMALE'].includes(normalized) ? normalized : 'OTHER';
//         }
//         else if (field.match(/date/i)) {
//           let dateValue = new Date(value);
//           if (dateValue instanceof Date && !isNaN(dateValue.getTime())) {
//             learner[field] = dateValue;
//           } else {
//             console.warn(`Invalid date in row ${i+2}, field ${field}: ${value}`);
//           }
//         }
//         else {
//           learner[field] = String(value).trim();
//         }
//       }

//       if (learner.learnerName && learner.surname && learner.idNumber) {
//         learners.push(learner);
//       }
//     }

//     if (learners.length > 0) {
//       await Learner.insertMany(learners);
//     }

//     return { 
//       success: true,
//       processed: learners.length,
//       skipped: rawData.length - 2 - learners.length 
//     };

//   } catch (error) {
//     console.error('Excel processing failed:', error);
//     throw error;
//   }
// };

// Generate Excel export with exact formatting
const generateExcelFromLearners = async () => {
  try {
    const learners = await Learner.find().lean();

    if (learners.length === 0) {
      throw new Error('No learners found');
    }

    // Prepare the data rows with merged header
    const rows = [
      ['OUTCOME 4.2.2.: 10,000 ARTISANS PER YEAR QUALIFY WITH RELEVANT SKILLS AND FIND EMPLOYMENT'],
      [], // Empty row for spacing
      EXCEL_HEADERS
    ];

    // Add learner data
    learners.forEach(learner => {
      const row = [
        learner.ofoCode || '',
        learner.tradeDescription || '',
        learner.sspNeeds === 'Yes' ? 'Yes' : 'No',
        learner.learnerName || '',
        learner.otherNames || '',
        learner.surname || '',
        '', // Empty for Learner Permanently Employed? (Column G)
        learner.idNumber || '',
        learner.passportNumber || '',
        learner.dateOfBirth ? formatDate(learner.dateOfBirth) : '',
        learner.citizenship === 'SA' ? 'Yes' : 'No',
        learner.race || '',
        learner.gender ? learner.gender.charAt(0).toUpperCase() + learner.gender.slice(1).toLowerCase() : '',
        learner.pwd || 'None',
        learner.municipality || '',
        learner.seta || 'CETA',
        learner.knowledgeProvider || 'Mavco Engineering',
        learner.knowledgeAccreditation || '07-QCTO/SDP100223091732',
        learner.practicalProvider || 'Mavco Engineering',
        learner.practicalAccreditation || '07-QCTO/SDP100223091732',
        learner.leadEmployer || 'Mavco Engineering',
        learner.employerApprovalNumber || '',
        learner.agreementRegistrationDate ? formatDate(learner.agreementRegistrationDate) : '',
        learner.agreementCancelationDate ? formatDate(learner.agreementCancelationDate) : '',
        learner.cancelationReason || '',
        learner.agreementCompletionDate ? formatDate(learner.agreementCompletionDate) : '',
        learner.tradeTestStages || '',
        learner.tradeTestDate ? formatDate(learner.tradeTestDate) : '',
        learner.notYetCompetentReason || '',
        learner.tradeTestCentre || '',
        learner.tradeTestAccreditation || '',
        learner.assessorName || '',
        learner.assessorSurname || '',
        learner.assessorID || '',
        learner.moderatorName || '',
        learner.moderatorSurname || '',
        learner.moderatorID || '',
        learner.competentDate ? formatDate(learner.competentDate) : '',
        learner.certificationDate ? formatDate(learner.certificationDate) : '',
        learner.certificationNumber || ''
      ];
      rows.push(row);
    });

    // Create worksheet
    const worksheet = xlsx.utils.aoa_to_sheet(rows);
    
    // Set column widths to match the original document
    worksheet['!cols'] = [
      { width: 10 },  // A: OFO Code
      { width: 25 },  // B: Artisan Trade Description
      { width: 40 },  // C: Does the programme address...
      { width: 15 },  // D: Learner Name
      { width: 20 },  // E: Learner Other Names
      { width: 20 },  // F: Learner Surname
      { width: 15 },  // G: Learner Permanently Employed?
      { width: 20 },  // H: Learner ID number
      { width: 25 },  // I: Learner Alternate ID
      { width: 20 },  // J: Date of Birth
      { width: 15 },  // K: SA/Non SA Citizen
      { width: 10 },  // L: Race
      { width: 10 },  // M: Gender
      { width: 10 },  // N: PWD
      { width: 20 },  // O: Learner Municipality
      { width: 25 },  // P: SETA
      { width: 35 },  // Q: Knowledge Provider
      { width: 30 },  // R: Knowledge Accreditation
      { width: 35 },  // S: Practical Provider
      { width: 30 },  // T: Practical Accreditation
      { width: 20 },  // U: Lead Employer
      { width: 25 },  // V: Employer Approval Number
      { width: 25 },  // W: Agreement Registration Date
      { width: 25 },  // X: Agreement Cancelation Date
      { width: 25 },  // Y: Cancelation Reason
      { width: 25 },  // Z: Agreement Completion Date
      { width: 20 },  // AA: Trade Test Stages
      { width: 20 },  // AB: Trade Test Date
      { width: 25 },  // AC: Not Yet Competent Reason
      { width: 20 },  // AD: Trade Test Centre
      { width: 25 },  // AE: Trade Test Accreditation
      { width: 20 },  // AF: Assessor Name
      { width: 20 },  // AG: Assessor Surname
      { width: 20 },  // AH: Assessor ID
      { width: 20 },  // AI: Moderator Name
      { width: 20 },  // AJ: Moderator Surname
      { width: 20 },  // AK: Moderator ID
      { width: 25 },  // AL: Competent Date
      { width: 20 },  // AM: Certification Date
      { width: 20 }   // AN: Certification Number
    ];

    // Merge the outcome header cell (A1:AN1)
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: EXCEL_HEADERS.length - 1 } }
    ];

    const workbook = {
      SheetNames: ['ARTISAN ENT'],
      Sheets: {
        'ARTISAN ENT': worksheet
      }
    };

    // Generate Excel buffer
    const buffer = xlsx.write(workbook, {
      bookType: 'xlsx',
      type: 'buffer'
    });

    // Save debug file
    fs.writeFileSync('debug_output.xlsx', buffer);

    return {
      buffer,
      fileName: `MAVCO_APPRENTICESHIP_${new Date().toISOString().split('T')[0]}.xlsx`
    };

  } catch (error) {
    console.error('Excel generation failed:', error);
    throw error;
  }
};


// Generate Excel export
// const generateExcelFromLearners = async () => {
//   try {
//     const learners = await Learner.find().lean();

//     if (learners.length === 0) {
//       throw new Error('No learners found');
//     }

//     // Build rows starting with headers
//     const rows = [EXCEL_HEADERS];

//     learners.forEach(learner => {
//       const row = Object.keys(COLUMN_MAPPING).map(index => {
//         const field = COLUMN_MAPPING[index];
//         const value = learner[field];

//         if (value instanceof Date) {
//           return formatDate(value);
//         }

//         return value !== undefined ? value : '';
//       });

//       rows.push(row);
//     });

//     const worksheet = xlsx.utils.aoa_to_sheet(rows);
//     worksheet['!cols'] = EXCEL_HEADERS.map(() => ({ width: 20 }));

//     const workbook = {
//       SheetNames: ['ARTISAN ENT'],
//       Sheets: {
//         'ARTISAN ENT': worksheet
//       }
//     };

//     // ✅ Write workbook as Excel buffer (true .xlsx file)
//     const buffer = xlsx.write(workbook, {
//       bookType: 'xlsx',
//       type: 'buffer'
//     });

//     // For debug: save locally
//     fs.writeFileSync('debug_output.xlsx', buffer);  // <== Confirm this opens properly in Excel

//     return {
//       buffer,
//       fileName: `MAVCO_APPRENTICESHIP_${new Date().toISOString().split('T')[0]}.xlsx`
//     };

//   } catch (error) {
//     console.error('Excel generation failed:', error);
//     throw error;
//   }
// };


module.exports = { parseExcelAndSave, generateExcelFromLearners };