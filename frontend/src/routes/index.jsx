import { 
  PiGraduationCapLight,
  PiBuildingOffice,
  PiChalkboardTeacherLight
} from "react-icons/pi";
import { 
  FiUsers, 
  FiFileText, 
  FiSettings,
  FiHome,
  FiBook,
  FiBarChart2,
  FiDollarSign,
  FiBriefcase,
  FiUser,
  FiCalendar,
  FiMessageSquare,
  FiAward
} from "react-icons/fi";
import { 
  RiDashboardLine,
  RiTeamLine,
  RiBankLine
} from "react-icons/ri";
import { 
  MdOutlinePayments,
  MdOutlineWorkOutline,
  MdOutlineAssessment,
  MdDocumentScanner,
  MdAccountCircle,
} from "react-icons/md";
import { 
  LuShrink,
  LuBadgePercent,
  LuTicket
} from "react-icons/lu";
import { 
  TbCertificate,
  TbReportAnalytics
} from "react-icons/tb";
import { 
  HomeIcon, 
  UsersIcon, 
  CurrencyDollarIcon,
  ChartBarIcon,
  CogIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { TfiWrite } from "react-icons/tfi";
import { GoRepoTemplate } from "react-icons/go";

// Define menus per role with additional metadata
const menuItems = {
  admin: [
    { 
      path: "/dashboard", 
      label: "Dashboard", 
      icon: <RiDashboardLine className="w-5 h-5" />,
      // badge: "primary"
    },
    { 
      path: "/documents", 
      label: "Document Center", 
      icon: <FiFileText className="w-5 h-5" />,
      // subItems: [
      //   { 
      //     path: "/documents/templates",
      //     label: "Templates",
      //     icon: <GoRepoTemplate className="w-4 h-4" />,
      //   },
      // ]
    },
    { 
      path: "/learners", 
      label: "Learners", 
      icon: <PiGraduationCapLight className="w-5 h-5" />,
      // badge: "updated",
      // badge: 'new',
      // count: 24 // Example notification count
      subItems: [
        { 
          path: "/learners/test", 
          label: "Test Management",
          icon: <TfiWrite className="w-4 h-4" />, 
        },
      ]
    },
    { 
      path: "/employees", 
      label: "Team Management", 
      icon: <RiTeamLine className="w-5 h-5" />
    },
    // { 
    //   path: "/payroll", 
    //   label: "Payroll", 
    //   icon: <RiBankLine className="w-5 h-5" />,
    //   badge: "incoming",
    //   subItems: [
    //     { 
    //       path: "/payroll/employees", 
    //       label: "Employees",
    //       icon: <UsersIcon className="w-4 h-4" />, 
    //     },
    //     { 
    //       path: "/payroll/payruns", 
    //       label: "Pay Runs",
    //       icon: <CurrencyDollarIcon className="w-4 h-4" />, 
    //     },
    //     { 
    //       path: "/payroll/filing", 
    //       label: "Filing",
    //       icon: <TfiWrite className="w-4 h-4" />, 
    //     },
    //     { 
    //       path: "/payroll/reports", 
    //       label: "Reports",
    //       icon: <ChartBarIcon className="w-4 h-4" />, 
    //     },
    //   ]
    // },
    // { 
    //   path: "/leave/management", 
    //   label: "Time & Attendance", 
    //   icon: <FaCalendarCheck className="w-5 h-5" />
    // },
    // { 
    //   path: "/hr", 
    //   label: "HR Portal", 
    //   icon: <MdOutlineWorkOutline className="w-5 h-5" />,
    //   badge: "incoming"
    // },
    // { 
    //   path: "/reports", 
    //   label: "Analytics", 
    //   icon: <TbReportAnalytics className="w-5 h-5" />,
    //   badge: "incoming"
    // },
    // { 
    //   path: "/settings", 
    //   label: "System Settings", 
    //   icon: <FiSettings className="w-5 h-5" />,
    //   restricted: true
    // },
    { 
      path: "/recruitment", 
      label: "Recruitment", 
      icon: <MdOutlineWorkOutline className="w-5 h-5" />,
      badge: "new",
      restricted: true
    },
    { 
      path: "/ticket", 
      label: "Ticket", 
      icon: <LuTicket className="w-5 h-5" />,
      badge: "new",
      restricted: true
    },
    { 
      path: "/company-settings", 
      label: "Settings", 
      icon: <FiSettings className="w-5 h-5" />,
    },
  ],
  learner: [
    { 
      path: "/students/dashboard", 
      label: "My Dashboard", 
      icon: <RiDashboardLine className="w-5 h-5" />
    },
    { 
      path: "/students/test", 
      label: "Test", 
      icon: <FiBook className="w-5 h-5" />,
      // badge: "updated"
    },
    { 
      path: "/students/progress", 
      label: "My Progress", 
      icon: <FiBarChart2 className="w-5 h-5" />,
      // badge: "updated"
      // count: 3
    },
    { 
      path: "/students/document", 
      label: "Document Manager", 
      icon: <MdDocumentScanner className="w-5 h-5" />,
    },
    // { 
    //   path: "/students/certificates", 
    //   label: "Certificates", 
    //   icon: <TbCertificate className="w-5 h-5" />
    // },
    // { 
    //   path: "/students/messages", 
    //   label: "Messages", 
    //   icon: <FiMessageSquare className="w-5 h-5" />,
    //   badge: "incoming"
    // },
    // { 
    //   path: "/students/settings", 
    //   label: "Profile Settings", 
    //   icon: <FiUser className="w-5 h-5" />,
    //   badge: "incoming"
    // }
  ],
  hr: [
    { 
      path: "/hr/dashboard", 
      label: "HR Dashboard", 
      icon: <RiDashboardLine className="w-5 h-5" />
    },
    { 
      path: "/documents", 
      label: "Document Center", 
      icon: <FiFileText className="w-5 h-5" />,
      // subItems: [
      //   { 
      //     path: "/documents/templates",
      //     label: "Templates",
      //     icon: <GoRepoTemplate className="w-4 h-4" />, 
      //   },  
      // ]
    },
    { 
      path: "/hr/document", 
      label: "Document Manager", 
      icon: <MdDocumentScanner className="w-5 h-5" />,
    },
    { 
      path: "/employees", 
      label: "Employee Directory", 
      icon: <FiUsers className="w-5 h-5" />
    },
    {
      path: "/learners", 
      label: "Learners", 
      icon: <PiGraduationCapLight className="w-5 h-5" />,
      // badge: "updated",
    },
    // { 
    //   path: "/recruitment", 
    //   label: "Recruitment", 
    //   icon: <PiChalkboardTeacherLight className="w-5 h-5" />
    // },
    // { 
    //   path: "/performance", 
    //   label: "Performance", 
    //   icon: <MdOutlineAssessment className="w-5 h-5" />
    // },
    // { 
    //   path: "/time-off", 
    //   label: "Time Off", 
    //   icon: <FiCalendar className="w-5 h-5" />
    // },
    // { 
    //   path: "/settings", 
    //   label: "HR Settings", 
    //   icon: <FiSettings className="w-5 h-5" />
    // }
  ],
  finance: [
    { 
      path: "/finance/dashboard", 
      label: "Finance Dashboard", 
      icon: <RiDashboardLine className="w-5 h-5" />
    },
    { 
      path: "/documents", 
      label: "Document Center", 
      icon: <FiFileText className="w-5 h-5" />,
      // subItems: [
      //   { 
      //     path: "/documents/templates", 
      //     label: "Templates",
      //     icon: <GoRepoTemplate className="w-4 h-4" />, 
      //   },
      // ]
    },
    { 
      path: "finance/document", 
      label: "Document Manager", 
      icon: <MdDocumentScanner className="w-5 h-5" />,
    },
    // { 
    //   path: "/payroll", 
    //   label: "Payroll Processing", 
    //   icon: <MdOutlinePayments className="w-5 h-5" />,
      // badge: "updated"
    // },
    // { 
    //   path: "finance/invoices", 
    //   label: "Invoices", 
    //   icon: <LuBadgePercent className="w-5 h-5" />
    // },
    // { 
    //   path: "/reports", 
    //   label: "Financial Reports", 
    //   icon: <TbReportAnalytics className="w-5 h-5" />
    // },
    // { 
    //   path: "/settings", 
    //   label: "Finance Settings", 
    //   icon: <FiSettings className="w-5 h-5" />
    // }
  ],
  employee: [
    { 
      path: "/employee/dashboard", 
      label: "My Workspace", 
      icon: <FiHome className="w-5 h-5" />
    },
    { 
      path: "/documents", 
      label: "Document Center", 
      icon: <FiFileText className="w-5 h-5" />,
      // subItems: [
      //   { path: "/documents/templates", 
      //     label: "Templates",  
      //     icon: <GoRepoTemplate className="w-4 h-4" />,  
      //   },
      // ]
    },
    { 
      path: "employee/document", 
      label: "Document Manager", 
      icon: <MdDocumentScanner className="w-5 h-5" />,
    },
    // { 
    //   path: "employee/tasks", 
    //   label: "My Tasks", 
    //   icon: <FiBriefcase className="w-5 h-5" />,
    //   count: 7
    // },
    // { 
    //   path: "employee/achievements", 
    //   label: "Achievements", 
    //   icon: <FiAward className="w-5 h-5" />
    // },
    //  { 
    //   path: "employee/leave/management", 
    //   label: "Time & Attendance", 
    //   icon: <PiBuildingOffice className="w-5 h-5" />
    // },
    { 
      path: "employee/profile", 
      label: "My Profile", 
      icon: <FiUser className="w-5 h-5" />
    },
    // { 
    //   path: "employee/settings", 
    //   label: "Preferences", 
    //   icon: <FiSettings className="w-5 h-5" />
    // },
  ]
};

// Additional metadata for menu items
export const menuFeatures = {
  badges: {
    primary: { color: "bg-blue-500", text: "text-white" },
    new: { color: "bg-green-500", text: "text-white" },
    active: { color: "bg-purple-500", text: "text-white" },
    updated: { color: "bg-yellow-500", text: "text-gray-800" },
    incoming: { color: "bg-red-500", text: "text-gray-800" }
  },
  icons: {
    sizes: {
      small: "w-4 h-4",
      medium: "w-5 h-5",
      large: "w-6 h-6"
    }
  }
};

export default menuItems;