'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useEmployee from '../../hooks/useEmployee';
import EditEmployeeModal from './modal/EditEmployeeModal';
import EmployeeTaxSection from './EmployeeTaxSection';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Flex,
  Grid,
  Heading,
  IconButton,
  Text,
  Tooltip
} from '../../components/ui';
import {
  Icons,
  formatDate,
  calculateAge,
  getStatusColor
} from '../../lib/utils';
import { useParams } from 'react-router-dom';

// icons
import { FiMail, FiPhone, FiUser, FiBriefcase, FiCalendar, FiHash, FiMapPin, FiMap, FiGlobe } from "react-icons/fi";


const EmployeeProfile = () => {

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const router = useNavigate();
  const { id } = useParams();
  const { employee, fetchEmployeeData } = useEmployee();
  
  // Fetch employee data on mount
  useEffect(() => {
    if (id) {
      fetchEmployeeData(id);
    }
  }, [id]);

  // return (
  //   <div className="container mx-auto px-4 py-8">
  //     <Grid columns={12} gap={6} className=' bg-red-500 '>
  //       {/* Left Column - Profile */}
  //       <div className="col-span-12 md:col-span-4 space-y-6">
  //         <Card className="p-6">
  //           <Flex justify="between" align="center" className="mb-6">
  //             <Heading as="h2" size="lg">
  //               Employee Profile
  //             </Heading>
  //             <Tooltip content="Edit Profile">
  //               <IconButton
  //                 variant="ghost"
  //                 onClick={() => setIsEditModalOpen(true)}
  //                 aria-label="Edit profile"
  //               >
  //                 <Icons.Edit className="text-gray-600 hover:text-primary" />
  //               </IconButton>
  //             </Tooltip>
  //           </Flex>

  //           <Flex direction="column" align="center" className="mb-6">
  //             <Avatar
  //               src={employee?.avatar || 'data:image/png;base64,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'}
  //               alt={`${employee?.firstName} ${employee?.lastName}`}
  //               size="xl"
  //               className="mb-4"
  //             />
  //             <Heading as="h3" size="md">
  //               {employee?.firstName} {employee?.lastName}
  //             </Heading>
  //             <Text color="muted">{employee?.jobTitle || "Job Not Provided" }</Text>
  //             <Badge
  //               variant={getStatusColor(employee?.status)}
  //               className="mt-2"
  //             >
  //               {employee?.status}
  //             </Badge>
  //           </Flex>

  //           <Divider className="my-4" />

  //           <div className="space-y-4">
  //             <InfoRow label="Employee ID" value={employee?.employeeNumber} />
  //             <InfoRow label="Email" value={employee?.email} icon={<Icons.Mail />} />
  //             <InfoRow label="Phone" value={employee?.phoneNumber} icon={<Icons.Phone />} />
  //             <InfoRow label="Employee Type" value={employee?.employeeType} />
  //             <InfoRow label="Department" value={employee?.department} />
  //             <InfoRow label="Joined" value={formatDate(employee?.createdAt)} />
  //           </div>
  //         </Card>

  //         {/* Address Card */}
  //         <Card className="p-6 w-screen">
  //           <Heading as="h3" size="md" className="mb-4">
  //             Address
  //           </Heading>
  //           <div className="space-y-3">
  //             <InfoRow label="Street" value={employee?.address?.street} />
  //             <InfoRow label="City" value={employee?.address?.city} />
  //             <InfoRow label="Province" value={employee?.address?.province} />
  //             <InfoRow label="Zip Code" value={employee?.address?.zipCode} />
  //           </div>
  //         </Card>
  //       </div>

  //       {/* Right Column - Details */}
  //       <div className="col-span-12 md:col-span-8 space-y-6">
  //         {/* Salary Information */}
  //         <Card className="p-6">
  //           <Heading as="h3" size="md" className="mb-4">
  //             Salary Information
  //           </Heading>
  //           <Grid columns={2} gap={4}>
  //             <InfoCard
  //               label="Base Salary"
  //               value={`$${employee?.salary?.baseSalary?.toLocaleString() || '0'}`}
  //               icon={<Icons.DollarSign />}
  //             />
  //             <InfoCard
  //               label="Bonus"
  //               value={`$${employee?.salary?.bonus?.toLocaleString() || '0'}`}
  //               icon={<Icons.Gift />}
  //             />
  //             <InfoCard
  //               label="Overtime"
  //               value={`$${employee?.salary?.overtime?.toLocaleString() || '0'}`}
  //               icon={<Icons.Clock />}
  //             />
  //             <InfoCard
  //               label="Net Salary"
  //               value={`$${employee?.salary?.netSalary?.toLocaleString() || '0'}`}
  //               icon={<Icons.Wallet />}
  //               highlight
  //             />
  //           </Grid>

  //           <Divider className="my-6" />

  //           <Heading as="h4" size="sm" className="mb-3">
  //             Deductions
  //           </Heading>
  //           <Grid columns={2} gap={4}>
  //             <InfoCard
  //               label="Health Insurance"
  //               value={`-$${employee?.salary?.deductions?.healthInsurance?.toLocaleString() || '0'}`}
  //               icon={<Icons.Heart />}
  //               variant="danger"
  //             />
  //             <InfoCard
  //               label="Retirement Fund"
  //               value={`-$${employee?.salary?.deductions?.retirementFund?.toLocaleString() || '0'}`}
  //               icon={<Icons.Coin />}
  //               variant="danger"
  //             />
  //           </Grid>
  //         </Card>

  //         {/* Tax Information */}
  //         <EmployeeTaxSection employee={employee} />

  //         {/* Documents */}
  //         <Card className="p-6">
  //           <Flex justify="between" align="center" className="mb-4">
  //             <Heading as="h3" size="md">
  //               Documents
  //             </Heading>
  //             <Button variant="outline" size="sm">
  //               <Icons.Plus className="mr-2" />
  //               Upload Document
  //             </Button>
  //           </Flex>
  //           <div className="space-y-3">
  //             {employee?.documents?.length > 0 ? (
  //               employee?.documents.map((doc) => (
  //                 <DocumentItem key={doc.url} document={doc} />
  //               ))
  //             ) : (
  //               <Text color="muted">No documents uploaded</Text>
  //             )}
  //           </div>
  //         </Card>
  //       </div>
  //     </Grid>

  //     {/* Edit Modal */}
  //     <EditEmployeeModal
  //       isOpen={isEditModalOpen}
  //       onClose={() => setIsEditModalOpen(false)}
  //       employee={employee}
  //     />
  //   </div>
  // );

  return (
    <div className="container mx-auto px-4 py-8">
      <Grid columns={12} gap={6}>
        {/* Left Column - Profile */}
        <div className="col-span-12 md:col-span-8 space-y-6">
          <Card className="p-6 w-full md:w-auto">
            <Flex justify="between" align="center" className="mb-6">
              <Heading as="h2" size="lg">Employee Profile</Heading>
              <Tooltip content="Edit Profile">
                <IconButton
                  variant="ghost"
                  onClick={() => setIsEditModalOpen(true)}
                  aria-label="Edit profile"
                >
                  <Icons.Edit className="text-gray-600 hover:text-primary" />
                </IconButton>
              </Tooltip>
            </Flex>
  
            <Flex direction="column" align="center" className="mb-6">
              <Avatar
                src={employee?.avatar || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOEAAADhCAMAAAAJbSJIAAAAM1BMVEW+vr7///+5ubnMzMzt7e3FxcX09PTPz8/4+Pj7+/u/v7/Z2dnl5eXIyMjg4ODW1tbv7+9uwju6AAAJiklEQVR4nOWdi5KjOAxF3Q6PhEfo///aIeGdgJHkewmZvlVbW7OzBT7BtmxZkt0PXbcsqe5lk9dpWhSFa/9J60velPcqyW781zvmw7Pknqf+Ibei51/4NL8nGbMRLMJr1dRbaCukdVNdSS1hEF6rvBCxLTldTqGEEyaNnm6iLJoE3SAsYZWb6SbKvIK2CUiYxOONkMAviSLMGofB6yFdg5pgMYRVisTrIVNMbwUQ3kpQ73xj9CVgRRBNmOUcvB4yj+6skYTZhcn3ZLxEMkYR8vkAjBGEV2r/XDDmEYsdO2FzFN+TsTmc8H4gXier7bARZgT7tyef2oajifDQDjpjNHVVA2HyEbxOhvWqnvCwGXRNPqcT/n4Qr9Mvl7D85Afs5Esi4e0DU+i7fKpaj2sIkzPwPeQ1E46C8AQ9dJCmp8oJD1llS+UvcMJb+mmoF4kHo5Aw+zTQioSLOBnhaeaYuYTzjYiwOiNgiyjabkgI7+cEbBHvGMITWYlXSRD3CU8MKDKMu4SnBpQg7hGedgwO2u2oO4SnB9xHDBOe1EwstWM0goSnNPTvCpv+EGH2HYAtYmgBFyC8fbrhCgWW4QHCs+0mQkothJdPt1ql7f3iJuHJLf2rtm3GFuGXTKOTNifUDcLbtwG2iBuzzQbhN80ygzZmm3XCLxuEnTYW4auEv98I2CKuOvxXCT/dVLOkhPmnG2rW2snUCuHXGYpJayZjhZD1du9dWl8udVrIImtNkhA2jBd7l99/J4N1TcqUQ/l+EP5GSNgyed+szHI3RrjfykbqjRBu673bXDIyYuLe7P4rIdwxE3aG4cNW3pbgr4TgF/p0L14L7gryYULwNCM5ybyix8XLZLMkvGJ/UNnRyU8Nfuuy2ywJsasZ8XE7+Hh5ubJZEGIthSKeAOsxWVoMR3uR6OhrUIF889JpMyfEfkJVfBZ2Alh8xDkhtq9oANFGY/4RZw2BfkJVUM9DUJsx/4gzQuhEWisBeUNkIoS619YdCkFhp7lpHzMRlsg3qD8h+iNOi6mJEPoJLWHn2NXbOyF0Mntd/YqEbcH4G4+E0F9QH6v8g/azj/vEgfCzpqJTDWzCZDAGQui2aesIYUfYLJVhEzUQQh8eOK8MCexqXxJifaTGJCXsQByGSk8IXc+odhVzYXcY+YLwUxvDpcDbxDkhdmUfDP4ICesl6k1iRwj2Xljzk6ELx6GbdoRgV5AREO2s9RMh+LTpNITJSIj2kloJ0d7hZiTEztLnISwGQrAf+DyET9+wYzzYSog+Fnraiwch+tzeW7PnwdaisxcPQvRzDU6aTvAQiaIjRA9Dmw/jIegG8dmS65MQf4JnXXmD29H91o7Q+21ODEq4YPkkhPeNk+yAH6qfhITgCxshIbnDPwjhE415g0iIu26nGkcJ8lKmzPdihNckLSEj8cc0EBkxn+207iiRiKY9MH5Od49p3VECnk02H7zD6ZS2hIznfv7sadSP40TlGxbflJjIdrw4zk9nWLgxmvHw+zlWRLAWkJTq6BNHe7KSkJTh4SvHyoNVmkRWAoS/O4oVcuptMH7536t0nCnMKQ0GL4elcbTkCtVI5OVZ5Y6XSFnIAYk54xdHGwAam0hrQztYHDEPT7z+ps0FrVImoXSyoabKpY6you8l7KfEFrSzAZVQdhrMTZUjE0rmU3JxETbh/lBk56vSCffKcRI8fUsV1Ln0oXDhWH7tDa61eCpoFfkVflLimqZX0CvFL75RE9elg0LdlP7ylo+fuB0oU3lAcYqctz8cFSCkz6SP/SFrjz8pYC8OICxpfppRwcUpndDfWb622TtC1oJvqyqav3R8RfCkjd+DEpLPe3rDTsFf+pIqI51bjC/YC/lmlwj3rLOn7ulFKTiggV2EtS7S+eFD/iJ2J1LqR3RKSWfA6qthaHcq5aRzfMPVNzdKbarnOT7eXPjaFqxPYHzGYsDjZy0XifTfEX69yzOeBh2ob7+3qNUVXF7Bw+ParBf6TPotkIw1OjYx7gP2Qg7HEh1fag0OXgpXlqePL0VNNYo7J/aE+ox9jDAoGEl7w01QoCuJ+jhvzKrGnJK3rhukLM8Qqw8ZiPCbpwG2ccy3AAzEgnCFePxycsyZiR+IxsDuHUX3rTHvKfqUmQMYnzU45a5FPokFGHv0Nss/jFua8gAjf/tZDmmUvVCEzRgUMxbnecARzzEnqgllX94scrnt3dScpyaWuX8t8vHNjzEncSlkdZUtaypYRzRusb0t44LkpS6G1Wt6AKB5cTOQ9f82GX3wantTpn76Wp/GdHxhzDNUy9K4txpDlt/JXP9CLUMPe6sTZTCJR8yjg/SNe6/1ZZhrjgM0eMsmLvNDjvyE+qCNtZp76occCKhekqzWTdQ+BOl42pdyH7Va+1I5J7NX3K9S+SE26pfqgsyOWK/NpZomNmrQqj6iuTKEVarGbdUR1nzE46z92FK5NmtBa34nputiXfKJMFDPW/EUxCGTTvIdRqAmu3wrdvgwVGxhg3X1xUtcc1k9u8S/fvBuBPF4NpeCipCU8JXo5c/SLcZRWPOmyn771/FjvGeG6yRdl2xVs3vPjNBiHG8shL+94K4g2WRjqAoRLUnMyEqohPHOruJyvES9dAXn/T/9//eu/f935/2B+w//wB2W//89pH/gLtk/cB/w95kM7Z3OXzcUt6Pq/vDd6t812wR2AgFCfp41TgHPX2grS076winoUwlu1r9kQg0ftofdEfT0S4R2/H47Dhd+RYBo7Z1j7rmUTo+4e1C76zQ7ueXfj5/fdwueGlGQICBwfJ64o0piCSSu3dMiioIlRM7rkxoN2fGQzD1/StMvjKoTHkBkn8ZZkfD4S3rEcjvbTiOVHrPLD5HA2Z1xUuTJKY7JTmQYNXlymoPA08w3qshd1VEnu4iFTF48BPWEp+ip2kxO7XE1KLkzQtoED/2BPKuChUh7RQohhD/J5/gKQ3KAKagCXtxBCGgKxLKFjeAy5hV8xnIN1sCY43dU1jgze+jPoV01ohxFRHDT9bBZ1VDQB0LYDsdDVuP+EhUmGBmgxmeM5IsmJNaw6vjy6DBPQJDhrXSke05cCYgmx4RRMgqu+RQTh4wKFM0a6If0rkFFIQNDYWHlAb3Pgcmp2GDfKh6yxcNGycPDmZOmMFN6XzTw1GJGwPa1yvWULV1eMbLFWCHp16qsvRdxPv63uqHQPUQNur8m9zz1m6DPv0nze0JN9DsgreCWJdW9bPJLnRZF4YoiTetL3pT3KskOyA/7B1GHZ+P5hYdxAAAAAElFTkSuQmCC'}
                alt={`${employee?.firstName} ${employee?.lastName}`}
                size="xl"
                className="mb-4"
              />
              <Heading as="h3" size="md">
                {employee?.firstName} {employee?.lastName}
              </Heading>
              <Text color="muted">{employee?.jobTitle || "Job Not Provided"}</Text>
              <Badge variant={getStatusColor(employee?.status)} className="mt-2">
                {employee?.status}
              </Badge>
            </Flex>
  
            <Divider className="my-4" />
  
            <div className="grid grid-cols-3 space-y-8 pt-8">
              <InfoRow label="Employee ID" value={employee?.employeeNumber} icon={<FiHash />} />
              <InfoRow label="Email" value={employee?.email} icon={<FiMail />} />
              <InfoRow label="Phone" value={employee?.phoneNumber} icon={<FiPhone />} />
              <InfoRow label="Employee Type" value={employee?.employeeType} icon={<FiUser />} />
              <InfoRow label="Department" value={employee?.department} icon={<FiBriefcase />} />
              <InfoRow label="Joined" value={formatDate(employee?.createdAt)} icon={<FiCalendar />} />
            </div>
          </Card>
  
          {/* Address Card */}
          <Card className="p-6">
            <Heading as="h3" size="md" className="mb-4">Address</Heading>
            <div className="grid grid-cols-4 space-y-3">
              <InfoRow label="Street" value={employee?.address?.street} icon={<FiMap />} />
              <InfoRow label="City" value={employee?.address?.city} icon={<FiMapPin />} />
              <InfoRow label="Province" value={employee?.address?.province} icon={<FiGlobe />} />
              <InfoRow label="Zip Code" value={employee?.address?.zipCode} icon={<FiMail />} />
            </div>
          </Card>
        </div>
  
        {/* Right Column - Details */}
        <div className="col-span-12 md:col-span-8 space-y-6">
          {/* Salary Information */}
          <Card className="p-6">
            <Heading as="h3" size="md" className="mb-4">Salary Information</Heading>
            <Grid columns={2} gap={4} className='grid grid-cols-4'>
              <InfoCard
                label="Base Salary"
                value={`$${employee?.salary?.baseSalary?.toLocaleString() || '0'}`}
                icon={<Icons.DollarSign />}
              />
              <InfoCard
                label="Bonus"
                value={`$${employee?.salary?.bonus?.toLocaleString() || '0'}`}
                icon={<Icons.Gift />}
              />
              <InfoCard
                label="Overtime"
                value={`$${employee?.salary?.overtime?.toLocaleString() || '0'}`}
                icon={<Icons.Clock />}
              />
              <InfoCard
                label="Net Salary"
                value={`$${employee?.salary?.netSalary?.toLocaleString() || '0'}`}
                icon={<Icons.Wallet />}
                highlight
              />
            </Grid>
  
            <Divider className="my-6" />
  
            <Heading as="h4" size="sm" className="mb-3">Deductions</Heading>
            <Grid columns={2} gap={4} className='grid grid-cols-2'>
              <InfoCard
                label="Health Insurance"
                value={`-$${employee?.salary?.deductions?.healthInsurance?.toLocaleString() || '0'}`}
                icon={<Icons.Heart />}
                variant="danger"
              />
              <InfoCard
                label="Retirement Fund"
                value={`-$${employee?.salary?.deductions?.retirementFund?.toLocaleString() || '0'}`}
                icon={<Icons.Coin />}
                variant="danger"
              />
            </Grid>
          </Card>
  
          {/* Tax Information */}
          <EmployeeTaxSection employee={employee} />
  
          {/* Documents */}
          <Card className="p-6">
            <Flex justify="between" align="center" className="mb-4">
              <Heading as="h3" size="md">Documents</Heading>
              <Button variant="outline" size="sm">
                <Icons.Plus className="mr-2" /> Upload Document
              </Button>
            </Flex>
            <div className="space-y-3">
              {employee?.documents?.length > 0 ? (
                employee?.documents.map((doc) => (
                  <DocumentItem key={doc.url} document={doc} />
                ))
              ) : (
                <Text color="muted">No documents uploaded</Text>
              )}
            </div>
          </Card>
        </div>
      </Grid>
  
      {/* Edit Modal */}
      <EditEmployeeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        employee={employee}
      />
    </div>
  );

};

const InfoRow = ({ label, value, icon }) => (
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


const InfoCard = ({ label, value, icon, highlight, variant }) => {
  const colorClass = highlight
    ? 'bg-primary-50 border-primary-200'
    : variant === 'danger'
    ? 'bg-red-50 border-red-200'
    : 'bg-gray-50 border-gray-200';

  return (
    <div className={`p-4 rounded-lg border ${colorClass}`}>
      <Flex align="center" gap={2} className="mb-2">
        {icon && <span className="text-gray-500">{icon}</span>}
        <Text size="sm" color="muted">
          {label}
        </Text>
      </Flex>
      <Text weight="semibold" size="lg">
        {value}
      </Text>
    </div>
  );
};

const DocumentItem = ({ document }) => (
  <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
    <Flex align="center" gap={3}>
      <Icons.File className="text-gray-500" />
      <div>
        <Text weight="medium">{document.name}</Text>
        <Text size="sm" color="muted">
          {document.type}
        </Text>
      </div>
    </Flex>
    <Button variant="ghost" size="sm">
      <Icons.Download className="text-gray-500" />
    </Button>
  </div>
);

export default EmployeeProfile;