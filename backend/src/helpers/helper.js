const { COOKIE_MAX_AGE, USERS, ADMIN_PERMISSIONS } = require("../utils/constants");
const JWT = require("jsonwebtoken");
const Learner = require('../models/learner') 
const mongoose = require("mongoose");
const User = require("../models/user");
const xlsx = require("xlsx");

const sendCookie = (res, token, maxAge) => {
  const isDevelopment = process.env.NODE_ENV === "development";

  res.cookie("TAST", token, {
    httpOnly: true,
    secure: isDevelopment ? false : true,
    sameSite: "None", 
    partitioned: process.env.NODE_ENV === "production",  
    maxAge: maxAge || COOKIE_MAX_AGE,
    path: "/",
  });

};

const createToken = (user, userType) => {
  const payload = { _id: user._id, type: userType };

  return JWT.sign(payload, process.env.ACCESS_TOKEN, {
    expiresIn: "1h", //removing that, means the token does not expire
  });
};

const routeErrors = (res, error, msg) => {

  if (res.headersSent) return;

  if (error?.code === 11000) {
    return res.status(400).send("Dublicates of unique values.");
  } else if (error?.message) {
    return res.status(401).send(error.message);
  } else {
    return res.status(401).send(msg);
  }
};

const isValidDocument = async (res, ids) => {
  for (const id in ids) {
    //check if the document exists in the collection
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(406).send(`${id} does not exist.`);
  }
};

const documentExists = async (res, itemId, document) => {
  try {
    //check if the document exists in the collection
    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(406).send(`${itemId} does not exist.`);
    }

    if (document) {
      const exists = await document.findOne({ _id: itemId });
      if (!exists) {
        return res.status(406).send(`${itemId} does not exist`);
      }
      return await exists; //return the document
    }
  } catch (error) {
    routeErrors(res, error, "Unable to find the information in our system.");
  }
};

const getLoggedinUser = async (req, res) => {
  const { TAST } = req.cookies;

  if (!TAST) return res.status(401).send("Session expired!");

  //verify token
  JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
    if (err) {
      return res.status(402).send("Access Denied!");
    }

    if (
      decoded.type !== USERS.ADMIN &&
      decoded.type !== USERS.DRIVER &&
      decoded.type !== USERS.MANAGER &&
      decoded.type !== USERS.MANAGER
    )
      return res.status(403).send("Access denied.");

    req.user = decoded;
  });

  const user = await User.findById(req.user?._id);
  if (!user) return res.status(402).send("Access Denied!");

  return user;
};

const isSuperAdmin = async (req, res) => {
  const { TAST } = req.cookies;

  if (!TAST) return res.status(401).send("Session expired!");

  //verify token
  JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
    if (err) {
      return res.status(402).send("Access Denied!");
    }

    if (
      decoded.type !== USERS.ADMIN &&
      decoded.type !== USERS.DRIVER &&
      decoded.type !== USERS.MANAGER &&
      decoded.type !== USERS.MANAGER
    )
      return res.status(403).send("Access denied.");

    req.user = decoded;
  });

  const user = await User.findById(req.user?._id);
  if (!user) return res.status(402).send("Access Denied!");

  return user?.permission === ADMIN_PERMISSIONS.FULL_ACCESS;
};

const generateRandomColor = () => {
  const randomColor = Math.floor(Math.random() * 16777215).toString(16);
  return `#${randomColor.padStart(6, '0')}`; 
};

const parseExcelAndSave = async (buffer, editorId) => {
  try {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // Get raw data (header is row 2 in Excel = rawData[1])
    const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });

    const columnIndexMapping = {
      0: 'ofoCode',     
      1: 'tradeDescription',   
      2: 'sspNeeds',         
      3: 'learnerName',      
      4: 'otherNames',       
      5: 'surname',       
      // Column G (Learner Permanently Employed?) - SKIPPED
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

    // Process data (starts after header row)
    const learners = [];
    for (let i = 2; i < rawData.length; i++) {
      const row = rawData[i];
      if (!row || row.length === 0) continue;

      const learner = { editor: editorId };

      for (const [index, field] of Object.entries(columnIndexMapping)) {
        const colIndex = parseInt(index);
        const value = row[colIndex];

        if (value === null || value === undefined || value === '') continue;

        if (field === 'idNumber') {
          const idStr = String(value).padStart(13, '0').trim();
          if (!/^\d{13}$/.test(idStr)) {
            console.warn(`Invalid ID in row ${i+2}: ${idStr}`);
            continue;
          }
          
          learner[field] = idStr;
        }
        else if (field === 'gender') {
          const normalized = String(value).toUpperCase().trim();
          learner[field] = ['MALE', 'FEMALE'].includes(normalized) ? normalized : 'OTHER';
        }
        else if (field.match(/date|Date/i)) {
          let dateValue;
          
          if (typeof value === 'object' && value.D !== undefined) {
            dateValue = new Date(value.y, value.m - 1, value.d);
          } 
          else if (typeof value === 'number') {
            dateValue = xlsx.SSF.parse_date_code(value);
          } 
          else {
            dateValue = new Date(value);
          }

          if (dateValue instanceof Date && !isNaN(dateValue.getTime())) {
            learner[field] = new Date(dateValue.toISOString());
          } else {
            console.warn(`Invalid date in row ${i+2}, field ${field}: ${value}`);
            learner[field] = undefined;
          }
        }
        else {
          learner[field] = String(value).trim();
        }
      }

      if (learner.learnerName && learner.surname && learner.idNumber) {
        learners.push(learner);
      }
    }

    // Insert to DB
    if (learners.length > 0) {
      await Learner.insertMany(learners);
    }

    return { 
      success: true,
      processed: learners.length,
      skipped: rawData.length - 2 - learners.length 
    };

  } catch (error) {
    console.error('Excel processing failed:', error);
    throw error;
  }
};

// Helper function to format date
const formatDate = async (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

module.exports = {
  getLoggedinUser,
  isSuperAdmin,
  sendCookie,
  createToken,
  routeErrors,
  isValidDocument,
  documentExists,
  generateRandomColor,
  parseExcelAndSave,
  formatDate
};
