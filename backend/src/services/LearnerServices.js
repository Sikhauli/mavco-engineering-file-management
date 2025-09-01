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
  'Learner Permanently Employed?',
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

const extractDobFromIdNumber = (idNumber) => {
  if (!/^\d{13}$/.test(idNumber)) return null;

  const yy = idNumber.slice(0, 2);
  const mm = idNumber.slice(2, 4);
  const dd = idNumber.slice(4, 6);

  const year = parseInt(yy, 10);
  const fullYear = year >= 0 && year <= 25 ? 2000 + year : 1900 + year; // Adjust range if needed
  const month = parseInt(mm, 10) - 1; // JS months are 0-based
  const day = parseInt(dd, 10);

  const dob = new Date(fullYear, month, day);
  if (isNaN(dob.getTime())) return null;

  return dob;
};

const parseExcelAndSave = async (buffer, editorId) => {
  try {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });

    const learners = [];
    const duplicateIds = [];
    
    // First pass: collect all valid ID numbers from the file
    // START FROM ROW 3 INSTEAD OF ROW 2 (skip the two header rows)
    const idNumbersInFile = [];
    for (let i = 3; i < rawData.length; i++) {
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
    // START FROM ROW 3 INSTEAD OF ROW 2 (skip the two header rows)
    for (let i = 3; i < rawData.length; i++) {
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
            console.warn(`Invalid ID in row ${i + 1}: ${idStr}`); // Adjusted row number for display
            hasRequiredFields = false;
            continue;
          }

          if (existingIds.has(idStr)) {
            duplicateIds.push(idStr);
            hasRequiredFields = false;
            continue;
          }

          learner[field] = idStr;
          learner.dateOfBirth = extractDobFromIdNumber(idStr);
          hasValidId = true;
        }
        else if (field === 'gender') {
          const normalized = String(value).toUpperCase().trim();
          learner[field] = ['MALE', 'FEMALE'].includes(normalized) ? normalized : 'OTHER';
        }
        else if (field.match(/date/i)) {
          let dateValue = moment(value, ['DD/MM/YYYY', 'D/M/YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY', 'M/D/YYYY'], true);
          if (dateValue.isValid()) {
            learner[field] = dateValue.toDate();
            if (field === 'dateOfBirth') {
              console.log(`✅ Parsed DOB for row ${i + 1}: ${formatDate(dateValue.toDate())}`);
            }
          } else {
            console.warn(`Invalid date in row ${i + 1}, field ${field}: ${value}`); // Adjusted row number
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
      skipped: rawData.length - 3 - learners.length, // Adjusted for 3 header rows
      duplicates: duplicateIds.length,
      duplicateIds: duplicateIds
    };

  } catch (error) {
    console.error('Excel processing failed:', error);
    throw error;
  }
};

const generateExcelFromLearners = async () => {
  try {
    const learners = await Learner.find().lean();

    if (learners.length === 0) {
      throw new Error('No learners found');
    }

    // Prepare header rows (matching the original file structure)
    const rows = [
      ['OUTCOME 4.2.2.:  10,000 ARTISANS PER YEAR QUALIFY WITH RELEVANT SKILLS AND FIND EMPLOYMENT'],
      [], // Empty spacer row
      EXCEL_HEADERS // Actual headers
    ];

    // Add learner data
    learners.forEach(learner => {
      const dob = learner.dateOfBirth
                  ? learner.dateOfBirth
                  : (learner.idNumber ? extractDobFromIdNumber(learner.idNumber) : null);
      const row = [
        learner.ofoCode || '',
        learner.tradeDescription || '',
        learner.sspNeeds === 'Yes' ? 'Yes' : 'No',
        learner.learnerName || '',
        learner.otherNames || '',
        learner.surname || '',
        'No',
        learner.idNumber || '',
        learner.passportNumber || '',
        dob ? formatDate(dob, 'YYYY-MM-DD') : '', // Match the format in your file
        learner.citizenship,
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
        learner.agreementRegistrationDate ? formatDate(learner.agreementRegistrationDate, 'DD/MM/YYYY') : '',
        learner.agreementCancelationDate ? formatDate(learner.agreementCancelationDate, 'DD/MM/YYYY') : '',
        learner.cancelationReason || '',
        learner.agreementCompletionDate ? formatDate(learner.agreementCompletionDate, 'DD/MM/YYYY') : '',
        learner.tradeTestStages || '',
        learner.tradeTestDate ? formatDate(learner.tradeTestDate, 'DD/MM/YYYY') : '',
        learner.notYetCompetentReason || '',
        learner.tradeTestCentre || '',
        learner.tradeTestAccreditation || '',
        learner.assessorName || '',
        learner.assessorSurname || '',
        learner.assessorID || '',
        learner.moderatorName || '',
        learner.moderatorSurname || '',
        learner.moderatorID || '',
        learner.competentDate ? formatDate(learner.competentDate, 'DD/MM/YYYY') : '',
        learner.certificationDate ? formatDate(learner.certificationDate, 'DD/MM/YYYY') : '',
        learner.certificationNumber || ''
      ];
      rows.push(row);
    });

    // Create worksheet
    const worksheet = xlsx.utils.aoa_to_sheet(rows);

    // Set column widths (optional)
    worksheet['!cols'] = [
      { width: 10 }, { width: 20 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 },
      { width: 10 }, { width: 15 }, { width: 15 }, { width: 20 }, { width: 15 }, { width: 10 },
      { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 20 }, { width: 25 },
      { width: 20 }, { width: 25 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 20 },
      { width: 20 }, { width: 20 }, { width: 15 }, { width: 15 }, { width: 20 }, { width: 20 },
      { width: 25 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 25 }, { width: 20 },
      { width: 25 }, { width: 20 }, { width: 20 }, { width: 20 }
    ];

    const workbook = {
      SheetNames: ['O-COME 4.2.2  ARTISAN ENT'], // Match the sheet name in your file
      Sheets: {
        'O-COME 4.2.2  ARTISAN ENT': worksheet
      }
    };

    const buffer = xlsx.write(workbook, {
      bookType: 'xlsx',
      type: 'buffer'
    });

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

module.exports = { parseExcelAndSave, generateExcelFromLearners };