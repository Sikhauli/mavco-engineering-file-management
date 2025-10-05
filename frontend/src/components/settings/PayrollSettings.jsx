import { useState, useEffect } from 'react';
import { PayrollService } from '../../services/payrollService';
import { Button, Card, Switch, Slider, Select } from '../common';

export default function PayrollSettings() {
  const [settings, setSettings] = useState({
    paymentDate: '25',
    uifEnabled: true,
    overtimeRate: 1.5,
    taxYear: '2023/2024'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const taxYears = [
    { value: '2023/2024', label: '2023/2024' },
    { value: '2022/2023', label: '2022/2023' },
    { value: '2021/2022', label: '2021/2022' }
  ];

  const paymentDates = Array.from({ length: 28 }, (_, i) => ({
    value: (i + 1).toString(),
    label: `${i + 1}${getOrdinalSuffix(i + 1)}`
  }));

  function getOrdinalSuffix(n) {
    const j = n % 10, k = n % 100;
    if (j === 1 && k !== 11) return 'st';
    if (j === 2 && k !== 12) return 'nd';
    if (j === 3 && k !== 13) return 'rd';
    return 'th';
  }

  const fetchSettings = async () => {
    setLoading(true);
    try {
      // Assuming your backend returns settings in this format
      const data = await PayrollService.getPayrollSettings();
      setSettings(data);
    } catch (err) {
      setError(err.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      await PayrollService.updatePayrollSettings(settings);
      setSuccess('Settings saved successfully!');
    } catch (err) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  if (loading && !settings) return <div>Loading settings...</div>;

  return (
    <Card title="Payroll Settings">
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <div className="space-y-6">
        <div>
          <label className="block mb-2">Payment Date</label>
          <Select
            options={paymentDates}
            value={settings.paymentDate}
            onChange={(e) => setSettings({...settings, paymentDate: e.target.value})}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <label>Enable UIF Deductions</label>
          <Switch
            checked={settings.uifEnabled}
            onChange={(checked) => setSettings({...settings, uifEnabled: checked})}
          />
        </div>
        
        <div>
          <label className="block mb-2">Overtime Rate</label>
          <div className="flex items-center gap-4">
            <span>1x</span>
            <Slider
              min={1}
              max={2}
              step={0.1}
              value={settings.overtimeRate}
              onChange={(value) => setSettings({...settings, overtimeRate: value})}
            />
            <span>2x</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Current rate: {settings.overtimeRate}x normal pay
          </p>
        </div>
        
        <div>
          <label className="block mb-2">Tax Year</label>
          <Select
            options={taxYears}
            value={settings.taxYear}
            onChange={(e) => setSettings({...settings, taxYear: e.target.value})}
          />
        </div>
        
        <Button 
          onClick={saveSettings}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </Card>
  );
}