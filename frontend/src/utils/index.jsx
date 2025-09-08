export function formatNextPayrollDate(paymentDay) {
    
    if (!paymentDay || isNaN(paymentDay)) return "Not set";
    
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // Handle months with fewer days than payment day
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const adjustedPaymentDay = Math.min(paymentDay, daysInMonth);
    
    // Create date for this month's payment
    let paymentDate = new Date(currentYear, currentMonth, adjustedPaymentDay);
    
    // Adjust for weekends
    paymentDate = adjustForWeekend(paymentDate);
    
    // If payment date hasn't passed yet this month (including adjustments)
    if (today <= paymentDate) {
      return `${paymentDate.getDate()} ${paymentDate.toLocaleString('default', { month: 'long' })}`;
    }
    
    // Otherwise use next month
    const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
    
    // Handle next month's days
    const nextMonthDays = new Date(nextYear, nextMonth + 1, 0).getDate();
    const nextAdjustedDay = Math.min(paymentDay, nextMonthDays);
    
    let nextPaymentDate = new Date(nextYear, nextMonth, nextAdjustedDay);
    nextPaymentDate = adjustForWeekend(nextPaymentDate);
    
    return `${nextPaymentDate.getDate()} ${nextPaymentDate.toLocaleString('default', { month: 'long' })}`;
  }
  
  export function getDaysRemainingDisplay(paymentDay) {
    if (!paymentDay || isNaN(paymentDay)) return "(date not set)";
    
    const daysLeft = getDaysRemaining(paymentDay);
    
    if (daysLeft === 0) {
      return <span className="text-yellow-500">Today!</span>;
    }
    
    return `(${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left)`;
  }
  
  function getDaysRemaining(paymentDay) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // Handle current month's days
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const adjustedPaymentDay = Math.min(paymentDay, daysInMonth);
    
    // Create date for this month's payment
    let paymentDate = new Date(currentYear, currentMonth, adjustedPaymentDay);
    paymentDate = adjustForWeekend(paymentDate);
    paymentDate.setHours(0, 0, 0, 0);
    
    // If payment date has passed this month, use next month
    if (today > paymentDate) {
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      
      const nextMonthDays = new Date(nextYear, nextMonth + 1, 0).getDate();
      const nextAdjustedDay = Math.min(paymentDay, nextMonthDays);
      
      paymentDate = new Date(nextYear, nextMonth, nextAdjustedDay);
      paymentDate = adjustForWeekend(paymentDate);
      paymentDate.setHours(0, 0, 0, 0);
    }
    
    // Calculate difference in days
    const diffTime = paymentDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  
  function adjustForWeekend(date) {
    const dayOfWeek = date.getDay();
    const newDate = new Date(date);
    
    // If Saturday, move to Friday
    if (dayOfWeek === 6) {
      newDate.setDate(newDate.getDate() - 1);
    }
    // If Sunday, move to Monday
    else if (dayOfWeek === 0) {
      newDate.setDate(newDate.getDate() + 1);
    }
    
    return newDate;
  }