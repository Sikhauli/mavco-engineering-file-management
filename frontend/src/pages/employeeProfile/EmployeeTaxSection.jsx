'use client';

import React, { useEffect, useState } from 'react'
import {
  Badge,
  Card,
  Heading,
  Table,
  Text,
  Grid,
  Button,
  Flex
} from '../../components/ui';

import {
  Icons,
  formatDate,
  calculateAge,
  getStatusColor
} from '../../lib/utils';

// icons 
import {
  FiHash,        
  FiPercent,    
  FiFileText,   
  FiDollarSign, 
  FiCalendar,    
  FiCheckCircle,
} from "react-icons/fi";
import { TbTaxPound } from "react-icons/tb";

const EmployeeTaxSection = ({ employee, open }) => {
  const taxInfo = employee?.taxInformation || {};
  const currentYear = new Date().getFullYear();
  const salaryBase = (employee?.employmentDetails?.salary ?? employee?.salary?.baseSalary ?? employee?.stipendAmount ?? 0);
  const taxHistory = [
    {
      year: currentYear,
      status: 'Pending',
      amount: (salaryBase * (taxInfo.taxRate || 0) / 100) || 0
    },
    {
      year: currentYear - 1,
      status: 'Paid',
      amount: 12500
    },
    {
      year: currentYear - 2,
      status: 'Paid',
      amount: 11800
    }
  ];

  return (
    <Card className="p-6">
      <Flex justify="between" align="center" className="mb-6">
        <Heading as="h3" size="md">
          Tax Information
        </Heading>
        <Button variant="outline" size="sm"
          onClick={open}
          className="border border-green-500"
        >
          edit
        </Button>
      </Flex>
      <Grid columns={2} gap={6} className="my-16">
        <div className="space-y-4 grid grid-cols-3">
          <InfoItem
            label="Tax Number"
            value={taxInfo.taxNumber || 'Not provided'}
            icon={<FiHash />}
          />
          <InfoItem
            label="Tax Rate"
            value={employee?.taxInformation?.taxRate ? `${taxInfo.taxRate}%` : 'Not set'}
            icon={<FiPercent />}
          />
          <InfoItem
            label="Filing Status"
            value={taxInfo.taxFilingStatus || 'Not provided'}
            icon={<FiFileText />}
          />
        </div>
        <div className="grid grid-cols-3 space-y-4">
          <InfoItem
            label="Estimated Annual Tax"
            value={`R${(employee?.taxInformation?.taxAmount || 0).toLocaleString()}`}
            icon={<TbTaxPound />}
          />
          <InfoItem
            label="Last Payment"
            value={formatDate(new Date())}
            icon={<FiCalendar />}
          />
          <InfoItem
            label="Payment Status"
            value={<Badge variant="success">Up to date</Badge>}
            icon={<FiCheckCircle />}
          />
        </div>
      </Grid> 
    </Card>
  );
};


const InfoItem = ({ label, value, icon }) => (
  <div className="flex flex-col">
    <div className="flex items-center gap-2">
      {icon && <span className="text-blue-500 text-lg">{icon}</span>}
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </div>
    <span className="ml-6 mt-1 text-sm text-gray-900 font-semibold">
      {value || <span className="italic text-gray-400 ">Not provided</span>}
    </span>
  </div>
);


export default EmployeeTaxSection;