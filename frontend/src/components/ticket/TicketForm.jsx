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
    issue: { description: '', whatHappened: '', expectedOutcome: '', actualOutcome: '' },
    systemInfo: { application: '', module: '', deviceType: '', operatingSystem: '', browser: '', version: '' },
    dateTime: new Date().toISOString().split('T')[0],
    stepsToReproduce: [''],
    frequency: 'once',
    businessImpact: '',
    affectedUsers: 'one',
    priority: 'P3',
    attachments: [],
  });

  const [errors, setErrors] = useState({});

  const handleChange = (section, field, value) => {
    setFormData(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleDirectChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleStepChange = (index, value) => {
    const newSteps = [...formData.stepsToReproduce];
    newSteps[index] = value;
    setFormData(prev => ({ ...prev, stepsToReproduce: newSteps }));
  };

  const addStep = () => setFormData(prev => ({ ...prev, stepsToReproduce: [...prev.stepsToReproduce, ''] }));
  const removeStep = (index) => {
    if (formData.stepsToReproduce.length > 1) {
      setFormData(prev => ({ ...prev, stepsToReproduce: prev.stepsToReproduce.filter((_, i) => i !== index) }));
    }
  };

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
    if (!formData.issue.whatHappened.trim()) newErrors.whatHappened = 'What happened is required';
    if (!formData.issue.expectedOutcome.trim()) newErrors.expectedOutcome = 'Expected outcome is required';
    if (!formData.issue.actualOutcome.trim()) newErrors.actualOutcome = 'Actual outcome is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ 
      ...formData, 
      stepsToReproduce: formData.stepsToReproduce.filter(s => s.trim() !== ''), 
      attachments: formData.attachments.map(f => f.name) 
    });
  };

  const inputBase = "w-full px-3 py-2 border rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white";
  const inputError = "border-red-500 focus:border-red-500 focus:ring-red-500";
  const labelStyle = "text-xxs text-slate-400 font-medium uppercase tracking-wider";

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
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <User className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Reporter information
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
                {errors[field.key] && <p className="text-xxs text-red-600 mt-1">{errors[field.key]}</p>}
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
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Issue details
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
              {errors.description && <p className="text-xxs text-red-600 mt-1">{errors.description}</p>}
            </div>
            {['whatHappened', 'expectedOutcome', 'actualOutcome'].map(field => (
              <div key={field}>
                <textarea 
                  placeholder={`${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} *`} 
                  rows="2" 
                  className={`${inputBase} resize-none ${errors[field] ? inputError : ''}`}
                  value={formData.issue[field]} 
                  onChange={e => handleChange('issue', field, e.target.value)} 
                />
                {errors[field] && <p className="text-xxs text-red-600 mt-1">{errors[field]}</p>}
              </div>
            ))}
          </div>
        </motion.div>

        {/* System Info */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <User className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> System information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              ['application', 'Application name'], ['module', 'Module / page'], ['deviceType', 'Device type'],
              ['operatingSystem', 'Operating system'], ['browser', 'Browser'], ['version', 'Version'],
            ].map(([field, placeholder]) => (
              <input 
                key={field}
                type="text" 
                placeholder={placeholder} 
                className={inputBase}
                value={formData.systemInfo[field]} 
                onChange={e => handleChange('systemInfo', field, e.target.value)} 
              />
            ))}
          </div>
        </motion.div>

        {/* Steps */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <Plus className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Steps to reproduce
          </h3>
          <div className="space-y-2">
            {formData.stepsToReproduce.map((step, index) => (
              <div key={index} className="flex gap-2">
                <span className="font-medium pt-2 min-w-[20px] text-xxs text-slate-400">{index + 1}.</span>
                <input 
                  type="text" 
                  placeholder={`Step ${index + 1}`} 
                  className={inputBase}
                  value={step} 
                  onChange={e => handleStepChange(index, e.target.value)} 
                />
                <button 
                  type="button" 
                  onClick={() => removeStep(index)}
                  className="p-2 rounded-lg text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                </button>
              </div>
            ))}
            <button 
              type="button" 
              onClick={addStep} 
              className="flex items-center gap-1 text-xxs text-slate-500 font-medium hover:text-slate-700 transition-colors"
            >
              <Plus className="w-3 h-3" strokeWidth={1.8} /> Add step
            </button>
          </div>
        </motion.div>

        {/* Attachments */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <Upload className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Attachments
          </h3>
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-emerald-400 transition-colors cursor-pointer">
            <input type="file" multiple onChange={handleFileUpload} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer block">
              <Upload className="w-6 h-6 mx-auto mb-2 text-slate-300" strokeWidth={1.5} />
              <p className="text-xs text-slate-600">Drop files here or click to upload</p>
              <p className="text-xxs text-slate-400 mt-1">PDF, PNG, JPG up to 10MB</p>
            </label>
          </div>
          {formData.attachments.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {formData.attachments.map((file, index) => (
                <div key={index} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50">
                  <FileText className="w-3 h-3 text-slate-400" strokeWidth={1.8} />
                  <span className="text-xxs text-slate-600">{file.name}</span>
                  <button 
                    type="button" 
                    onClick={() => removeFile(index)} 
                    className="text-slate-300 hover:text-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" strokeWidth={1.8} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Additional Fields */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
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
                    className={`${inputBase} cursor-pointer`}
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
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-3">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Business impact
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
            className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-medium shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition-all disabled:opacity-40 text-xs"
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