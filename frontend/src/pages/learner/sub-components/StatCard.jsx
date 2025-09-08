import React from 'react';
import { FiUsers, FiUserCheck, FiAward, FiUserMinus, FiChevronRight } from 'react-icons/fi';

const iconMap = {
  'users': FiUsers,
  'user-check': FiUserCheck,
  'award': FiAward,
  'user-minus': FiUserMinus,
};

const colorSchemes = {
  green: { bg: "bg-green-50", text: "text-green-600", iconBg: "bg-green-100", border: "border-green-200" },
  blue: { bg: "bg-blue-50", text: "text-blue-600", iconBg: "bg-blue-100", border: "border-blue-200" },
  purple: { bg: "bg-purple-50", text: "text-purple-600", iconBg: "bg-purple-100", border: "border-purple-200" },
  red: { bg: "bg-red-50", text: "text-red-600", iconBg: "bg-red-100", border: "border-red-200" },
};

const StatCard = ({ description, total, icon, color = "green", onClick }) => {
  const Icon = iconMap[icon];
  const colors = colorSchemes[color] || colorSchemes.green;

  return (
    <div 
      onClick={onClick}
      className={`p-5 rounded-xl border ${colors.border} ${colors.bg} transition-all duration-300 cursor-pointer hover:shadow-md hover:-translate-y-1 flex flex-col justify-between h-full`}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className={`text-3xl font-bold ${colors.text}`}>{total}</p>
          <p className="text-xs font-medium mt-2 text-gray-600">{description}</p>
        </div>
        <div className={`p-3 rounded-lg ${colors.iconBg} ${colors.text}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-gray-100">
        <div className="text-xs text-gray-500 font-medium flex items-center">
          <span>View details</span>
          <FiChevronRight className="ml-1" size={12} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;