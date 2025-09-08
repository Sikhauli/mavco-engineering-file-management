import React, { useState } from 'react';
import TestManagement from '../showTestInfo';
import ExamBuilder from '../ExamBuilder';

function TestsTab() {
  const [showTest, setShowTest] = useState(false);

  return (
    <div className='static flex flex-col h-[calc(100vh-100px)]'>
      <button 
        className='flex items-center mt-3 ml-3 w-fit rounded-lg border border-green-500 bg-transparent text-gray-500 hover:text-white hover:bg-green-500 transition-all duration-300 ease-in-out'
        onClick={() => setShowTest(prev => !prev)}
      >
        <span className='text-xs'> {showTest ? "View Exams" : "Build Exam"} </span>
      </button>

      <div className="static mt-4">
        {showTest ? <ExamBuilder /> : <TestManagement />}
      </div>
    </div>
  );
}

export default TestsTab;
