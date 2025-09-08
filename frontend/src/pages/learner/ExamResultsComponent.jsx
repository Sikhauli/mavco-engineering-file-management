import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { 
  FiUsers, 
  FiAward, 
  FiTrendingUp, 
  FiTrendingDown, 
  FiBarChart2,
  FiFilter,
  FiDownload,
  FiSearch
} from "react-icons/fi";
import { 
  BsTrophyFill, 
  BsClockHistory, 
  BsCheckCircleFill, 
  BsXCircleFill,
  BsGraphUp
} from "react-icons/bs";
import { API, EXAM_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

const ExamResultsDashboard = ({ examDetails, questions }) => {

  const { id } = useParams();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const [examData, setExamData] = useState(null);
  const [filteredResults, setFilteredResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'score', direction: 'desc' });
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Stats
  const [stats, setStats] = useState({
    totalParticipants: 0,
    averageScore: 0,
    passRate: 0,
    topScore: 0
  });

  // Fetch exam data with results
  const fetchExamWithResults = async () => {
    try {
      dispatch(showLoading());
      const response = await API.get(`${EXAM_ENDPOINTS.get}${id}`);
      setExamData(response.data);
      
      // Set the results for filtering
      setFilteredResults(response.data.results || []);
      
      // Calculate stats
      if (response.data.results && response.data.results.length > 0) {
        const total = response.data.completed || response.data.results.length;
        const totalScore = response.data.results.reduce((sum, result) => sum + result.score, 0);
        const passed = response.data.results.filter(result => result.score >= response.data.passingScore).length;
        const highestScore = Math.max(...response.data.results.map(result => result.score));
        
        setStats({
          totalParticipants: total,
          averageScore: Math.round(totalScore / response.data.results.length),
          passRate: Math.round((passed / response.data.results.length) * 100),
          topScore: highestScore
        });
      }
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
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
    link.setAttribute('download', `exam-results-${examData?.title.replace(/\s+/g, '-').toLowerCase()}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (score) => {
    if (score >= examData?.passingScore) {
      return 'bg-green-100 text-green-800';
    } else if (score >= examData?.passingScore - 10) {
      return 'bg-yellow-100 text-yellow-800';
    } else {
      return 'bg-red-100 text-red-800';
    }
  };

  const getStatusIcon = (score) => {
    if (score >= examData?.passingScore) {
      return <BsCheckCircleFill className="text-green-500" />;
    } else {
      return <BsXCircleFill className="text-red-500" />;
    }
  };

  if (!examData) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Exam Results Dashboard</h2>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <FiDownload size={16} />
          <span className='text-xs'>Export CSV</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <FiUsers className="text-blue-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-blue-600 font-medium">Total Participants</p>
              <p className="text-2xl font-bold text-blue-800">{stats.totalParticipants}</p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <FiBarChart2 className="text-purple-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-purple-600 font-medium">Average Score</p>
              <p className="text-2xl font-bold text-purple-800">{stats.averageScore}%</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <FiTrendingUp className="text-green-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-green-600 font-medium">Pass Rate</p>
              <p className="text-2xl font-bold text-green-800">{stats.passRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
          <div className="flex items-center">
            <div className="p-2 bg-amber-100 rounded-lg mr-3">
              <BsTrophyFill className="text-amber-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-amber-600 font-medium">Top Score</p>
              <p className="text-2xl font-bold text-amber-800">{stats.topScore}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-3 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-gray-700 text-xs px-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Results</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Results Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th 
                scope="col" 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('studentName')}
              >
                <div className="flex items-center">
                  Student
                  {sortConfig.key === 'studentName' && (
                    <span className="ml-1">
                      {sortConfig.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('score')}
              >
                <div className="flex items-center">
                  Score
                  {sortConfig.key === 'score' && (
                    <span className="ml-1">
                      {sortConfig.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th 
                scope="col" 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('submittedAt')}
              >
                <div className="flex items-center">
                  Date Submitted
                  {sortConfig.key === 'submittedAt' && (
                    <span className="ml-1">
                      {sortConfig.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredResults.length > 0 ? (
              filteredResults.map((result, index) => (
                <tr key={result._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {result.student?.learnerName} {result.student?.surname}
                      </div>
                      <div className="text-sm text-gray-500">{result.student?.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-gray-900">{result.score}%</div>
                      {index === 0 && filteredResults[0].score === result.score && (
                        <BsTrophyFill className="ml-2 text-amber-500" />
                      )}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className={`h-2 rounded-full ${
                          result.score >= examData?.passingScore ? 'bg-green-600' : 'bg-red-600'
                        }`}
                        style={{ width: `${result.score}%` }}
                      ></div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(result.score)}`}>
                      {getStatusIcon(result.score)}
                      <span className="ml-1">
                        {result.score >= examData?.passingScore ? 'Passed' : 'Failed'}
                      </span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(result.submittedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center">
                  <div className="flex flex-col items-center justify-center text-gray-500">
                    <FiUsers size={48} className="mb-4 opacity-50" />
                    <p className="text-lg font-medium">No results found</p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      {filteredResults.length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-medium text-gray-800 mb-2">Performance Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Passing Score: <span className="font-medium">{examData?.passingScore}%</span></p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Class Average: <span className="font-medium">{stats.averageScore}%</span></p>
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {filteredResults.filter(r => r.score >= examData?.passingScore).length} of {filteredResults.length} passed
                ({Math.round((filteredResults.filter(r => r.score >= examData?.passingScore).length / filteredResults.length) * 100)}%)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamResultsDashboard;