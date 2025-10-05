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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px]">
      {/* ✅ Upcoming Test Milestones */}
      <div className="bg-white border border-green-100 rounded-xl shadow-sm p-4">
        <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
          <FiClock className="mr-2 text-green-600" />
          Upcoming Tests
        </h2>
  
        {upcomingMilestones.length > 0 ? (
          <div className="space-y-3">
            {upcomingMilestones.map((item, index) => {
              const isMissed = item.daysLeft < 0;
              const badgeColor = isMissed
                ? "bg-gray-200 text-gray-600"
                : item.priority === "urgent"
                ? "bg-red-100 text-red-800"
                : "bg-blue-100 text-blue-800";
  
              return (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-l-4 transition-colors ${
                    isMissed
                      ? "border-gray-300 bg-gray-50"
                      : item.priority === "urgent"
                      ? "border-red-500 bg-red-50"
                      : "border-blue-500 bg-blue-50"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-medium text-gray-800">{item.title}</h3>
                      <p className="text-[10px] text-gray-500 mt-0.5">{item.course}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${badgeColor}`}>
                      {isMissed
                        ? <span className='text-red-800'> Missed </span>
                        : `${item.daysLeft} day${item.daysLeft !== 1 ? "s" : ""} left`}
                    </span>
                  </div>
  
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-[10px] text-gray-500">
                      Due: {item.due} at {tests.find(t => t.title === item.title)?.time}
                    </span>
                    <button className="text-[10px] text-green-600 hover:text-green-800 font-medium flex items-center">
                      Details <FiChevronRight className="ml-1" size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-400">
            <FiClock className="inline-block text-2xl mb-1" />
            <p className="text-xs">No upcoming tests</p>
          </div>
        )}
      </div>
  
      {/* 🏆 Test Achievements */}
      <div className="bg-white border border-green-100 rounded-xl shadow-sm p-4">
        <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
          <FiAward className="mr-2 text-green-600" />
          Test Achievements
        </h2>
  
        {achievements.length > 0 ? (
          <div className="space-y-3">
            {achievements.map((achievement, index) => {
              const badgeClass =
                achievement.badge === "gold"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-gray-100 text-gray-700";
  
              return (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100"
                >
                  <div
                    className={`p-1.5 rounded-full ${badgeClass} flex items-center justify-center`}
                  >
                    <FiAward className="text-base" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-800">{achievement.title}</h3>
                    <p className="text-[10px] text-gray-500 mt-0.5">{achievement.description}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[10px] text-gray-400">{achievement.date}</span>
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${badgeClass}`}
                      >
                        {achievement.badge === "gold" ? "Gold Badge" : "Silver Badge"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-400">
            <FiAward className="inline-block text-2xl mb-1" />
            <p className="text-xs">No achievements yet</p>
            <p className="text-[10px] mt-1">Complete tests to earn badges</p>
          </div>
        )}
      </div>
    </div>
  );
  
};

export default TestMilestones;