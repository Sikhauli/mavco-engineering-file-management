import React from 'react';

const HelpSection = () => {
  const tips = [
    "EMP201 due by 7th of each month",
    "IRP5s by end of March",
    "Keep records for 5 years",
    "View filing history for audit trails"
  ];

  return (
    <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-3">
      <h3 className="text-xs font-semibold text-gray-900 mb-2 flex items-center">
        <span className="text-xs mr-1">💡</span>
        Filing Tips
      </h3>
      <ul className="space-y-1 text-xs text-gray-700">
        {tips.map((tip, index) => (
          <li key={index} className="flex items-start">
            <span className="text-green-600 mr-1 flex-shrink-0">•</span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HelpSection;