// import { useState, useEffect } from 'react';
// import { useParams } from 'react-router-dom';
// import { useDispatch, useSelector } from "react-redux";
// import { useSnackbar } from "notistack";
// import { 
//   FiUsers, 
//   FiAward, 
//   FiTrendingUp, 
//   FiTrendingDown, 
//   FiBarChart2,
//   FiFilter,
//   FiDownload,
//   FiSearch
// } from "react-icons/fi";
// import { 
//   BsTrophyFill, 
//   BsClockHistory, 
//   BsCheckCircleFill, 
//   BsXCircleFill,
//   BsGraphUp
// } from "react-icons/bs";
// import { API, EXAM_ENDPOINTS, getAxiosError } from "../../helpers/constants";
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

// const ExamResultsDashboard = ({ examDetails, questions }) => {

//   const { id } = useParams();
//   const dispatch = useDispatch();
//   const { enqueueSnackbar } = useSnackbar();
//   const [examData, setExamData] = useState(null);
//   const [filteredResults, setFilteredResults] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [sortConfig, setSortConfig] = useState({ key: 'score', direction: 'desc' });
//   const [statusFilter, setStatusFilter] = useState('all');
  
//   // Stats
//   const [stats, setStats] = useState({
//     totalParticipants: 0,
//     averageScore: 0,
//     passRate: 0,
//     topScore: 0
//   });

//   // Fetch exam data with results
//   const fetchExamWithResults = async () => {
//     try {
//       dispatch(showLoading());
//       const response = await API.get(`${EXAM_ENDPOINTS.get}${id}`);
//       setExamData(response);
      
//       // Set the results for filtering
//       setFilteredResults(response.results || []);
      
//       // Calculate stats
//       if (response.results && response.results.length > 0) {
//         const total = response.completed || response.results.length;
//         const totalScore = response.results.reduce((sum, result) => sum + result.score, 0);
//         const passed = response.results.filter(result => result.score >= response.passingScore).length;
//         const highestScore = Math.max(...response.results.map(result => result.score));
        
//         setStats({
//           totalParticipants: total,
//           averageScore: Math.round(totalScore / response.results.length),
//           passRate: Math.round((passed / response.results.length) * 100),
//           topScore: highestScore
//         });
//       }
//     } catch (error) {
//       enqueueSnackbar(getAxiosError(error), { variant: "error" });
//     } finally {
//       dispatch(hideLoading());
//     }
//   };

//   useEffect(() => {
//     fetchExamWithResults();
//   }, [id]);

//   // Filter and sort results
//   useEffect(() => {
//     if (!examData || !examData.results) return;
    
//     let filtered = [...examData.results];
    
//     // Apply search filter
//     if (searchTerm) {
//       filtered = filtered.filter(result => 
//         result.student?.learnerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         result.student?.surname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         result.student?.email?.toLowerCase().includes(searchTerm.toLowerCase())
//       );
//     }
    
//     // Apply status filter
//     if (statusFilter !== 'all') {
//       filtered = filtered.filter(result => {
//         if (statusFilter === 'passed') return result.score >= examData?.passingScore;
//         if (statusFilter === 'failed') return result.score < examData?.passingScore;
//         return true;
//       });
//     }
    
//     // Apply sorting
//     if (sortConfig.key && Array.isArray(filtered)) {
//       filtered.sort((a, b) => {
//         let valueA = a[sortConfig.key];
//         let valueB = b[sortConfig.key];
        
//         // Handle nested properties
//         if (sortConfig.key === 'studentName') {
//           valueA = `${a.student?.learnerName || ''} ${a.student?.surname || ''}`.trim();
//           valueB = `${b.student?.learnerName || ''} ${b.student?.surname || ''}`.trim();
//         }
        
//         if (valueA < valueB) {
//           return sortConfig.direction === 'asc' ? -1 : 1;
//         }
//         if (valueA > valueB) {
//           return sortConfig.direction === 'asc' ? 1 : -1;
//         }
//         return 0;
//       });
//     }
    
//     setFilteredResults(filtered);
//   }, [examData, searchTerm, statusFilter, sortConfig, examData?.passingScore]);

//   const requestSort = (key) => {
//     let direction = 'asc';
//     if (sortConfig.key === key && sortConfig.direction === 'asc') {
//       direction = 'desc';
//     }
//     setSortConfig({ key, direction });
//   };

