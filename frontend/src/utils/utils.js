export const transformLeavesToEvents = (leaves) => {
    return leaves.map((leave) => {
      const start = leave.startDate || leave.start;
      const end = leave.endDate || leave.end;
  
      return {
        id: leave._id,
        title: `${leave.leaveType} (${leave.status})`,
        start: new Date(start),
        end: new Date(end),
        allDay: true,
        resource: leave, 
      };
    });
  };

