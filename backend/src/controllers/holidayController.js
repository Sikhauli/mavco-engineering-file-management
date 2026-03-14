// controllers/holidayController.js
const holidayService = require('../services/holidayService');
const Holiday = require('../models/Holiday');

// Sync holidays for a specific year
const syncHolidays = async (req, res) => {
  try {
    const { year } = req.params;
    const companyId = req.user?.company || null;
    
    const holidays = await holidayService.fetchHolidaysFromAPI(year);
    const count = await holidayService.saveHolidaysToDB(holidays, year, companyId);
    
    res.json({
      success: true,
      message: `Synced ${count} holidays for ${year}`,
      data: { year, count }
    });
  } catch (error) {
    console.error('Sync holidays error:', error);
    res.status(500).json({
      success: false,
      message: 'Error syncing holidays',
      error: error.message
    });
  }
};

// Sync multiple years (for initialization)
const syncMultipleYears = async (req, res) => {
  try {
    const { startYear, endYear } = req.body;
    const companyId = req.user?.company || null;
    
    const years = [];
    for (let year = startYear; year <= endYear; year++) {
      years.push(year);
    }
    
    const results = await holidayService.syncHolidaysForYears(years, 'ZA', companyId);
    
    res.json({
      success: true,
      message: 'Holidays synced successfully',
      data: results
    });
  } catch (error) {
    console.error('Sync multiple years error:', error);
    res.status(500).json({
      success: false,
      message: 'Error syncing holidays',
      error: error.message
    });
  }
};

// Get holidays for a specific year
const getHolidaysByYear = async (req, res) => {
  try {
    const { year } = req.params;
    const companyId = req.user?.company || null;
    
    const holidays = await Holiday.find({
      year: parseInt(year),
      $or: [
        { company: companyId },
        { company: null }
      ]
    }).sort({ workDate: 1 });
    
    res.json({
      success: true,
      data: holidays
    });
  } catch (error) {
    console.error('Get holidays error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching holidays',
      error: error.message
    });
  }
};

// Manually add a holiday (for admin)
const addHoliday = async (req, res) => {
  try {
    const { workDate, name, type } = req.body;
    const companyId = req.user.company;
    const year = new Date(workDate).getFullYear();
    
    const holiday = new Holiday({
      workDate,
      name,
      year,
      type,
      company: companyId
    });
    
    await holiday.save();
    
    res.status(201).json({
      success: true,
      message: 'Holiday added successfully',
      data: holiday
    });
  } catch (error) {
    console.error('Add holiday error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding holiday',
      error: error.message
    });
  }
};

// Delete/Deactivate holiday
const deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Soft delete
    await Holiday.findByIdAndUpdate(id, { isActive: false });
    
    res.json({
      success: true,
      message: 'Holiday deleted successfully'
    });
  } catch (error) {
    console.error('Delete holiday error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting holiday',
      error: error.message
    });
  }
};

module.exports = {
  syncHolidays,
  syncMultipleYears,
  getHolidaysByYear,
  addHoliday,
  deleteHoliday
};