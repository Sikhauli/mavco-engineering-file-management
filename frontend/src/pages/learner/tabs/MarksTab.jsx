import React from 'react';

const MarksTab = () => {
  const marks = [
    { id: 1, student: 'John Doe', test: 'Math Midterm', subject: 'Mathematics', mark: 85, grade: 'A', date: '2023-11-15' },
    { id: 2, student: 'Jane Smith', test: 'Science Quiz', subject: 'Science', mark: 78, grade: 'B+', date: '2023-11-10' },
  ];

  const getGradeColor = (grade) => {
    if (grade.includes('A')) return 'bg-green-100 text-green-800';
    if (grade.includes('B')) return 'bg-blue-100 text-blue-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-800">Student Marks</h2>
        <button className="bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 transition-colors text-xs">
          Add Marks
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-xs">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-gray-500">Student</th>
              <th className="px-3 py-2 text-left font-medium text-gray-500">Test</th>
              <th className="px-3 py-2 text-left font-medium text-gray-500">Subject</th>
              <th className="px-3 py-2 text-left font-medium text-gray-500">Mark</th>
              <th className="px-3 py-2 text-left font-medium text-gray-500">Grade</th>
              <th className="px-3 py-2 text-left font-medium text-gray-500">Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {marks.map((mark) => (
              <tr key={mark.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 whitespace-nowrap font-medium text-gray-900">{mark.student}</td>
                <td className="px-3 py-2 whitespace-nowrap text-gray-500">{mark.test}</td>
                <td className="px-3 py-2 whitespace-nowrap text-gray-500">{mark.subject}</td>
                <td className="px-3 py-2 whitespace-nowrap text-gray-500">{mark.mark}%</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className={`px-2 inline-flex leading-5 font-semibold rounded-full ${getGradeColor(mark.grade)}`}>
                    {mark.grade}
                  </span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-gray-500">{mark.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarksTab;