import React from 'react';
import { motion } from 'framer-motion';
import { 
  LightBulbIcon,
  CalendarIcon,
  DocumentTextIcon,
  ClockIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Tip Card Component
const TipCard = ({ icon: Icon, text, color = 'green' }) => {
  const colors = {
    green: 'from-green-50 to-emerald-50 border-green-200 text-green-700',
    blue: 'from-blue-50 to-indigo-50 border-blue-200 text-blue-700',
    amber: 'from-amber-50 to-orange-50 border-amber-200 text-amber-700',
    purple: 'from-purple-50 to-pink-50 border-purple-200 text-purple-700'
  };

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -2, x: 2 }}
      className={`flex items-start gap-2 p-2 rounded-lg bg-gradient-to-r ${colors[color]} border bg-white/50 backdrop-blur-sm`}
    >
      <div className={`shrink-0 p-1.5 rounded-lg bg-white/60`}>
        <Icon className={`w-3.5 h-3.5 ${colors[color].split(' ')[2]}`} />
      </div>
      <p className="text-xxs leading-relaxed flex-1">
        {text}
      </p>
    </motion.div>
  );
};

// Quick Link Component
const QuickLink = ({ icon: Icon, label, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="flex items-center gap-1.5 px-2 py-1 bg-white rounded-lg border border-gray-200 text-xxs font-medium text-gray-600 hover:text-green-600 hover:border-green-200 hover:bg-green-50 transition-all"
  >
    <Icon className="w-3.5 h-3.5" />
    {label}
  </motion.button>
);

// Tip of the Day Component
const TipOfTheDay = () => {
  const tips = [
    {
      text: "EMP201 due by 7th of each month",
      icon: CalendarIcon,
      color: "blue",
      link: "/calendar"
    },
    {
      text: "IRP5s must be submitted by end of March",
      icon: DocumentTextIcon,
      color: "purple",
      link: "/irp5"
    },
    {
      text: "Keep tax records for minimum 5 years",
      icon: ClockIcon,
      color: "amber",
      link: "/records"
    },
    {
      text: "View filing history for complete audit trails",
      icon: ShieldCheckIcon,
      color: "green",
      link: "/history"
    }
  ];

  // Random tip of the day
  const [tipOfTheDay] = React.useState(() => {
    const today = new Date().getDate();
    return tips[today % tips.length];
  });

  return (
    <motion.div 
      variants={itemVariants}
      className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200 p-3"
    >
      <div className="flex items-start gap-2">
        <div className="shrink-0 p-1.5 bg-amber-100 rounded-lg">
          <LightBulbIcon className="w-4 h-4 text-amber-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xxs font-semibold text-amber-800 uppercase tracking-wider">
              Tip of the Day
            </h4>
            <span className="text-xxs text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded-full">
              #{new Date().toLocaleDateString()}
            </span>
          </div>
          <p className="text-xs font-medium text-amber-900 mt-1">
            {tipOfTheDay.text}
          </p>
          <button className="mt-2 text-xxs text-amber-700 hover:text-amber-800 flex items-center gap-1">
            Learn more
            <ArrowTrendingUpIcon className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Resources Section
const ResourcesSection = () => (
  <motion.div variants={itemVariants} className="mt-3">
    <h4 className="text-xxs font-semibold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1">
      <InformationCircleIcon className="w-3.5 h-3.5 text-gray-400" />
      Quick Resources
    </h4>
    <div className="flex flex-wrap gap-2">
      <QuickLink icon={DocumentTextIcon} label="SARS Portal" onClick={() => window.open('https://www.sars.gov.za', '_blank')} />
      <QuickLink icon={CalendarIcon} label="Tax Calendar" onClick={() => {/* Navigate to calendar */}} />
      <QuickLink icon={ShieldCheckIcon} label="Compliance Guide" onClick={() => {/* Navigate to guide */}} />
      <QuickLink icon={ClockIcon} label="Deadlines" onClick={() => {/* Navigate to deadlines */}} />
    </div>
  </motion.div>
);

// Stats Summary
const StatsSummary = () => (
  <motion.div variants={itemVariants} className="mt-3 grid grid-cols-3 gap-2">
    <div className="bg-white rounded-lg border border-gray-200 p-2 text-center">
      <p className="text-xxs font-bold text-green-600">12</p>
      <p className="text-xxs text-gray-500">Filings</p>
    </div>
    <div className="bg-white rounded-lg border border-gray-200 p-2 text-center">
      <p className="text-xxs font-bold text-amber-600">3</p>
      <p className="text-xxs text-gray-500">Pending</p>
    </div>
    <div className="bg-white rounded-lg border border-gray-200 p-2 text-center">
      <p className="text-xxs font-bold text-purple-600">5</p>
      <p className="text-xxs text-gray-500">IRP5s</p>
    </div>
  </motion.div>
);

const HelpSection = () => {
  const tips = [
    {
      text: "EMP301 - Due by 7th of each month",
      icon: CalendarIcon,
      color: "blue"
    },
    {
      text: "IRP5/IT3(a) certificates - Due 31 May",
      icon: DocumentTextIcon,
      color: "purple"
    },
    {
      text: "EMP501 reconciliations - Due 31 July & 31 Jan",
      icon: ClockIcon,
      color: "amber"
    },
    {
      text: "Keep all tax records for 5 years",
      icon: ShieldCheckIcon,
      color: "green"
    },
    {
      text: "Annual reconciliation - COIDA/WCA by 31 March",
      icon: DocumentTextIcon,
      color: "blue"
    },
    {
      text: "VAT201 returns - Due 25th of each month",
      icon: CalendarIcon,
      color: "purple"
    }
  ];

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-4 shadow-sm"
    >
      {/* Custom font sizes */}
      <style>{`
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center gap-2 mb-3">
        <div className="p-1.5 bg-green-100 rounded-lg">
          <LightBulbIcon className="w-4 h-4 text-green-600" />
        </div>
        <div>
          <h3 className="text-xs font-semibold text-gray-800">Filing Tips & Resources</h3>
          <p className="text-xxs text-gray-500">Important dates and guidelines</p>
        </div>
      </motion.div>

      {/* Tip of the Day */}
      <TipOfTheDay />

      {/* All Tips Grid */}
      <motion.div variants={itemVariants} className="mt-3">
        <h4 className="text-xxs font-semibold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1">
          <InformationCircleIcon className="w-3.5 h-3.5 text-gray-400" />
          Important Deadlines
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {tips.map((tip, index) => (
            <TipCard
              key={index}
              icon={tip.icon}
              text={tip.text}
              color={tip.color}
            />
          ))}
        </div>
      </motion.div>

      {/* Stats Summary */}
      <StatsSummary />

      {/* Quick Resources */}
      <ResourcesSection />

      {/* Footer Note */}
      <motion.div 
        variants={itemVariants}
        className="mt-3 text-xxs text-gray-400 border-t border-gray-100 pt-2 flex items-center justify-between"
      >
        <span>Last updated: March 2024</span>
        <button className="text-green-600 hover:text-green-700 flex items-center gap-1">
          <InformationCircleIcon className="w-3 h-3" />
          View all deadlines
        </button>
      </motion.div>
    </motion.div>
  );
};

export default HelpSection;