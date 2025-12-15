const User = require("../models/user");
const Learner = require("../models/learner");
const {routeErrors} = require("../helpers/helper")


const getEmployees = async (req, res) => {
  const page = req.query.page ? Number(req.query.page) - 1 : 0;
  const keyword = req.query.keyword || "";
  const type = req.query?.type || "";
  const status = req.query?.status || "";
  const dataPerPage = req.query.dataPerPage ? Number(req.query.dataPerPage) : 10;
  const modelType = req.query?.modelType || ""; 

  try {
    // User filters - only active users
    const userFilters = {
      status: "ACTIVE", // Only active users
      $and: [
        { type: { $ne: "SUPER-ADMIN" } },
        ...(type ? [{ type: { $regex: type, $options: "i" } }] : [])
      ],
      $or: [
        { firstName: { $regex: keyword, $options: "i" } },
        { lastName: { $regex: keyword, $options: "i" } },
        { employeeNumber: { $regex: keyword, $options: "i" } },
        { email: { $regex: keyword, $options: "i" } },
        { "employmentDetails.position": { $regex: keyword, $options: "i" } },
        { "employmentDetails.department": { $regex: keyword, $options: "i" } },
      ],
    };

    // Learner filters - only active learners
    const learnerFilters = {
      status: "ACTIVE", // Only active learners
      $or: [
        { learnerName: { $regex: keyword, $options: "i" } },
        { surname: { $regex: keyword, $options: "i" } },
        { otherNames: { $regex: keyword, $options: "i" } },
        { idNumber: { $regex: keyword, $options: "i" } },
        { email: { $regex: keyword, $options: "i" } },
        { tradeDescription: { $regex: keyword, $options: "i" } },
      ],
    };

    // Adjust queries based on modelType filter
    const userQuery = modelType === 'LEARNER' ? [] : [User.countDocuments(userFilters)];
    const learnerQuery = modelType === 'USER' ? [] : [Learner.countDocuments(learnerFilters)];

    const [userCount, learnerCount] = await Promise.all([
      ...userQuery,
      ...learnerQuery
    ]);

    const totalCount = (userCount || 0) + (learnerCount || 0);

    // Get data with pagination
    const userPromise = modelType === 'LEARNER' ? Promise.resolve([]) : 
      User.find(userFilters)
        .skip(page * dataPerPage)
        .limit(dataPerPage)
        .sort({ createdAt: -1 })
        .select('-password')
        .populate('company', 'name');

    const learnerPromise = modelType === 'USER' ? Promise.resolve([]) :
      Learner.find(learnerFilters)
        .skip(page * dataPerPage)
        .limit(dataPerPage)
        .sort({ createdAt: -1 })
        .populate('editor', 'firstName lastName');

    const [users, learners] = await Promise.all([userPromise, learnerPromise]);
    // Format results with consistent structure
    const formatUser = (user) => ({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      email: user.email,
      employeeNumber: user.employeeNumber,
      status: user.status,
      type: user.type,
      employeeType: user.employeeType,
      position: user.position || user.employmentDetails?.position,
      department: user.department || user.employmentDetails?.department,
      phoneNumber: user.phoneNumber,
      identityNumber: user.identityNumber,
      company: user.company,
      modelType: 'USER',
      createdAt: user.createdAt,
      personalDetails: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        identityNumber: user.identityNumber
      },
      employmentDetails: user.employmentDetails,
      taxDetails: user.taxDetails
    });

    const formatLearner = (learner) => ({
      _id: learner._id,
      firstName: learner.learnerName,
      lastName: learner.surname,
      fullName: `${learner.learnerName} ${learner.surname}`,
      otherNames: learner.otherNames,
      email: learner.email,
      employeeNumber: learner.idNumber,
      status: learner.status,
      type: learner.type,
      employeeType: 'LEARNER',
      position: learner.tradeDescription,
      department: learner.seta,
      phoneNumber: learner.phoneNumber,
      identityNumber: learner.idNumber,
      editor: learner.editor,
      modelType: 'LEARNER',
      createdAt: learner.createdAt,
      personalDetails: {
        firstName: learner.learnerName,
        lastName: learner.surname,
        otherNames: learner.otherNames,
        email: learner.email,
        phoneNumber: learner.phoneNumber,
        identityNumber: learner.idNumber,
        dateOfBirth: learner.dateOfBirth,
        gender: learner.gender
      },
      employmentDetails: learner.employmentDetails,
      taxDetails: learner.taxDetails,
      tradeDescription: learner.tradeDescription,
      ofoCode: learner.ofoCode,
      seta: learner.seta
    });

    const combinedResults = [
      ...users.map(formatUser),
      ...learners.map(formatLearner)
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
     .slice(0, dataPerPage);

    res.send({ 
      users: combinedResults, 
      numUsers: totalCount,
      breakdown: {
        users: userCount || 0,
        learners: learnerCount || 0
      },
      pagination: {
        page: page + 1,
        dataPerPage,
        totalPages: Math.ceil(totalCount / dataPerPage)
      }
    });
  } catch (error) {
    console.error('Error in getEmployees:', error);
    routeErrors(res, error, "Unable to get employees!");
  }
};