//   const exportToCSV = () => {
//     const headers = ['Name', 'Email', 'Score', 'Status', 'Date Submitted'];
//     const csvData = filteredResults.map(result => [
//       `${result.student?.learnerName || ''} ${result.student?.surname || ''}`.trim(),
//       result.student?.email || 'N/A',
//       `${result.score}%`,
//       result.score >= examData?.passingScore ? 'Passed' : 'Failed',
//       new Date(result.submittedAt).toLocaleDateString()
//     ]);
    
//     const csvContent = [headers, ...csvData]
//       .map(row => row.map(field => `"${field}"`).join(','))
//       .join('\n');
    
//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//     const link = document.createElement('a');
//     const url = URL.createObjectURL(blob);
    
//     link.setAttribute('href', url);
//     link.setAttribute('download', `exam-results-${examData?.title.replace(/\s+/g, '-').toLowerCase()}.csv`);
//     link.style.visibility = 'hidden';
    
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const getStatusColor = (score) => {
//     if (score >= examData?.passingScore) {
//       return 'bg-green-100 text-green-800';
//     } else if (score >= examData?.passingScore - 10) {
//       return 'bg-yellow-100 text-yellow-800';
//     } else {
//       return 'bg-red-100 text-red-800';
//     }
//   };

//   const getStatusIcon = (score) => {
//     if (score >= examData?.passingScore) {
//       return <BsCheckCircleFill className="text-green-500" />;
//     } else {
//       return <BsXCircleFill className="text-red-500" />;
//     }
//   };

//   if (!examData) {
//     return (
//       <div className="bg-white rounded-xl shadow-md p-6">
//         <div className="flex justify-center items-center h-64">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-xl shadow-md p-6">
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-2xl font-bold text-gray-800">Exam Results Dashboard</h2>
//         <button
//           onClick={exportToCSV}
//           className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//         >
//           <FiDownload size={16} />
//           <span className='text-xs'>Export CSV</span>
//         </button>
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
//         <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
//           <div className="flex items-center">
//             <div className="p-2 bg-blue-100 rounded-lg mr-3">
//               <FiUsers className="text-blue-600" size={20} />
//             </div>
//             <div>
//               <p className="text-sm text-blue-600 font-medium">Total Participants</p>
//               <p className="text-2xl font-bold text-blue-800">{stats.totalParticipants}</p>
//             </div>
//           </div>
//         </div>

//         <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
//           <div className="flex items-center">
//             <div className="p-2 bg-purple-100 rounded-lg mr-3">
//               <FiBarChart2 className="text-purple-600" size={20} />
//             </div>
//             <div>
//               <p className="text-sm text-purple-600 font-medium">Average Score</p>
//               <p className="text-2xl font-bold text-purple-800">{stats.averageScore}%</p>
//             </div>
//           </div>
//         </div>

//         <div className="bg-green-50 p-4 rounded-lg border border-green-100">
//           <div className="flex items-center">
//             <div className="p-2 bg-green-100 rounded-lg mr-3">
//               <FiTrendingUp className="text-green-600" size={20} />
//             </div>
//             <div>
//               <p className="text-sm text-green-600 font-medium">Pass Rate</p>
//               <p className="text-2xl font-bold text-green-800">{stats.passRate}%</p>
//             </div>
//           </div>
//         </div>

//         <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
//           <div className="flex items-center">
//             <div className="p-2 bg-amber-100 rounded-lg mr-3">
//               <BsTrophyFill className="text-amber-600" size={20} />
//             </div>
//             <div>
//               <p className="text-sm text-amber-600 font-medium">Top Score</p>
//               <p className="text-2xl font-bold text-amber-800">{stats.topScore}%</p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Filters and Search */}
//       <div className="flex flex-col md:flex-row gap-4 mb-6">
//         <div className="relative flex-1">
//           <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search by name or email..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="pl-8 pr-3 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
//           />
//         </div>
        
//         <div className="flex gap-2">
//           <select
//             value={statusFilter}
//             onChange={(e) => setStatusFilter(e.target.value)}
//             className="text-gray-700 text-xs px-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
//           >
//             <option value="all">All Results</option>
//             <option value="passed">Passed</option>
//             <option value="failed">Failed</option>
//           </select>
//         </div>
//       </div>

//       {/* Results Table */}
//       <div className="overflow-x-auto rounded-lg border border-gray-200">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th 
//                 scope="col" 
//                 className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
//                 onClick={() => requestSort('studentName')}
//               >
//                 <div className="flex items-center">
//                   Student
//                   {sortConfig.key === 'studentName' && (
//                     <span className="ml-1">
//                       {sortConfig.direction === 'asc' ? '↑' : '↓'}
//                     </span>
//                   )}
//                 </div>
//               </th>
//               <th 
//                 scope="col" 
//                 className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
//                 onClick={() => requestSort('score')}
//               >
//                 <div className="flex items-center">
//                   Score
//                   {sortConfig.key === 'score' && (
//                     <span className="ml-1">
//                       {sortConfig.direction === 'asc' ? '↑' : '↓'}
//                     </span>
//                   )}
//                 </div>
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Status
//               </th>
//               <th 
//                 scope="col" 
//                 className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
//                 onClick={() => requestSort('submittedAt')}
//               >
//                 <div className="flex items-center">
//                   Date Submitted
//                   {sortConfig.key === 'submittedAt' && (
//                     <span className="ml-1">
//                       {sortConfig.direction === 'asc' ? '↑' : '↓'}
//                     </span>
//                   )}
//                 </div>
//               </th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {filteredResults.length > 0 ? (
//               filteredResults.map((result, index) => (
//                 <tr key={result._id} className="hover:bg-gray-50">
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div>
//                       <div className="text-sm font-medium text-gray-900">
//                         {result.student?.learnerName} {result.student?.surname}
//                       </div>
//                       <div className="text-sm text-gray-500">{result.student?.email}</div>
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="flex items-center">
//                       <div className="text-sm font-medium text-gray-900">{result.score}%</div>
//                       {index === 0 && filteredResults[0].score === result.score && (
//                         <BsTrophyFill className="ml-2 text-amber-500" />
//                       )}
//                     </div>
//                     <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
//                       <div 
//                         className={`h-2 rounded-full ${
//                           result.score >= examData?.passingScore ? 'bg-green-600' : 'bg-red-600'
//                         }`}
//                         style={{ width: `${result.score}%` }}
//                       ></div>
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(result.score)}`}>
//                       {getStatusIcon(result.score)}
//                       <span className="ml-1">
//                         {result.score >= examData?.passingScore ? 'Passed' : 'Failed'}
//                       </span>
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {new Date(result.submittedAt).toLocaleDateString()}
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="4" className="px-6 py-8 text-center">
//                   <div className="flex flex-col items-center justify-center text-gray-500">
//                     <FiUsers size={48} className="mb-4 opacity-50" />
//                     <p className="text-lg font-medium">No results found</p>
//                     <p className="text-sm">Try adjusting your search or filters</p>
//                   </div>
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Summary */}
//       {filteredResults.length > 0 && (
//         <div className="mt-6 p-4 bg-gray-50 rounded-lg">
//           <h3 className="text-lg font-medium text-gray-800 mb-2">Performance Summary</h3>
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//             <div>
//               <p className="text-sm text-gray-600">Passing Score: <span className="font-medium">{examData?.passingScore}%</span></p>
//             </div>
//             <div>
//               <p className="text-sm text-gray-600">Class Average: <span className="font-medium">{stats.averageScore}%</span></p>
//             </div>
//             <div>
//               <p className="text-sm text-gray-600">
//                 {filteredResults.filter(r => r.score >= examData?.passingScore).length} of {filteredResults.length} passed
//                 ({Math.round((filteredResults.filter(r => r.score >= examData?.passingScore).length / filteredResults.length) * 100)}%)
//               </p>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ExamResultsDashboard;









import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiUsers, FiAward, FiTrendingUp, FiTrendingDown, FiBarChart2,
  FiFilter, FiDownload, FiSearch, FiChevronDown, FiChevronUp,
  FiUser, FiMail, FiCalendar, FiClock, FiCheckCircle, FiXCircle,
  FiHelpCircle, FiInfo, FiStar, FiDownloadCloud, FiRefreshCw
} from "react-icons/fi";
import { 
  BsTrophyFill, BsClockHistory, BsCheckCircleFill, BsXCircleFill,
  BsGraphUp, BsPeopleFill, BsPercent, BsAward, BsBarChartFill
} from "react-icons/bs";
import { 
  HiOutlinePresentationChartBar, HiOutlineAcademicCap 
} from "react-icons/hi2";
import { API, EXAM_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, scale: 1,
    transition: { duration: 0.2 }
  },
  hover: { 
    y: -2,
    transition: { duration: 0.2 }
  }
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color = "teal", subtitle, trend }) => {
  const colors = {
    teal: {
      bg: 'bg-teal-50',
      text: 'text-teal-700',
      iconBg: 'bg-teal-100',
      iconColor: 'text-teal-600',
      border: 'border-teal-200'
    },
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      border: 'border-blue-200'
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      border: 'border-purple-200'
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      border: 'border-amber-200'
    },
    emerald: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      border: 'border-emerald-200'
    },
    red: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      border: 'border-red-200'
    }
  };

  const theme = colors[color] || colors.teal;

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      className={`${theme.bg} rounded-xl p-5 border ${theme.border} shadow-sm`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xxs font-medium text-slate-500 uppercase tracking-wider mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <p className={`text-2xl font-bold ${theme.text}`}>{value}</p>
            {subtitle && <span className="text-xxs text-slate-400">{subtitle}</span>}
          </div>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trend.value > 0 ? (
                <FiTrendingUp className="w-3 h-3 text-emerald-600" />
              ) : (
                <FiTrendingDown className="w-3 h-3 text-red-600" />
              )}
              <span className={`text-xxs font-medium ${trend.value > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {Math.abs(trend.value)}% from average
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${theme.iconBg} ${theme.iconColor}`}>
          <Icon size={20} />
        </div>
      </div>
    </motion.div>
  );
};

// Filter Chip Component
const FilterChip = ({ label, icon: Icon, active, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${
      active 
        ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md shadow-teal-600/20' 
        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-teal-300'
    }`}
  >
    {Icon && <Icon size={12} />}
    {label}
  </motion.button>
);

