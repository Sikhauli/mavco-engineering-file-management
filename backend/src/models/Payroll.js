const mongoose = require("mongoose");

const payrollSchema = new mongoose.Schema({
    employee: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    month: { 
      type: Number, 
      required: true 
    }, 
    year: { 
      type: Number, 
      required: true 
    },
    normalPay: { 
      type: Number, 
      required: true 
    },
    overtimeSaturday: { 
      type: Number, 
      default: 0 
    },
    overtimeSunday: { 
      type: Number, 
      default: 0 
    },
    relocationAllowance: { 
      type: Number, 
      default: 0 
    },
    bonus: { 
      type: Number, 
      default: 0 
    },
    uifEmployee: { 
      type: Number 
    },
    uifEmployer: { 
      type: Number 
    },
    sdl: { 
      type: Number 
    },
    paye: { 
      type: Number 
    },
    loans: { 
      type: Number,
      default: 0 
    },
    loanBalance: { 
      type: Number, 
      default: 0 
    },
    grossPay: { 
      type: Number 
    },
    totalDeductions: { 
      type: Number 
    },
    netPay: { 
      type: Number 
    },
    status: { 
      type: String, 
      enum: ['draft', 'approved', 'paid'], 
      default: 'draft' 
    },
    paidDate: { 
      type: Date 
    },
    company: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Company', 
      required: true 
    }
  });