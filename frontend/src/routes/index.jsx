import { FiFolder, FiUsers, FiLogOut } from "react-icons/fi";
import { CgProfile } from "react-icons/cg";

const menuItems = [
  {
    label: "File Management",
    path: "/docs/management",
    icon: <FiFolder className="w-5 h-5 text-gray-500 group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white" />,
  },
  {
    label: "Learners Management",
    path: "/docs/employees",
    icon: <FiUsers className="w-5 h-5 text-gray-500 group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white" />,
  },
  {
    label: "Profile",
    path: "/docs/profile",
    icon: <CgProfile className="w-5 h-5 text-gray-500 group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white" />,
  },
];

export default menuItems;
