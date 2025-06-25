import React, { useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { Doughnut, Bar } from 'react-chartjs-2'; // Importing charts
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, BarElement, CategoryScale, LinearScale } from 'chart.js';

// Registering the chart elements
ChartJS.register(Title, Tooltip, Legend, ArcElement, BarElement, CategoryScale, LinearScale);

const initialRecentReports = [
  {
    id: 1,
    title: 'Monthly Payroll Summary - Jan 2023',
    generatedOn: 'Jan 31, 2023',
  },
  {
    id: 2,
    title: 'Tax Report - Q4 2022',
    generatedOn: 'Jan 15, 2023',
  },
];

export default function ReportsAnalytics() {
  const [reportType, setReportType] = useState('Payroll Summary');
  const [timePeriod, setTimePeriod] = useState('This Month');
  const [department, setDepartment] = useState('All Departments');
  const [recentReports, setRecentReports] = useState(initialRecentReports);

  // Chart data for different reports
  const chartData = {
    'Payroll Summary': {
      labels: ['Salary', 'Bonus', 'Overtime', 'Deductions'],
      datasets: [
        {
          label: 'Payroll Distribution',
          data: [60, 15, 10, 15],
          backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
        },
      ],
    },
    'Tax Deductions': {
      labels: ['Income Tax', 'Social Security', 'Healthcare', 'Other'],
      datasets: [
        {
          label: 'Tax Deductions Breakdown',
          data: [40, 30, 20, 10],
          backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#FF9F40'],
        },
      ],
    },
    'Overtime Analysis': {
      labels: ['Normal Hours', 'Overtime Hours'],
      datasets: [
        {
          label: 'Overtime vs Normal Hours',
          data: [75, 25],
          backgroundColor: ['#36A2EB', '#FFCE56'],
        },
      ],
    },
  };

  const handleGenerateReport = () => {
    // Generate the report based on the selected parameters
    const newReport = {
      id: Date.now(),
      title: `${reportType} - ${timePeriod}`,
      generatedOn: new Date().toLocaleDateString(),
    };
    setRecentReports([newReport, ...recentReports]);
  };

  const handleExportAll = () => {
    alert('Export All triggered');
  };

  const handleDownloadReport = (reportId) => {
    alert(`Download report with ID: ${reportId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Reports & Analytics</h2>
        <div className="flex gap-3">
          <button
            onClick={handleExportAll}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            <FiDownload />
            <span className="text-xs">Export All</span>
          </button>
        </div>
      </div>

      {/* Report Cards with Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['Payroll Summary', 'Tax Deductions', 'Overtime Analysis'].map((title) => (
          <div key={title} className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-lg text-gray-500 font-medium mb-4">{title}</h3>
            <div className="h-64 bg-gray-100 text-gray-500 rounded-lg flex items-center justify-center mb-4">
              {/* Chart rendering */}
              {title === 'Payroll Summary' && <Doughnut data={chartData['Payroll Summary']} />}
              {title === 'Tax Deductions' && <Doughnut data={chartData['Tax Deductions']} />}
              {title === 'Overtime Analysis' && <Doughnut data={chartData['Overtime Analysis']} />}
            </div>
            <button
              onClick={() => alert(`Download ${title} report`)}
              className="w-full py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50"
            >
              Download Report
            </button>
          </div>
        ))}
      </div>

      {/* Custom Report Generator */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg text-gray-800 font-medium mb-4">Custom Report Generator</h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full text-xs text-gray-500 p-2 border border-gray-200 rounded-md"
            >
              <option>Payroll Summary</option>
              <option>Tax Report</option>
              <option>Employee Earnings</option>
              <option>Deductions Report</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time Period</label>
            <select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="w-full text-xs text-gray-500 p-2 border border-gray-200 rounded-md"
            >
              <option>This Month</option>
              <option>Last Month</option>
              <option>This Quarter</option>
              <option>This Year</option>
              <option>Custom Range</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full text-xs text-gray-500 p-2 border border-gray-200 rounded-md"
            >
              <option>All Departments</option>
              <option>IT</option>
              <option>HR</option>
              <option>Finance</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleGenerateReport}
              className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors w-full md:w-auto justify-center"
            >
              <span className="text-xs"> Generate Report </span>
            </button>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="border-t pt-4">
          <h4 className="text-gray-700 font-medium mb-3">Recent Generated Reports</h4>
          <div className="space-y-3">
            {recentReports.map((report) => (
              <div
                key={report.id}
                className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-500 uppercase">{report.title}</p>
                  <p className="text-xs text-gray-500">Generated on {report.generatedOn}</p>
                </div>
                <button
                  onClick={() => handleDownloadReport(report.id)}
                  className="text-indigo-600 hover:text-indigo-800"
                >
                  <FiDownload />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