const getEmployee = async (req, res) => {
    try {
      const { id } = req.params;

      // Try User model first
      let employee = await User.findById(id)
        .select('-password')
        .populate('company', 'name');
      
      if (employee) {
        const formattedUser = {
          ...employee._doc,
          modelType: 'USER',
          fullName: `${employee.firstName} ${employee.lastName}`,
          personalDetails: {
            firstName: employee.firstName,
            lastName: employee.lastName,
            email: employee.email,
            phoneNumber: employee.phoneNumber,
            identityNumber: employee.identityNumber
          }
        };
        return res.send(formattedUser);
      }

      // If not found in User, try Learner model
      employee = await Learner.findById(id)
        .populate('editor', 'firstName lastName');
      
      if (employee) {
        const formattedLearner = {
          ...employee._doc,
          modelType: 'LEARNER',
          fullName: `${employee.learnerName} ${employee.surname}`,
          personalDetails: {
            firstName: employee.learnerName,
            lastName: employee.surname,
            otherNames: employee.otherNames,
            email: employee.email,
            phoneNumber: employee.phoneNumber,
            identityNumber: employee.idNumber,
            dateOfBirth: employee.dateOfBirth,
            gender: employee.gender
          }
        };
        return res.send(formattedLearner);
      }

      // If not found in either model
      return res.status(404).json({ message: "Employee not found" });

    } catch (error) {
      console.error('Error in getEmployee:', error);
      routeErrors(res, error, "Unable to get employee!");
    }
};

// Get only active users (for payroll/filing systems)
const getUsersOnly = async (req, res) => {
    const page = req.query.page ? Number(req.query.page) - 1 : 0;
    const keyword = req.query.keyword || "";
    const type = req.query?.type || "";
    const dataPerPage = req.query.dataPerPage ? Number(req.query.dataPerPage) : 10;

    try {
      const filters = {
        status: "ACTIVE", // Only active users
        $and: [
          { type: { $ne: "SUPER-ADMIN" } },
          ...(type ? [{ type: { $regex: type, $options: "i" } }] : [])
        ],
        $or: [
          { firstName: { $regex: keyword, $options: "i" } },
          { lastName: { $regex: keyword, $options: "i" } },
          { employeeNumber: { $regex: keyword, $options: "i" } },
          { email: { $regex: keyword, $options: "i" } },
          { "employmentDetails.position": { $regex: keyword, $options: "i" } },
        ],
      };

      const numUsers = await User.countDocuments(filters);

      const users = await User.find(filters)
        .skip(page * dataPerPage)
        .limit(dataPerPage)
        .sort({ createdAt: -1 })
        .select('-password')
        .populate('company', 'name');

      const formattedUsers = users.map(user => ({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        employeeNumber: user.employeeNumber,
        status: user.status,
        type: user.type,
        employeeType: user.employeeType,
        position: user.position || user.employmentDetails?.position,
        department: user.department || user.employmentDetails?.department,
        phoneNumber: user.phoneNumber,
        identityNumber: user.identityNumber,
        company: user.company,
        personalDetails: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          identityNumber: user.identityNumber
        },
        employmentDetails: user.employmentDetails,
        taxDetails: user.taxDetails
      }));

      res.send({ users: formattedUsers, numUsers });
    } catch (error) {
      routeErrors(res, error, "Unable to get users!");
    }
};

// Get only learners
const getLearnersOnly = async (req, res) => {
    const page = req.query.page ? Number(req.query.page) - 1 : 0;
    const keyword = req.query.keyword || "";
    const status = req.query?.status || "";
    const dataPerPage = req.query.dataPerPage ? Number(req.query.dataPerPage) : 10;

    try {
      const filters = {
        ...(status ? { status: { $regex: status, $options: "i" } } : {}),
        $or: [
          { learnerName: { $regex: keyword, $options: "i" } },
          { surname: { $regex: keyword, $options: "i" } },
          { otherNames: { $regex: keyword, $options: "i" } },
          { idNumber: { $regex: keyword, $options: "i" } },
          { email: { $regex: keyword, $options: "i" } },
          { tradeDescription: { $regex: keyword, $options: "i" } },
        ],
      };

      const numLearners = await Learner.countDocuments(filters);

      const learners = await Learner.find(filters)
        .skip(page * dataPerPage)
        .limit(dataPerPage)
        .sort({ createdAt: -1 })
        .populate('editor', 'firstName lastName');

      const formattedLearners = learners.map(learner => ({
        _id: learner._id,
        firstName: learner.learnerName,
        lastName: learner.surname,
        fullName: `${learner.learnerName} ${learner.surname}`,
        otherNames: learner.otherNames,
        email: learner.email,
        employeeNumber: learner.idNumber,
        status: learner.status,
        type: learner.type,
        employeeType: 'LEARNER',
        position: learner.tradeDescription,
        department: learner.seta,
        phoneNumber: learner.phoneNumber,
        identityNumber: learner.idNumber,
        editor: learner.editor,
        personalDetails: {
          firstName: learner.learnerName,
          lastName: learner.surname,
          otherNames: learner.otherNames,
          email: learner.email,
          phoneNumber: learner.phoneNumber,
          identityNumber: learner.idNumber,
          dateOfBirth: learner.dateOfBirth,
          gender: learner.gender
        },
        employmentDetails: learner.employmentDetails,
        taxDetails: learner.taxDetails,
        tradeDescription: learner.tradeDescription,
        ofoCode: learner.ofoCode,
        seta: learner.seta
      }));

      res.send({ learners: formattedLearners, numLearners });
    } catch (error) {
      routeErrors(res, error, "Unable to get learners!");
    }
};

module.exports = {
    getEmployees, 
    getEmployee,   
    getUsersOnly,     
    getLearnersOnly    
};