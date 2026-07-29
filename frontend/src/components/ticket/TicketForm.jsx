import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Trash2, Send, User, AlertCircle, Upload, FileText, ArrowLeft } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const TicketForm = ({ onSubmit, onCancel, loading, currentUser }) => {
  const [formData, setFormData] = useState({
    reporter: {
      fullName: currentUser?.firstName && currentUser?.lastName ? `${currentUser.firstName} ${currentUser.lastName}` : '',
      department: currentUser?.department || '',
      contactNumber: currentUser?.phone || '',
      email: currentUser?.email || '',
      location: currentUser?.location || '',
    },
    issue: { 
      description: '', 
      expectedOutcome: ''
    },
    systemInfo: { 
      application: '', 
      module: '', 
      deviceType: '', 
      operatingSystem: '', 
      browser: '', 
      version: '' 
    },
    dateTime: new Date().toISOString().split('T')[0],
    frequency: 'once',
    businessImpact: '',
    affectedUsers: 'one',
    priority: 'P3',
    attachments: [],
  });

  const [errors, setErrors] = useState({});

  // Application options
  const applicationOptions = [
    'Main dashboard',
    'Document center',
    'Learner management',
    'Team management',
    'Recruitment',
    'Ticket',
    'Setting'
  ];

  // Device type options
  const deviceTypeOptions = ['Desktop', 'Laptop', 'Tablet', 'Mobile', 'Other'];

  // Operating system options
  const operatingSystemOptions = [
    'Windows 10',
    'Windows 11',
    'macOS',
    'Linux',
    'iOS',
    'Android',
    'Other'
  ];

  // Browser options
  const browserOptions = [
    'Chrome',
    'Firefox',
    'Safari',
    'Edge',
    'Opera',
    'Other'
  ];

  // Version options
  const versionOptions = ['Latest', 'Previous', 'Specific version'];

  const handleChange = (section, field, value) => {
    setFormData(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleDirectChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({ ...prev, attachments: [...prev.attachments, ...files] }));
  };

  const removeFile = (index) => setFormData(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== index) }));

  const validate = () => {
    const newErrors = {};
    if (!formData.reporter.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.reporter.department.trim()) newErrors.department = 'Department is required';
    if (!formData.reporter.contactNumber.trim()) newErrors.contactNumber = 'Contact number is required';
    if (!formData.reporter.email.trim()) newErrors.email = 'Email is required';
    if (!formData.issue.description.trim()) newErrors.description = 'Description is required';
    if (!formData.issue.expectedOutcome.trim()) newErrors.expectedOutcome = 'Expected outcome is required';
    if (!formData.systemInfo.application) newErrors.application = 'Application is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ 
      ...formData, 
      attachments: formData.attachments.map(f => f.name) 
    });
  };

  // Updated input styles with nicer border colors
  const inputBase = "w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all duration-200 text-xs text-slate-700 bg-white/50 hover:bg-white hover:border-emerald-300";
  const inputError = "border-red-300 focus:border-red-400 focus:ring-red-100 hover:border-red-300";
  const labelStyle = "text-xxs text-slate-400 font-medium uppercase tracking-wider";
  const selectBase = "w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all duration-200 text-xs text-slate-700 bg-white/50 hover:bg-white hover:border-emerald-300 cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22 width%3D%2216%22 height%3D%2216%22 viewBox%3D%220 0 24 24%22 fill%3D%22none%22 stroke%3D%22%2394a3b8%22 stroke-width%3D%222%22 stroke-linecap%3D%22round%22 stroke-linejoin%3D%22round%22%3E%3Cpolyline points%3D%226 9 12 15 18 9%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_12px_center] bg-no-repeat";

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants} className="max-w-4xl">
      <motion.div variants={itemVariants} className="flex items-center gap-3 mb-5">
        <button 
          type="button" 
          onClick={onCancel} 
          className="p-2 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
        </button>
        <div>
          <h2 className="font-semibold text-slate-800 text-base">Create new support ticket</h2>
          <p className="text-xxs text-slate-400">Fill in the details below to submit a ticket</p>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Reporter */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <User className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.8} /> Reporter information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { key: 'fullName', placeholder: 'Full name *', section: 'reporter' },
              { key: 'department', placeholder: 'Department *', section: 'reporter' },
              { key: 'contactNumber', placeholder: 'Contact number *', section: 'reporter' },
              { key: 'email', placeholder: 'Email address *', section: 'reporter', type: 'email' },
            ].map(field => (
              <div key={field.key}>
                <input
                  type={field.type || 'text'}
                  placeholder={field.placeholder}
                  className={`${inputBase} ${errors[field.key] ? inputError : ''}`}
                  value={formData[field.section][field.key]}
                  onChange={e => handleChange(field.section, field.key, e.target.value)}
                />
                {errors[field.key] && <p className="text-xxs text-red-500 mt-1">{errors[field.key]}</p>}
              </div>
            ))}
            <div className="md:col-span-2">
              <input 
                type="text" 
                placeholder="Office / branch location" 
                className={inputBase}
                value={formData.reporter.location} 
                onChange={e => handleChange('reporter', 'location', e.target.value)} 
              />
            </div>
          </div>
        </motion.div>

        {/* Issue Details */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <AlertCircle className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.8} /> Issue details
          </h3>
          <div className="space-y-3">
            <div>
              <input 
                type="text" 
                placeholder="Brief description *" 
                className={`${inputBase} ${errors.description ? inputError : ''}`}
                value={formData.issue.description} 
                onChange={e => handleChange('issue', 'description', e.target.value)} 
              />
              {errors.description && <p className="text-xxs text-red-500 mt-1">{errors.description}</p>}
            </div>
            <div>
              <textarea 
                placeholder="Expected outcome *" 
                rows="2" 
                className={`${inputBase} resize-none ${errors.expectedOutcome ? inputError : ''}`}
                value={formData.issue.expectedOutcome} 
                onChange={e => handleChange('issue', 'expectedOutcome', e.target.value)} 
              />
              {errors.expectedOutcome && <p className="text-xxs text-red-500 mt-1">{errors.expectedOutcome}</p>}
            </div>
          </div>
        </motion.div>

        {/* System Info */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <User className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.8} /> System information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Application *</label>
              <select 
                className={`${selectBase} ${errors.application ? inputError : ''}`}
                value={formData.systemInfo.application} 
                onChange={e => handleChange('systemInfo', 'application', e.target.value)}
              >
                <option value="">Select application</option>
                {applicationOptions.map(app => (
                  <option key={app} value={app}>{app}</option>
                ))}
              </select>
              {errors.application && <p className="text-xxs text-red-500 mt-1">{errors.application}</p>}
            </div>
            
            <div>
              <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Module / Page</label>
              <input 
                type="text" 
                placeholder="Module / Page" 
                className={inputBase}
                value={formData.systemInfo.module} 
                onChange={e => handleChange('systemInfo', 'module', e.target.value)} 
              />
            </div>

            <div>
              <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Device Type</label>
              <select 
                className={selectBase}
                value={formData.systemInfo.deviceType} 
                onChange={e => handleChange('systemInfo', 'deviceType', e.target.value)}
              >
                <option value="">Select device type</option>
                {deviceTypeOptions.map(device => (
                  <option key={device} value={device}>{device}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Operating System</label>
              <select 
                className={selectBase}
                value={formData.systemInfo.operatingSystem} 
                onChange={e => handleChange('systemInfo', 'operatingSystem', e.target.value)}
              >
                <option value="">Select operating system</option>
                {operatingSystemOptions.map(os => (
                  <option key={os} value={os}>{os}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Browser</label>
              <select 
                className={selectBase}
                value={formData.systemInfo.browser} 
                onChange={e => handleChange('systemInfo', 'browser', e.target.value)}
              >
                <option value="">Select browser</option>
                {browserOptions.map(browser => (
                  <option key={browser} value={browser}>{browser}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Version</label>
              <select 
                className={selectBase}
                value={formData.systemInfo.version} 
                onChange={e => handleChange('systemInfo', 'version', e.target.value)}
              >
                <option value="">Select version</option>
                {versionOptions.map(version => (
                  <option key={version} value={version}>{version}</option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Attachments */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <Upload className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.8} /> Attachments
          </h3>
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-emerald-300 hover:bg-emerald-50/50 transition-all duration-200 cursor-pointer">
            <input type="file" multiple onChange={handleFileUpload} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer block">
              <Upload className="w-6 h-6 mx-auto mb-2 text-slate-300 hover:text-emerald-400 transition-colors" strokeWidth={1.5} />
              <p className="text-xs text-slate-600">Drop files here or click to upload</p>
              <p className="text-xxs text-slate-400 mt-1">PDF, PNG, JPG up to 10MB</p>
            </label>
          </div>
          {formData.attachments.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {formData.attachments.map((file, index) => (
                <div key={index} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100">
                  <FileText className="w-3 h-3 text-emerald-500" strokeWidth={1.8} />
                  <span className="text-xxs text-slate-600">{file.name}</span>
                  <button 
                    type="button" 
                    onClick={() => removeFile(index)} 
                    className="text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <X className="w-3 h-3" strokeWidth={1.8} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Additional Fields */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { label: 'Frequency *', key: 'frequency', type: 'select', options: [['once','Once'],['sometimes','Sometimes'],['everytime','Every time']] },
              { label: 'Priority *', key: 'priority', type: 'select', options: [['P1','Critical (P1)'],['P2','High (P2)'],['P3','Medium (P3)'],['P4','Low (P4)']] },
              { label: 'Affected users *', key: 'affectedUsers', type: 'select', options: [['one','One user'],['multiple','Multiple users'],['department','One department'],['company','Entire company'],['external','External customers']] },
              { label: 'Date', key: 'dateTime', type: 'date' },
            ].map(field => (
              <div key={field.key}>
                <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">{field.label}</label>
                {field.type === 'select' ? (
                  <select 
                    className={selectBase}
                    value={formData[field.key]} 
                    onChange={e => handleDirectChange(field.key, e.target.value)}
                  >
                    {field.options.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                  </select>
                ) : (
                  <input 
                    type={field.type} 
                    className={inputBase}
                    value={formData[field.key]} 
                    onChange={e => handleDirectChange(field.key, e.target.value)} 
                  />
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Business Impact */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-3">
            <AlertCircle className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.8} /> Business impact
          </h3>
          <textarea 
            placeholder="How does this issue affect work? (e.g., unable to process orders, system downtime, etc.)" 
            rows="2" 
            className={`${inputBase} resize-none`}
            value={formData.businessImpact} 
            onChange={e => handleDirectChange('businessImpact', e.target.value)} 
          />
        </motion.div>

        {/* Actions */}
        <motion.div variants={itemVariants} className="flex justify-end gap-3 pt-2">
          <button 
            type="button" 
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-all duration-200"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium shadow-sm shadow-emerald-200 hover:shadow-md hover:shadow-emerald-300 hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 disabled:opacity-40 disabled:hover:from-emerald-500 disabled:hover:to-emerald-600 text-xs"
          >
            {loading ? (
              <div className="inline-block animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
            ) : (
              <><Send className="w-3.5 h-3.5" strokeWidth={1.8} /> Create ticket</>
            )}
          </button>
        </motion.div>
      </form>
    </motion.div>
  );
};

export default TicketForm;