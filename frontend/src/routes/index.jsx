// import { FiFolder, FiUsers, FiLogOut } from "react-icons/fi";
import { CgProfile } from "react-icons/cg";
import { PiGraduationCapLight } from "react-icons/pi";
import { 
  FiLogOut, 
  FiHome, 
  FiUsers, 
  FiFileText, 
  FiSettings,
  FiChevronRight,
  FiFolder,
  FiDollarSign,
  FiClock
} from "react-icons/fi";
import { MdApproval } from "react-icons/md";
import { RiDashboardLine } from "react-icons/ri";


const menuItems = [
  { path: "/dashboard", label: "Dashboard", icon: <RiDashboardLine className="w-5 h-5" /> },
  { path: "/management", label: "File Management", icon: <FiFileText className="w-5 h-5" /> },
  { path: "/learners", label: "Learners Management", icon: <PiGraduationCapLight className="w-5 h-5" />, },
  { 
    path: "/employees", 
    label: "Employees Management", 
    icon: <FiUsers className="w-5 h-5" />,
    children: [
      { path: "/employees/payroll", label: "Payroll", icon: <FiDollarSign className="w-4 h-4" /> },
      { path: "/employees/check-in", label: "Check In", icon: <FiClock className="w-4 h-4" /> },
      { path: "/employees/check-in-approval", label: "Check In", icon: <MdApproval className="w-4 h-4" /> },

      
    ]
  },
  { path: "/settings", label: "Settings", icon: <FiSettings className="w-5 h-5" /> }
];


export default menuItems;
