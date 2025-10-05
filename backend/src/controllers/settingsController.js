// controllers/settingsController.js
const Company = require("../models/Company");
const User = require("../models/user");

const getCompanySettings = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json({ company });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateCompanySettings = async (req, res) => {
  try {
    const {
      name,
      legalName,
      taxNumber,
      uifNumber,
      sdlNumber,
      address,
      contact,
      bankDetails,
      payrollSettings
    } = req.body;

    const company = await Company.findByIdAndUpdate(
      req.user.company,
      {
        $set: {
          name,
          legalName,
          taxNumber,
          uifNumber,
          sdlNumber,
          address,
          contact,
          bankDetails,
          payrollSettings
        }
      },
      { new: true }
    );

    res.json({ message: 'Company settings updated successfully', company });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateUserSettings = async (req, res) => {
  try {
    const { firstName, lastName, phone, email, notifications } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          'profile.firstName': firstName,
          'profile.lastName': lastName,
          'profile.phone': phone,
          email: email,
          'settings.notifications': notifications
        }
      },
      { new: true }
    ).select('-password');

    res.json({ message: 'User settings updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);

    if (!isCurrentPasswordValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getCompanySettings,
  updateCompanySettings,
  getUserSettings,
  updateUserSettings,
  changePassword
};