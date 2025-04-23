import { 
FiLogOut, 
FiHome, 
FiUsers, 
FiFileText, 
FiActivity,
FiMoreHorizontal,
FiSettings,
FiChevronRight,
FiFolder,
FiUser, FiLock, FiBell, FiDatabase, FiHelpCircle
} from "react-icons/fi";
import { motion, AnimatePresence } from 'framer-motion';


// Dashboard Page
export const DashboardPage = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stats Cards */}
        {[
          { title: 'Total Files', value: '1,248', change: '+12%', icon: <FiFileText className="w-6 h-6" /> },
          { title: 'Active Users', value: '56', change: '+5%', icon: <FiUsers className="w-6 h-6" /> },
          { title: 'Storage Used', value: '78%', change: '-2%', icon: <FiDatabase className="w-6 h-6" /> },
          { title: 'Recent Activity', value: '24', change: '+8%', icon: <FiActivity className="w-6 h-6" /> },
        ].map((stat, index) => (
          <motion.div 
            key={index}
            whileHover={{ y: -5 }}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
          >
            <div className="flex justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                <p className={`text-xs mt-1 ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                  {stat.change} from last week
                </p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                {stat.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Files Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 border">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Recent Files</h2>
        </div>
        <div className="flex items-center justify-center h-96 rounded-md shadow-inner">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">🚧 Coming Soon</h1>
          <p className="text-lg text-gray-600 mb-6">We’re working hard to bring you this feature. Stay tuned!</p>
          <button className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-blue-700 transition">
            Notify Me
          </button>
        </div>
      </div>

      </div>
    </div>
  );
};

export default DashboardPage