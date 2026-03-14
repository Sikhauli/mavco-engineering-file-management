// middleware/validatePayrun.js
const validatePayrunForCalculation = (req, res, next) => {
    if (!req.body.payPeriod?.startDate || !req.body.payPeriod?.endDate) {
      return res.status(400).json({ message: 'Pay period dates required' });
    }
    next();
  };