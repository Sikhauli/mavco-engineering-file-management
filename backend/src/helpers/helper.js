const { COOKIE_MAX_AGE, USERS, ADMIN_PERMISSIONS } = require("../utils/constants");
const JWT = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/user");
const CryptoJS = require('crypto-js');

const sendCookie = (res, token, maxAge) => {
  const isDevelopment = process.env.NODE_ENV === "development";

  res.cookie("TAST", token, {
    httpOnly: true,
    maxAge: maxAge ? maxAge : COOKIE_MAX_AGE,
    secure: isDevelopment ? false : true,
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

// for filtering data by branch
const readWriteUserBranch = async (req, res) => {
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

  const branch =
    user?.permission !== ADMIN_PERMISSIONS.FULL_ACCESS ? user?.branch : null;

  return branch;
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


module.exports = {
  readWriteUserBranch,
  getLoggedinUser,
  isSuperAdmin,
  sendCookie,
  createToken,
  routeErrors,
  isValidDocument,
  documentExists,
  generateRandomColor
};
