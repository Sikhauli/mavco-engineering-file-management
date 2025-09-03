import React from 'react';
import { FiClock, FiAward, FiChevronRight } from 'react-icons/fi';

const TestMilestones = ({ tests, currentUserId }) => {
    
  // Find user's results for each test
  const testsWithUserResults = tests.map(test => {
    const userResult = test.results?.find(result => result.student === currentUserId);
    return {
      ...test,
      userResult
    };
  });

  // Filter tests user has taken (for achievements)
  const completedTests = testsWithUserResults.filter(test => test.userResult);
  
  // Filter upcoming tests (for milestones)
  const upcomingTests = testsWithUserResults.filter(test => 
    !test.userResult && test.status === 'upcoming'
  );

  // Calculate days until test
  const calculateDaysLeft = (testDate) => {
    const today = new Date();
    const testDay = new Date(testDate);
    const diffTime = testDay - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Generate upcoming milestones from upcoming tests
  const upcomingMilestones = upcomingTests.map(test => {
    const daysLeft = calculateDaysLeft(test.date);
    return {
      title: test.title,
      course: test.subject,
      due: new Date(test.date).toLocaleDateString(),
      daysLeft: daysLeft,
      priority: daysLeft <= 3 ? "urgent" : "normal"
    };
  });

  // Generate achievements from completed tests
  const achievements = completedTests.map(test => {
    const passed = test.userResult.score >= test.passingScore;
    return {
      title: `${passed ? "Passed" : "Completed"} ${test.title}`,
      description: `Scored ${test.userResult.score}% in ${test.subject}`,
      date: new Date(test.userResult.submittedAt).toLocaleDateString(),
      badge: passed ? "gold" : "silver"
    };
  });

  // Add some additional achievements based on performance
  if (completedTests.length > 0) {
    const averageScore = completedTests.reduce((sum, test) => sum + test.userResult.score, 0) / completedTests.length;
    
    if (averageScore >= 80) {
      achievements.unshift({
        title: "Consistent High Performer",
        description: "Maintained an average score of 80% or higher",
        date: "Current",
        badge: "gold"
      });
    }
    
    if (completedTests.length >= 3) {
      achievements.unshift({
        title: "Test Champion",
        description: "Completed 3 or more assessments",
        date: "Current",
        badge: "gold"
      });
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Upcoming Test Milestones */}
      <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
        <h2 className="text-md font-semibold text-gray-800 mb-4">
          <FiClock className="inline mr-2 text-green-600" />
          Upcoming Tests
        </h2>
        
        {upcomingMilestones.length > 0 ? (
          <div className="space-y-4">
            {upcomingMilestones.map((item, index) => (
              <div 
                key={index} 
                className={`p-3 rounded-lg border-l-4 ${
                  item.priority === "urgent" 
                    ? "border-red-500 bg-red-50" 
                    : "border-blue-500 bg-blue-50"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-medium text-gray-800">{item.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{item.course}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    item.priority === "urgent" 
                      ? "bg-red-100 text-red-800" 
                      : "bg-blue-100 text-blue-800"
                  }`}>
                    {item.daysLeft} day{item.daysLeft !== 1 ? "s" : ""} left
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-500">Due: {item.due} at {tests.find(t => t.title === item.title)?.time}</span>
                  <button className="text-xs text-green-600 hover:text-green-800 flex items-center">
                    Details <FiChevronRight className="ml-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FiClock className="inline-block text-3xl mb-2 text-gray-300" />
            <p className="text-sm">No upcoming tests</p>
          </div>
        )}
      </div>

      {/* Test Achievements */}
      <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
        <h2 className="text-md font-semibold text-gray-800 mb-4">
          <FiAward className="inline mr-2 text-green-600" />
          Test Achievements
        </h2>
        
        {achievements.length > 0 ? (
          <div className="space-y-4">
            {achievements.map((achievement, index) => (
              <div key={index} className="flex items-start p-3 rounded-lg bg-gray-50">
                <div className={`p-2 rounded-full mr-3 ${
                  achievement.badge === "gold" 
                    ? "bg-yellow-100 text-yellow-600" 
                    : "bg-gray-200 text-gray-600"
                }`}>
                  <FiAward className="text-lg" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-800">{achievement.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{achievement.description}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500">{achievement.date}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      achievement.badge === "gold" 
                        ? "bg-yellow-100 text-yellow-800" 
                        : "bg-gray-200 text-gray-800"
                    }`}>
                      {achievement.badge === "gold" ? "Gold Badge" : "Silver Badge"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FiAward className="inline-block text-3xl mb-2 text-gray-300" />
            <p className="text-sm">No achievements yet</p>
            <p className="text-xs mt-1">Complete tests to earn badges</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestMilestones;