export const PRIORITIES = [
    { value: 'P1', label: 'Critical (P1)', color: 'bg-red-100 text-red-800' },
    { value: 'P2', label: 'High (P2)', color: 'bg-orange-100 text-orange-800' },
    { value: 'P3', label: 'Medium (P3)', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'P4', label: 'Low (P4)', color: 'bg-blue-100 text-blue-800' },
  ];
  
  export const STATUSES = [
    'new',
    'under-review',
    'assigned',
    'in-progress',
    'resolved',
    'pending-confirmation',
    'closed'
  ];
  
  export const FREQUENCIES = ['once', 'sometimes', 'everytime'];
  export const AFFECTED_USERS = ['one', 'multiple', 'department', 'company', 'external'];
  export const ASSIGNED_TEAMS = ['infrastructure', 'software-dev', 'database', 'security', 'network', 'business-apps'];
  
  export const STATUS_COLORS = {
    'new': 'bg-blue-100 text-blue-800',
    'under-review': 'bg-purple-100 text-purple-800',
    'assigned': 'bg-indigo-100 text-indigo-800',
    'in-progress': 'bg-yellow-100 text-yellow-800',
    'resolved': 'bg-green-100 text-green-800',
    'pending-confirmation': 'bg-orange-100 text-orange-800',
    'closed': 'bg-gray-100 text-gray-800',
  };