// Result Row Component
const ResultRow = ({ result, examData, index, isTopScore }) => {
  const passed = result.score >= examData?.passingScore;
  const scorePercentage = (result.score / 100) * 100;

  return (
    <motion.tr
      variants={itemVariants}
      className="hover:bg-slate-50 transition-colors group"
    >
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white text-xs font-medium shadow-sm">
              {result.student?.learnerName?.charAt(0)}{result.student?.surname?.charAt(0)}
            </div>
            {isTopScore && (
              <div className="absolute -top-1 -right-1">
                <BsTrophyFill className="w-3 h-3 text-amber-500" />
              </div>
            )}
          </div>
          <div className="ml-3">
            <div className="text-xs font-medium text-slate-800">
              {result.student?.learnerName} {result.student?.surname}
            </div>
            <div className="text-xxs text-slate-500 flex items-center gap-1">
              <FiMail className="text-teal-500" size={10} />
              {result.student?.email || 'No email'}
            </div>
          </div>
        </div>
      </td>
      
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800">{result.score}%</span>
            {isTopScore && (
              <span className="text-xxs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                Top Score
              </span>
            )}
          </div>
          <div className="w-24 bg-slate-100 rounded-full h-1.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${scorePercentage}%` }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className={`h-1.5 rounded-full ${passed ? 'bg-emerald-500' : 'bg-red-500'}`}
            />
          </div>
        </div>
      </td>
      
      <td className="px-4 py-3 whitespace-nowrap">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xxs font-medium ${
          passed
            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
            : 'bg-red-100 text-red-700 border border-red-200'
        }`}>
          {passed ? (
            <BsCheckCircleFill className="w-3 h-3" />
          ) : (
            <BsXCircleFill className="w-3 h-3" />
          )}
          {passed ? 'Passed' : 'Failed'}
        </span>
      </td>
      
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          <FiCalendar className="text-slate-400" size={12} />
          {new Date(result.submittedAt).toLocaleDateString()}
        </div>
      </td>
    </motion.tr>
  );
};

const ExamResultsDashboard = ({ examDetails, questions }) => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  
  const [examData, setExamData] = useState(null);
  const [filteredResults, setFilteredResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'score', direction: 'desc' });
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  
  // Stats
  const [stats, setStats] = useState({
    totalParticipants: 0,
    averageScore: 0,
    passRate: 0,
    topScore: 0,
    totalPassed: 0,
    totalFailed: 0,
    completionRate: 0
  });

  // Fetch exam data with results
  const fetchExamWithResults = async () => {
    try {
      setIsLoading(true);
      dispatch(showLoading());
      const response = await API.get(`${EXAM_ENDPOINTS.get}${id}`);
      setExamData(response);
      
      // Set the results for filtering
      setFilteredResults(response.results || []);
      
      // Calculate stats
      if (response.results && response.results.length > 0) {
        const total = response.completed || response.results.length;
        const totalScore = response.results.reduce((sum, result) => sum + result.score, 0);
        const passed = response.results.filter(result => result.score >= response.passingScore).length;
        const failed = response.results.length - passed;
        const highestScore = Math.max(...response.results.map(result => result.score));
        
        setStats({
          totalParticipants: total,
          averageScore: Math.round(totalScore / response.results.length),
          passRate: Math.round((passed / response.results.length) * 100),
          topScore: highestScore,
          totalPassed: passed,
          totalFailed: failed,
          completionRate: Math.round((response.results.length / total) * 100) || 0
        });
      }
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsLoading(false);
      dispatch(hideLoading());
    }
  };

  useEffect(() => {
    fetchExamWithResults();
  }, [id]);

  // Filter and sort results
  useEffect(() => {
    if (!examData || !examData.results) return;
    
    let filtered = [...examData.results];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(result => 
        result.student?.learnerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.student?.surname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.student?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(result => {
        if (statusFilter === 'passed') return result.score >= examData?.passingScore;
        if (statusFilter === 'failed') return result.score < examData?.passingScore;
        return true;
      });
    }
    
    // Apply sorting
    if (sortConfig.key && Array.isArray(filtered)) {
      filtered.sort((a, b) => {
        let valueA = a[sortConfig.key];
        let valueB = b[sortConfig.key];
        
        // Handle nested properties
        if (sortConfig.key === 'studentName') {
          valueA = `${a.student?.learnerName || ''} ${a.student?.surname || ''}`.trim();
          valueB = `${b.student?.learnerName || ''} ${b.student?.surname || ''}`.trim();
        }
        
        if (sortConfig.key === 'submittedAt') {
          valueA = new Date(a.submittedAt).getTime();
          valueB = new Date(b.submittedAt).getTime();
        }
        
        if (valueA < valueB) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (valueA > valueB) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    
    setFilteredResults(filtered);
  }, [examData, searchTerm, statusFilter, sortConfig, examData?.passingScore]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Score', 'Status', 'Date Submitted'];
    const csvData = filteredResults.map(result => [
      `${result.student?.learnerName || ''} ${result.student?.surname || ''}`.trim(),
      result.student?.email || 'N/A',
      `${result.score}%`,
      result.score >= examData?.passingScore ? 'Passed' : 'Failed',
      new Date(result.submittedAt).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `exam-results-${examData?.title?.replace(/\s+/g, '-').toLowerCase() || 'results'}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    enqueueSnackbar('Results exported successfully!', { variant: 'success' });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === 'asc' ? '↑' : '↓';
    }
    return '↕';
  };

  if (!examData) {
    return (
      <motion.div 
        variants={itemVariants}
        className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 shadow-sm p-12"
      >
        <div className="flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-sm text-slate-500">Loading exam results...</p>
        </div>
      </motion.div>
    );
  }

  const topScore = Math.max(...filteredResults.map(r => r.score), 0);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 shadow-sm p-6 font-sans"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Exam Results Dashboard</h2>
            <p className="text-xs text-slate-500 mt-1">{examData?.title || 'Untitled Exam'}</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* View Toggle */}
            <div className="bg-white rounded-lg border border-slate-200 p-1 flex gap-1 mr-2">
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'table' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <FiBarChart2 size={14} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <BsPeopleFill size={14} />
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20"
            >
              <FiDownloadCloud size={14} />
              Export CSV
            </motion.button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total Participants"
            value={stats.totalParticipants}
            icon={FiUsers}
            color="teal"
            subtitle="enrolled"
          />
          <StatCard
            title="Average Score"
            value={`${stats.averageScore}%`}
            icon={BsGraphUp}
            color="blue"
            trend={{ value: stats.averageScore > 70 ? 5 : -3 }}
          />
          <StatCard
            title="Pass Rate"
            value={`${stats.passRate}%`}
            icon={HiOutlineAcademicCap}
            color="emerald"
            subtitle={`${stats.totalPassed} passed`}
          />
          <StatCard
            title="Top Score"
            value={`${stats.topScore}%`}
            icon={BsTrophyFill}
            color="amber"
          />
        </motion.div>

        {/* Filters and Search */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
            />
          </div>
          
          <div className="flex gap-2">
            <FilterChip
              label="All"
              icon={FiUsers}
              active={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            />
            <FilterChip
              label="Passed"
              icon={BsCheckCircleFill}
              active={statusFilter === 'passed'}
              onClick={() => setStatusFilter('passed')}
            />
            <FilterChip
              label="Failed"
              icon={BsXCircleFill}
              active={statusFilter === 'failed'}
              onClick={() => setStatusFilter('failed')}
            />
          </div>
        </motion.div>

        {/* Results Table/Grid */}
        {viewMode === 'table' ? (
          <motion.div variants={itemVariants} className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-gradient-to-r from-slate-50 to-white">
                <tr>
                  <th 
                    scope="col" 
                    className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                    onClick={() => requestSort('studentName')}
                  >
                    <div className="flex items-center gap-1">
                      Student
                      <span className="text-slate-400 text-[10px]">{getSortIcon('studentName')}</span>
                    </div>
                  </th>
                  <th 
                    scope="col" 
                    className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                    onClick={() => requestSort('score')}
                  >
                    <div className="flex items-center gap-1">
                      Score
                      <span className="text-slate-400 text-[10px]">{getSortIcon('score')}</span>
                    </div>
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th 
                    scope="col" 
                    className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                    onClick={() => requestSort('submittedAt')}
                  >
                    <div className="flex items-center gap-1">
                      Date Submitted
                      <span className="text-slate-400 text-[10px]">{getSortIcon('submittedAt')}</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                <AnimatePresence>
                  {filteredResults.length > 0 ? (
                    filteredResults.map((result, index) => (
                      <ResultRow
                        key={result._id}
                        result={result}
                        examData={examData}
                        index={index}
                        isTopScore={result.score === topScore}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
                            <FiUsers className="w-6 h-6 text-slate-400" />
                          </div>
                          <p className="text-sm font-medium text-slate-800 mb-1">No results found</p>
                          <p className="text-xs text-slate-500">Try adjusting your search or filters</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </motion.div>
        ) : (
          /* Grid View */
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredResults.length > 0 ? (
                filteredResults.map((result, index) => {
                  const passed = result.score >= examData?.passingScore;
                  const isTopScore = result.score === topScore;
                  
                  return (
                    <motion.div
                      key={result._id}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all group"
                    >
                      {/* Header with Avatar */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-semibold text-base shadow-md">
                              {result.student?.learnerName?.charAt(0)}{result.student?.surname?.charAt(0)}
                            </div>
                            {isTopScore && (
                              <div className="absolute -top-1 -right-1">
                                <BsTrophyFill className="w-4 h-4 text-amber-500" />
                              </div>
                            )}
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-slate-800">
                              {result.student?.learnerName} {result.student?.surname}
                            </h4>
                            <p className="text-xxs text-slate-400 mt-0.5">{result.student?.email}</p>
                          </div>
                        </div>
                      </div>

                      {/* Score and Status */}
                      <div className="space-y-3 mb-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-600">Score</span>
                          <span className={`text-sm font-bold ${passed ? 'text-emerald-600' : 'text-red-600'}`}>
                            {result.score}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(result.score / 100) * 100}%` }}
                            transition={{ duration: 0.5 }}
                            className={`h-2 rounded-full ${passed ? 'bg-emerald-500' : 'bg-red-500'}`}
                          />
                        </div>
                        
                        <div className="flex items-center justify-between pt-2">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xxs font-medium ${
                            passed
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {passed ? (
                              <BsCheckCircleFill className="w-3 h-3" />
                            ) : (
                              <BsXCircleFill className="w-3 h-3" />
                            )}
                            {passed ? 'Passed' : 'Failed'}
                          </span>
                          
                          <span className="flex items-center gap-1 text-xxs text-slate-400">
                            <FiCalendar size={10} />
                            {new Date(result.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="col-span-full py-8 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
                      <FiUsers className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-sm font-medium text-slate-800 mb-1">No results found</p>
                    <p className="text-xs text-slate-500">Try adjusting your search or filters</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Summary Footer */}
        {filteredResults.length > 0 && (
          <motion.div variants={itemVariants} className="mt-6 p-4 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                <FiInfo className="text-teal-600" size={14} />
                Performance Summary
              </h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xxs text-slate-500">Passing Score:</span>
                  <span className="text-xs font-bold text-teal-600">{examData?.passingScore}%</span>
                </div>
                <div className="w-px h-4 bg-slate-200"></div>
                <div className="flex items-center gap-2">
                  <span className="text-xxs text-slate-500">Class Average:</span>
                  <span className="text-xs font-bold text-blue-600">{stats.averageScore}%</span>
                </div>
                <div className="w-px h-4 bg-slate-200"></div>
                <div className="flex items-center gap-2">
                  <span className="text-xxs text-slate-500">Passed:</span>
                  <span className="text-xs font-bold text-emerald-600">{stats.totalPassed}/{filteredResults.length}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </>
  );
};

export default ExamResultsDashboard;