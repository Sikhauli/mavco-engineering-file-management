import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Shield, Bell, Download, RefreshCw, Save, CheckCircle } from 'lucide-react';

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

const TicketSettings = ({ currentUser, onExport }) => {
  const [localSettings, setLocalSettings] = useState({
    notifications: { 
      email: true, 
      push: true, 
      sms: false, 
      newTicket: true, 
      statusUpdate: true, 
      escalation: true, 
      resolution: true 
    },
    autoActions: { 
      autoAssign: false, 
      autoEscalate: true, 
      autoClose: false, 
      escalationTimeout: 24 
    },
    privacy: { 
      showReporter: true, 
      showDepartment: true, 
      showLocation: false 
    },
    export: { 
      format: 'csv', 
      includeComments: true, 
      includeHistory: true 
    }
  });

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1200));
    setSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const SettingSection = ({ title, icon: Icon, children }) => (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm mb-4">
      <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
        <Icon className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> {title}
      </h3>
      {children}
    </div>
  );

  const ToggleSwitch = ({ checked, onChange, label }) => (
    <label className="flex items-center justify-between gap-3 cursor-pointer py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-xs text-slate-600">{label}</span>
      <div className="relative w-9 h-5 flex-shrink-0">
        <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
        <div 
          className={`absolute inset-0 rounded-full transition-colors duration-150 ${
            checked ? 'bg-emerald-600' : 'bg-slate-200'
          }`}
        >
          <div 
            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-150 ${
              checked ? 'translate-x-4' : 'translate-x-0'
            }`} 
          />
        </div>
      </div>
    </label>
  );

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants} className="max-w-3xl">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-sm text-slate-800">Ticket system settings</h3>
        <button 
          onClick={handleSave} 
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white font-medium shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition-all disabled:opacity-40 text-xxs"
        >
          {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.8} />
            : saveSuccess ? <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.8} />
            : <Save className="w-3.5 h-3.5" strokeWidth={1.8} />}
          {saving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save settings'}
        </button>
      </div>

      <SettingSection title="Notification preferences" icon={Bell}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          <ToggleSwitch 
            checked={localSettings.notifications.email}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              notifications: { ...prev.notifications, email: !prev.notifications.email } 
            }))}
            label="Email notifications" 
          />
          <ToggleSwitch 
            checked={localSettings.notifications.push}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              notifications: { ...prev.notifications, push: !prev.notifications.push } 
            }))}
            label="Push notifications" 
          />
          <ToggleSwitch 
            checked={localSettings.notifications.sms}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              notifications: { ...prev.notifications, sms: !prev.notifications.sms } 
            }))}
            label="SMS notifications" 
          />
          <ToggleSwitch 
            checked={localSettings.notifications.newTicket}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              notifications: { ...prev.notifications, newTicket: !prev.notifications.newTicket } 
            }))}
            label="New ticket alerts" 
          />
          <ToggleSwitch 
            checked={localSettings.notifications.statusUpdate}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              notifications: { ...prev.notifications, statusUpdate: !prev.notifications.statusUpdate } 
            }))}
            label="Status update alerts" 
          />
          <ToggleSwitch 
            checked={localSettings.notifications.escalation}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              notifications: { ...prev.notifications, escalation: !prev.notifications.escalation } 
            }))}
            label="Escalation alerts" 
          />
        </div>
      </SettingSection>

      <SettingSection title="Automated actions" icon={Settings}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          <ToggleSwitch 
            checked={localSettings.autoActions.autoAssign}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              autoActions: { ...prev.autoActions, autoAssign: !prev.autoActions.autoAssign } 
            }))}
            label="Auto assign tickets" 
          />
          <ToggleSwitch 
            checked={localSettings.autoActions.autoEscalate}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              autoActions: { ...prev.autoActions, autoEscalate: !prev.autoActions.autoEscalate } 
            }))}
            label="Auto escalate stale tickets" 
          />
          <ToggleSwitch 
            checked={localSettings.autoActions.autoClose}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              autoActions: { ...prev.autoActions, autoClose: !prev.autoActions.autoClose } 
            }))}
            label="Auto close resolved tickets" 
          />
          <div className="py-2.5">
            <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Escalation timeout (hours)</label>
            <input 
              type="number" 
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white"
              value={localSettings.autoActions.escalationTimeout}
              onChange={e => setLocalSettings(prev => ({ 
                ...prev, 
                autoActions: { ...prev.autoActions, escalationTimeout: parseInt(e.target.value) || 24 } 
              }))} 
            />
          </div>
        </div>
      </SettingSection>

      <SettingSection title="Privacy & visibility" icon={Shield}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          <ToggleSwitch 
            checked={localSettings.privacy.showReporter}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              privacy: { ...prev.privacy, showReporter: !prev.privacy.showReporter } 
            }))}
            label="Show reporter information" 
          />
          <ToggleSwitch 
            checked={localSettings.privacy.showDepartment}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              privacy: { ...prev.privacy, showDepartment: !prev.privacy.showDepartment } 
            }))}
            label="Show department" 
          />
          <ToggleSwitch 
            checked={localSettings.privacy.showLocation}
            onChange={() => setLocalSettings(prev => ({ 
              ...prev, 
              privacy: { ...prev.privacy, showLocation: !prev.privacy.showLocation } 
            }))}
            label="Show location" 
          />
        </div>
      </SettingSection>

      <SettingSection title="Export configuration" icon={Download}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
          <div>
            <label className="block mb-1.5 text-xxs text-slate-400 font-medium uppercase tracking-wider">Export format</label>
            <select 
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white cursor-pointer"
              value={localSettings.export.format}
              onChange={e => setLocalSettings(prev => ({ 
                ...prev, 
                export: { ...prev.export, format: e.target.value } 
              }))}
            >
              <option value="csv">CSV</option>
              <option value="excel">Excel</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
          <div className="flex items-end">
            <ToggleSwitch 
              checked={localSettings.export.includeComments}
              onChange={() => setLocalSettings(prev => ({ 
                ...prev, 
                export: { ...prev.export, includeComments: !prev.export.includeComments } 
              }))}
              label="Include comments" 
            />
          </div>
          <div>
            <ToggleSwitch 
              checked={localSettings.export.includeHistory}
              onChange={() => setLocalSettings(prev => ({ 
                ...prev, 
                export: { ...prev.export, includeHistory: !prev.export.includeHistory } 
              }))}
              label="Include history" 
            />
          </div>
          <div className="flex items-end">
            <button 
              onClick={onExport} 
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xxs font-medium bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.8} /> Export now
            </button>
          </div>
        </div>
      </SettingSection>

      {/* System Info */}
      <motion.div variants={itemVariants} className="bg-slate-50 rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xxs text-slate-400">
          <div className="flex items-center gap-3 flex-wrap">
            <span>Version 2.1.0</span>
            <span className="text-slate-300">•</span>
            <span>Updated {new Date().toLocaleDateString()}</span>
            <span className="text-slate-300">•</span>
            <span>User: {currentUser?.firstName || 'Admin'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>System operational</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default TicketSettings;