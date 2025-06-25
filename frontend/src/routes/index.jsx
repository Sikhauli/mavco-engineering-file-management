import { PiGraduationCapLight } from "react-icons/pi";
import { 
  FiUsers, 
  FiFileText, 
  FiSettings,
} from "react-icons/fi";
import { RiDashboardLine } from "react-icons/ri";

const menuItems = [
  { path: "/dashboard", label: "Dashboard", icon: <RiDashboardLine className="w-5 h-5" /> },
  { path: "/management", label: "File Management", icon: <FiFileText className="w-5 h-5" /> },
  { path: "/learners", label: "Learners Management", icon: <PiGraduationCapLight className="w-5 h-5" />, },
  { path: "/employees", label: "Employees Management", icon: <FiUsers className="w-5 h-5" />, },
  { path: "/settings", label: "Settings", icon: <FiSettings className="w-5 h-5" /> }
];

export default menuItems;
