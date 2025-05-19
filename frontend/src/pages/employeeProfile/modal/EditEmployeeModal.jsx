'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { employeeSchema } from '@/lib/validations';
import {
  Button,
  Dialog,
  Flex,
  Heading,
  Text,
  TextField,
  Select,
  TextArea,
  Divider,
  Tabs,
  Box,
  Grid
} from '../../../components/ui';

const EditEmployeeModal = ({ isOpen, onClose, employee }) => {

  const [activeTab, setActiveTab] = useState('personal');
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    // resolver: zodResolver(employeeSchema),
    defaultValues: employee
  });

  const onSubmit = (data) => {
    console.log('Updated employee data:', data);
    // TODO: Add API call to update employee
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      reset(employee);
    }
  }, [isOpen, employee, reset]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <Dialog className="max-w-4xl">
        <Dialog>
          <Heading as="h2" size="lg">
            Edit Employee
          </Heading>
          <Dialog>
            Update employee details below
          </Dialog>
        </Dialog>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="mt-4"
        >
          <Tabs.List>
            <Tabs.Trigger value="personal">Personal Info</Tabs.Trigger>
            <Tabs.Trigger value="employment">Employment</Tabs.Trigger>
            <Tabs.Trigger value="salary">Salary & Tax</Tabs.Trigger>
            <Tabs.Trigger value="documents">Documents</Tabs.Trigger>
          </Tabs.List>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box className="py-6">
              {activeTab === 'personal' && (
                <Grid columns={2} gap={4}>
                  <TextField
                    label="First Name"
                    {...register('firstName')}
                    error={errors.firstName?.message}
                  />
                  <TextField
                    label="Last Name"
                    {...register('lastName')}
                    error={errors.lastName?.message}
                  />
                  <TextField
                    label="Email"
                    type="email"
                    {...register('email')}
                    error={errors.email?.message}
                  />
                  <TextField
                    label="Phone Number"
                    {...register('phoneNumber')}
                    error={errors.phoneNumber?.message}
                  />
                  <TextField
                    label="Identity Number"
                    {...register('identityNumber')}
                    error={errors.identityNumber?.message}
                  />
                </Grid>
              )}

              {activeTab === 'employment' && (
                <Grid columns={2} gap={4}>
                  <Select
                    label="Employee Type"
                    {...register('employeeType')}
                    error={errors.employeeType?.message}
                  >
                    <option value="PERMANENT">Permanent</option>
                    <option value="CONTRACT">Contract</option>
                  </Select>
                  <Select
                    label="Status"
                    {...register('status')}
                    error={errors.status?.message}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="PENDING">Pending</option>
                    <option value="BLOCKED">Blocked</option>
                    <option value="SUSPENDED">Suspended</option>
                  </Select>
                  <Select
                    label="Department"
                    {...register('department')}
                    error={errors.department?.message}
                  >
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                  </Select>
                  <TextField
                    label="Job Title"
                    {...register('jobTitle')}
                    error={errors.jobTitle?.message}
                  />
                  <TextField
                    label="Qualification"
                    {...register('qualification')}
                    error={errors.qualification?.message}
                  />
                </Grid>
              )}

              {activeTab === 'salary' && (
                <div className="space-y-6">
                  <Grid columns={2} gap={4}>
                    <TextField
                      label="Base Salary"
                      type="number"
                      {...register('salary.baseSalary')}
                      error={errors.salary?.baseSalary?.message}
                    />
                    <TextField
                      label="Bonus"
                      type="number"
                      {...register('salary.bonus')}
                      error={errors.salary?.bonus?.message}
                    />
                    <TextField
                      label="Overtime"
                      type="number"
                      {...register('salary.overtime')}
                      error={errors.salary?.overtime?.message}
                    />
                    <TextField
                      label="Health Insurance"
                      type="number"
                      {...register('salary.deductions.healthInsurance')}
                      error={errors.salary?.deductions?.healthInsurance?.message}
                    />
                  </Grid>

                  <Divider />

                  <Heading as="h4" size="sm" className="mb-4">
                    Tax Information
                  </Heading>
                  <Grid columns={2} gap={4}>
                    <TextField
                      label="Tax Number"
                      {...register('taxInformation.taxNumber')}
                      error={errors.taxInformation?.taxNumber?.message}
                    />
                    <TextField
                      label="Tax Rate (%)"
                      type="number"
                      {...register('taxInformation.taxRate')}
                      error={errors.taxInformation?.taxRate?.message}
                    />
                    <Select
                      label="Tax Filing Status"
                      {...register('taxInformation.taxFilingStatus')}
                      error={errors.taxInformation?.taxFilingStatus?.message}
                    >
                      <option value="SINGLE">Single</option>
                      <option value="MARRIED">Married</option>
                      <option value="DIVORCED">Divorced</option>
                    </Select>
                  </Grid>
                </div>
              )}

              {activeTab === 'documents' && (
                <div>
                  <Text color="muted">Document upload functionality would go here</Text>
                </div>
              )}
            </Box>

            <Flex justify="end" gap={3} className="mt-6">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </Flex>
          </form>
        </Tabs>
      </Dialog>
    </Dialog>
  );
};

export default EditEmployeeModal;