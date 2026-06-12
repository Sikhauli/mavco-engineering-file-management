"use strict";

const JWT = require("jsonwebtoken");
const { USERS } = require("../utils/constants");

const adminAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (decoded.type !== USERS.ADMIN && decoded.type !== USERS.SUPER_ADMIN)
        return res.status(402).send("Access Denied. Unauthorized user.");

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

const userAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;
    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied! Session expired.");
      if (
        decoded.type !== USERS.EMPLOYEE &&
        decoded.type !== USERS.ADMIN &&
        decoded.type !== USERS.SUPER_ADMIN &&
        decoded.type !== USERS.HR &&
        decoded.type !== USERS.FINANCE &&
        decoded.type !== USERS.LEARNER &&
        decoded.type !== USERS.APPLICANT
      ) {
        return res.status(402).send("Access Denied.");
      }

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

module.exports = {
  adminAuthentication,
  userAuthentication,
};
