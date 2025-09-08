import React from 'react';
import { FiBook, FiAward, FiCalendar, FiChevronRight } from 'react-icons/fi';

const TestCards = ({ tests, currentUser }) => {
  // Find user's results for each test
  const testsWithUserResults = tests.map(test => {
    const userResult = test.results?.find(result => result.student === currentUser._id);
    return {
      ...test,
      userResult
    };
  });

  // Filter tests user has taken
  const testsTaken = testsWithUserResults.filter(test => test.userResult);

  // Filter upcoming tests
  const upcomingTests = testsWithUserResults.filter(test => 
    !test.userResult && test.status === 'upcoming'
  );

  // Calculate statistics
  const testsTakenCount = testsTaken.length;
  const averageScore = testsTaken.length > 0 
    ? testsTaken.reduce((sum, test) => sum + test.userResult.score, 0) / testsTaken.length 
    : 0;
  
  // Find highest scoring test
  const topTest = testsTaken.length > 0 
    ? testsTaken.reduce((highest, test) => 
        test.userResult.score > highest.userResult.score ? test : highest
      ) 
    : null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
      {/* Tests Summary Card */}
      <div className="bg-white rounded-xl shadow-sm p-5 border border-blue-100">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-semibold text-gray-700">Tests Summary</h2>
          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
            {testsTakenCount} taken
          </span>
        </div>
        <div className="relative pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Performance</span>
            <span className="text-xs text-gray-500">Avg: {Math.round(averageScore)}%</span>
          </div>
          <div className="overflow-hidden h-2 mb-2 text-xs flex rounded bg-blue-100">
            <div 
              style={{ width: `${averageScore}%` }} 
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-blue-400 to-blue-600"
            ></div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-3 text-center">
          <div>
            <p className="text-xs text-gray-500">Tests</p>
            <p className="text-sm font-semibold text-blue-700">{testsTakenCount}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Passed</p>
            <p className="text-sm font-semibold text-blue-700">
              {testsTaken.filter(test => test.userResult.score >= test.passingScore).length}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Avg Score</p>
            <p className="text-sm font-semibold text-blue-700">
              {testsTakenCount > 0 ? Math.round(averageScore) : 0}%
            </p>
          </div>
        </div>
      </div>

      {/* Top Test Card */}
      {topTest ? (
        <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Top Performance</h2>
          <div className="flex items-center mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center mr-3">
              <FiAward className="text-green-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-800">
                {topTest.title}
              </h3>
              <p className="text-xs text-gray-500">{topTest.subject}</p>
            </div>
          </div>
          <div className="flex justify-between items-center mt-3">
            <div>
              <p className="text-xs text-gray-500">Your Score</p>
              <p className="text-sm font-semibold text-green-700">
                {topTest.userResult.score}%
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">To Pass</p>
              <p className="text-sm font-semibold text-green-700">
                {topTest.passingScore}%
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <p className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                topTest.userResult.score >= topTest.passingScore 
                  ? 'text-green-600 bg-green-100' 
                  : 'text-red-600 bg-red-100'
              }`}>
                {topTest.userResult.score >= topTest.passingScore ? 'Passed' : 'Failed'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 flex items-center justify-center">
          <div className="text-center">
            <FiBook className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No tests taken yet</p>
          </div>
        </div>
      )}

      {/* Upcoming Test Card */}
      {upcomingTests.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-5 border border-orange-100">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Next Test</h2>
          <div className="flex items-start mb-2">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center mr-3">
              <FiCalendar className="text-orange-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-800">
                {upcomingTests[0].title}
              </h3>
              <p className="text-xs text-gray-500">
                {upcomingTests[0].subject} • {new Date(upcomingTests[0].date).toLocaleDateString()} at {upcomingTests[0].time}
              </p>
            </div>
          </div>
          <button className="w-full mt-3 flex items-center justify-center px-3 py-1.5 border border-orange-300 text-orange-600 hover:bg-orange-50 rounded-lg text-xs transition-all">
            View Details
            <FiChevronRight className="ml-1" />
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 flex items-center justify-center">
          <div className="text-center">
            <FiCalendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No upcoming tests</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestCards;