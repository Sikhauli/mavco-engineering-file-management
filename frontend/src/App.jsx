import {
  createBrowserRouter,
  RouterProvider,
  redirect,
  Navigate
} from "react-router-dom";
import React, { Suspense } from 'react'
import { useSelector } from "react-redux";
import { SnackbarProvider } from "notistack";
import { Circles } from "react-loading-icons";


// ============= components ==============
import ErrorPage from "./pages/ErrorPage/error";
import Signin from "./pages/auth/SignIn";
import Register from "./pages/auth/SignUp";
import Files from "./pages/documents"
import Folder from "./pages/folder"
import DocsLayout from "./pages/DocsLayout"
import Profile from "./pages/profile"
import Employee from "./pages/employee"
import LearnerProfile from "./pages/learner-profile"
import EmployeeProfile from "./pages/employeeProfile"
import Learners from "./pages/learner"
import AddLearners from "./pages/learner/insertLearnersData"
import ForgotPassword from "./pages/auth/forgot-password";
import Settings from "./pages/settings"
import Dashboard from "./pages/dashboard";
import Payroll from './pages/Payroll' 
import InitiateLearners from './pages/auth/initiateLearners'

// Learners Components
import StudentsDashboard from './pages/LearnerManagement/dashboard'
import Courses from './pages/LearnerManagement/courses'
import Progress from './pages/LearnerManagement/progress'
import Certificates from './pages/LearnerManagement/certificates'
import Messages from './pages/LearnerManagement/messages'
import StudentSettings from './pages/LearnerManagement/settings'

const LoadingScreen = () => {
  return (
    <div
      className={`fixed top-0 left-0 right-0 bottom-0 z-[10000] flex items-center justify-center backdrop-blur-sm bg-black/10`}
    >
      <Circles fill="#006FEE" height="3rem" speed={2} />
    </div>
  );
};

const homeLoader = async () => {
  return redirect("/auth/signin");
};

const router = createBrowserRouter([
  {
    path: "/",
    loader: homeLoader,
    errorElement: <ErrorPage />,
  },
  {
    path: "auth",
    children: [
      {
        path: "signin",
        element: <Signin />,
      },
      {
        path: "onboarding",
        element: <Register />,
      },
      {
        path: "initiate",
        element: <InitiateLearners />,
      },
      {
        path: "forgot-password",
        element: <ForgotPassword />,
      },
    ],
  },
  {
    path: "/",
    element: <DocsLayout />,
    children: [
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "management",
        element: <Files />,
      },
      {
        path: "employees",
        element: <Employee />,
      },
      {
        path: "learners",
        element: <Learners />,
      },
      {
        path: "learners/add",
        element: <AddLearners />,
      },
      {
        path: "learner/:id",
        element: <LearnerProfile />,
      },
      {
        path: "employee/:id",
        element: <EmployeeProfile />,
      },
      {
        path: "folder/:id",
        element: <Folder />,
      },
      {
        path: "payroll",
        element: <Payroll />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "settings",
        element: <Settings />
      },
      // Learner url
      {
        path: "students-dashboard",
        element: <StudentsDashboard />
      },
      {
        path: "students-courses",
        element: <Courses />
      },
      {
        path: "students-progress",
        element: <Progress />
      },
      {
        path: "students-certificates",
        element: <Certificates />
      },
      {
        path: "students-messages",
        element: <Messages />
      },
      {
        path: "students-settings",
        element: <StudentSettings />
      }, 
      // 

    ],
  },
]);

function App() {
  const loading = useSelector((state) => state.loading.value);

  return (
    <SnackbarProvider maxSnack={3}>
      <div className={``}>
        <Suspense fallback={<LoadingScreen />}> 
          <RouterProvider router={router} />
          {loading && <LoadingScreen />}
        </Suspense>
      </div>
    </SnackbarProvider>
  );
}

export default App;
