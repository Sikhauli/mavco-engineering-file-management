const JWT = require("jsonwebtoken");
const { USERS } = require("../utils/constants");

const adminAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (decoded.type !== USERS.ADMIN)
        return res.status(402).send("Access Denied. Unauthorized user.");

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

const vehicleAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (
        decoded.type !== USERS.VEHICLE_MANAGER &&
        decoded.type !== USERS.ADMIN
      )
        return res.status(402).send("Access Denied. Unauthorized user.");

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

const vehicleAuthentication2 = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (
        decoded.type !== USERS.VEHICLE_MANAGER &&
        decoded.type !== USERS.DRIVER &&
        decoded.type !== USERS.SECURITY &&
        decoded.type !== USERS.ADMIN
      )
        return res.status(402).send("Access Denied. Unauthorized user.");

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

const coffinAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (decoded.type !== USERS.COFFIN_MANAGER && decoded.type !== USERS.ADMIN)
        return res.status(402).send("Access Denied. Unauthorized user.");

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

const securityAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (decoded.type !== USERS.SECURITY && decoded.type !== USERS.ADMIN)
        return res.status(402).send("Access Denied. Unauthorized user.");

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

const driverAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (decoded.type !== USERS.DRIVER && decoded.type !== USERS.ADMIN)
        return res.status(402).send("Access Denied. Unauthorized user.");

      req.user = decoded;

      next();
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

const managerAuthentication = (req, res, next) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(402).send("Access denied.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) return res.status(403).send("Access denied!");

      if (decoded.type !== USERS.MANAGER && decoded.type !== USERS.ADMIN)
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
        decoded.type !== USERS.MANAGER &&
        decoded.type !== USERS.ADMIN &&
        decoded.type !== USERS.DRIVER &&
        decoded.type !== USERS.SECURITY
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
  coffinAuthentication,
  vehicleAuthentication,
  vehicleAuthentication2,
  adminAuthentication,
  managerAuthentication,
  driverAuthentication,
  userAuthentication,
  securityAuthentication,
};
