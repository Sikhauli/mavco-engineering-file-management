import React from 'react';
import { FiCheckCircle, FiDownload } from 'react-icons/fi';

const TestProgress = ({ tests, currentUserId }) => {
  // Find user's results for each test
  const testsWithUserResults = tests.map(test => {
    const userResult = test.results?.find(result => result.student === currentUserId);
    return {
      ...test,
      userResult
    };
  });

  // Filter tests user has taken
  const completedTests = testsWithUserResults.filter(test => test.userResult);

  // Calculate statistics for each test to match the course structure
  const testProgressData = completedTests.map(test => {
    const score = test.userResult.score;
    const passed = score >= test.passingScore;
    
    return {
      name: test.title,
      code: test.subject,
      lastActivity: new Date(test.userResult.submittedAt).toLocaleDateString(),
      averageScore: score,
      status: passed ? "On Track" : "Needs Improvement",
      progress: score, // Using score as progress percentage
      completedModules: Math.floor((score / 100) * test.questions.length),
      modules: test.questions.length,
      completedAssignments: passed ? 1 : 0,
      assignments: 1,
      milestones: [
        { 
          name: "Test Completion", 
          completed: true, 
          score: score 
        },
        { 
          name: "Passing Threshold", 
          completed: passed, 
          score: passed ? score : null 
        }
      ]
    };
  });

  return (
    <div>
      {testProgressData.map((test, index) => (
        <div key={index} className="mb-6 last:mb-0">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="text-sm font-medium text-gray-800">
                {test.name} <span className="text-xs text-gray-500">({test.code})</span>
              </h3>
              <p className="text-xs text-gray-500">
                Last activity: {test.lastActivity} • Average score: {test.averageScore}%
              </p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full ${
              test.status === "On Track" 
                ? "bg-green-100 text-green-800" 
                : "bg-yellow-100 text-yellow-800"
            }`}>
              {test.status}
            </span>
          </div>

          <div className="flex items-center mb-2">
            <div className="w-full bg-green-100 rounded-full h-2 mr-3">
              <div 
                className={`h-2 rounded-full ${
                  test.progress > 70 ? "bg-green-500" : "bg-yellow-500"
                }`}
                style={{ width: `${test.progress}%` }}
              ></div>
            </div>
            <span className="text-xs font-medium text-gray-700 min-w-[40px]">
              {test.progress}%
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
            <div className="bg-gray-50 p-2 rounded-lg">
              <p className="text-gray-500">Questions</p>
              <p className="font-medium text-green-700">
                {test.completedModules}/{test.modules}
              </p>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg">
              <p className="text-gray-500">Status</p>
              <p className="font-medium text-green-700">
                {test.completedAssignments}/{test.assignments}
              </p>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg">
              <p className="text-gray-500">Your Score</p>
              <p className="font-medium text-green-700">
                {test.averageScore}%
              </p>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg">
              <p className="text-gray-500">To Pass</p>
              <p className="font-medium text-green-700">
                75%
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-6 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="w-full">
              <p className="text-xs font-medium text-gray-500 mb-3">Test Metrics</p>
              <div className="flex flex-wrap gap-2">
                {test.milestones.map((milestone, i) => (
                  <div 
                    key={i} 
                    className={`flex items-center px-3 py-1.5 rounded-full text-xs border transition-all ${
                      milestone.completed 
                        ? "bg-green-50/80 border-green-200 text-green-800 hover:bg-green-100 shadow-sm"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <FiCheckCircle 
                      className={`mr-2 flex-shrink-0 ${
                        milestone.completed ? "text-green-500" : "text-gray-400"
                      }`} 
                      size={14}
                    />
                    <span className="font-medium">{milestone.name}</span>
                    {milestone.completed && milestone.score && (
                      <span className="ml-2 px-1.5 py-0.5 rounded-full bg-green-100 text-green-800 text-2xs font-bold">
                        {milestone.score}%
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <button className="flex-shrink-0 flex items-center bg-white border border-green-500 text-gray-700 rounded-full hover:bg-gray-50 hover:border-green-800 transition-colors text-xs whitespace-nowrap px-3 py-2">
              <FiDownload className="mr-2" size={14} />
              <span className='text-xs'>Review Answers</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TestProgress;