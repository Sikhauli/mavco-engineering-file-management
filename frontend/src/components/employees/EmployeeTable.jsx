import { useState, useEffect } from 'react';
import { PayrollService } from '../../services/payrollService';
import { Table } from '../common/Table';

export default function EmployeeTable() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const data = await PayrollService.getEmployees();
      setEmployees(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClockAction = async (employeeId, type) => {
    try {
      await PayrollService.recordClock(employeeId, type);
      fetchEmployees(); // Refresh data
    } catch (err) {
      setError(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Position', accessor: 'position' },
    { header: 'Department', accessor: 'department' },
    { header: 'Salary', accessor: 'salary' },
    { 
      header: 'Actions', 
      cell: (row) => (
        <div className="flex gap-2">
          <button 
            onClick={() => handleClockAction(row._id, 'in')}
            className="btn btn-sm btn-primary"
          >
            Clock In
          </button>
          <button 
            onClick={() => handleClockAction(row._id, 'out')}
            className="btn btn-sm btn-secondary"
          >
            Clock Out
          </button>
        </div>
      )
    }
  ];

  if (loading) return <div>Loading employees...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <Table columns={columns} data={employees} />;
}