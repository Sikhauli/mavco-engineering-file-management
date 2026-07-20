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
import CompanySettings from "./pages/companySettings"
import AddLearners from "./pages/learner/insertLearnersData"
import ForgotPassword from "./pages/auth/forgot-password";
import Settings from "./pages/settings"
import InitiateLearners from './pages/auth/initiateLearners'
import DocumentManager from './pages/EmployeeManagement/DocumentManager.jsx'
import Applications from './pages/Applications'

// Dashboards
import StudentsDashboard from './pages/LearnerManagement/dashboard'
import Dashboard from "./pages/dashboard/index.jsx";
import FinanceDashboard from "./pages/dashboard/FinanceDashboard.jsx"
import HRDashboard from "./pages/dashboard/HRDashboard.jsx"
import EmployeeDashboard from "./pages/dashboard/EmployeeDashboard.jsx"

// Learners Components
import Exam from './pages/LearnerManagement/Exam.jsx'
import Progress from './pages/LearnerManagement/progress'
import Certificates from './pages/LearnerManagement/certificates'
import Messages from './pages/LearnerManagement/messages'
import StudentSettings from './pages/LearnerManagement/settings'
import TestManagement from './pages/learner/TestManagement.jsx'
import ExamManagement from './pages/learner/ExamBuilder'
import LearnerTest from './pages/LearnerManagement/LearnerExam.jsx'
import OnboardingLearners from './pages/Applications/RegisterPage.tsx'
import Ticket from './pages/ticket'

// Employee Component
import TaskManagement from './pages/EmployeeManagement/TaskManagement.jsx'

// Payroll routes
import Index from './pages/Payroll'
import PayrollEmployees from './pages/Payroll/PayrollEmployees.jsx'
import EmployeeDetail from './pages/Payroll/EmployeeDetail.jsx'
import Payruns from './pages/Payroll/Payruns.jsx'
import PayrunDetail from './pages/Payroll/PayrunDetail.jsx'
import PayrunCreate from './pages/Payroll/PayrunCreate.jsx'
import Filing from './pages/Payroll/Filing/index.jsx'
import Reports from './pages/Payroll/Reports.jsx'
import EmployeeLeaveManagement from './pages/LeaveManagement/EmployeeSide.jsx' 
import AdminLeaveManagement from './pages/LeaveManagement/AdminSide.jsx' 
import AttendanceAdmin from './pages/Payroll/AttendanceAdmin.jsx'
import EmployeePayrollEditor from './pages/Payroll/EmployeePayrollEditor.jsx'

const LoadingScreen = () => {
  return (
    <div
      className={`fixed top-0 left-0 right-0 bottom-0 z-10000 flex items-center justify-center backdrop-blur-sm bg-black/10`}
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
      {
        path: "onboarding/learners/:applicationId",
        element: <OnboardingLearners />,
      },
    ],
  },
  {
    path: "/",
    element: <DocsLayout />,
    children: [
      // Top-level routes  
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "documents",
        children: [
          {
            index: true,
            element: <Files />,
          },
          
        ],
      },
      {
        path: "folder/:id",
        element: <Folder />,
      },
      {
        path: "recruitment",
        element: <Applications />,
      },
      {
        path: "ticket",
        element: <Ticket />,
      },
      {
        path: "payroll",
        children: [
          { index: true, element: <Index /> },
          { path: "employees", element: <PayrollEmployees /> },
          { path: "employees/:id", element: <EmployeeDetail /> },
          { path: "employees/:id/payroll", element: <EmployeePayrollEditor /> },
          { path: "payruns", element: <Payruns /> },
          { path: "payruns/create", element: <PayrunCreate /> },
          { path: "payruns/:id", element: <PayrunDetail /> },
          { path: "portal", element: <AdminLeaveManagement /> },
          { path: "attendance-admin", element: <AttendanceAdmin /> },
          { path: "filing", element: <Filing /> },
          { path: "reports", element: <Reports /> },
          // { path: "settings", element: <SettingsPage /> },
        ],
      },
      {
        path: "leave/management",
        element: <AdminLeaveManagement />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "company-settings",
        element: <CompanySettings />,
      },
      // Employee routes
      {
        path: "employees",
        children: [
          {
            index: true,
            element: <Employee />,
          },
          {
            path: ":id",
            element: <EmployeeProfile />,
          },
          
        ],
      },
      // Learner routes
      {
        path: "learners",
        children: [
          {
            index: true,
            element: <Learners />,
          },
          {
            path: "add",
            element: <AddLearners />,
          },
          {
            path: ":id",
            element: <LearnerProfile />,
          },
          {
            path: "test",
            children: [
              {
                index: true,
                element: <TestManagement />,
              },
              {
                path: "exam/:id",
                element: <ExamManagement />,
              },
          ],
          },
          
        ],
      },

      // Student routes
      {
        path: "students",
        children: [
          {
            path: "dashboard",
            element: <StudentsDashboard />,
          },
          {
            path: "test",
            element: <Exam />,
          },
          {
            path: "test/:id",
            element: <LearnerTest />,
          },
          {
            path: "progress",
            element: <Progress />,
          },
          {
            path: "document",
            element: <DocumentManager />,
          },
          {
            path: "certificates",
            element: <Certificates />,
          },
          {
            path: "messages",
            element: <Messages />,
          },
          {
            path: "settings",
            element: <StudentSettings />,
          },
        ],
      },

      // Employee routes
      {
        path: "employee",
        children: [
          {
            path: "dashboard",
            element: <EmployeeDashboard />,
          },
          {
            path: "document",
            element: <DocumentManager />,
          },
          {
            path: "tasks",
            element: <TaskManagement />,
          },
          {
            path: "achievements",
            element: <AddLearners />,
          },
          {
            path: "leave/management",
            element: <EmployeeLeaveManagement />,
          },
          {
            path: "profile",
            element: <EmployeeProfile />,
          },          
        ],
      },
       // Finance routes
       {
        path: "finance",
        children: [
          {
            path: "dashboard",
            element: <FinanceDashboard />,
          },
          {
            path: "document",
            element: <DocumentManager />,
          },
          {
            path: "tasks",
            element: <AddLearners />,
          },
          {
            path: "achievements",
            element: <AddLearners />,
          },
          
        ],
      },
       // HR routes
       {
        path: "hr",
        children: [
          {
            path: "dashboard",
            element: <HRDashboard />,
          },
          {
            path: "document",
            element: <DocumentManager />,
          },
          {
            path: "tasks",
            element: <AddLearners />,
          },
          {
            path: "achievements",
            element: <AddLearners />,
          },
          
        ],
      },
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
