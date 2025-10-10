import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import { EMPLOYEE_ENDPOINTS } from '../../helpers/constants';

export default function EmployeeDetail() {
  const { id } = useParams();
  const { data, isLoading, error } = useQuery(['employee', id], () => EMPLOYEE_ENDPOINTS.getEmployee(id));

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;
  const employee = data?.user || data; // fallback

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold text-black">{employee?.firstName} {employee?.lastName}</h1>
      <div className="bg-white text-gray-700 rounded shadow p-4">
        <div>Email: {employee?.email}</div>
        <div>Employee # {employee?.employeeNumber}</div>
        <div>Status: {employee?.status}</div>
      </div>
    </div>
  );
}
