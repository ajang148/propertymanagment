import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Download, TrendingUp, DollarSign, Calendar, FileText } from 'lucide-react';

interface ReportData {
  totalRevenue: number;
  monthlyRevenue: { month: string; revenue: number }[];
  paymentsByMethod: { method: string; count: number; total: number }[];
  propertyPerformance: { property: string; revenue: number; units: number }[];
  occupancyRate: number;
}

export default function Reports() {
  const [reportData, setReportData] = useState<ReportData>({
    totalRevenue: 0,
    monthlyRevenue: [],
    paymentsByMethod: [],
    propertyPerformance: [],
    occupancyRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadReportData();
  }, [dateRange]);

  const loadReportData = async () => {
    try {
      const [paymentsRes, unitsRes, propertiesRes] = await Promise.all([
        supabase
          .from('payments')
          .select('*')
          .gte('payment_date', dateRange.start)
          .lte('payment_date', dateRange.end)
          .eq('payment_status', 'paid'),
        supabase.from('units').select('*'),
        supabase.from('properties').select('*')
      ]);

      const payments = paymentsRes.data || [];
      const units = unitsRes.data || [];
      const properties = propertiesRes.data || [];

      const totalRevenue = payments.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

      const monthlyMap = new Map<string, number>();
      payments.forEach(p => {
        const month = new Date(p.payment_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        monthlyMap.set(month, (monthlyMap.get(month) || 0) + parseFloat(p.amount.toString()));
      });
      const monthlyRevenue = Array.from(monthlyMap.entries())
        .map(([month, revenue]) => ({ month, revenue }))
        .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

      const methodMap = new Map<string, { count: number; total: number }>();
      payments.forEach(p => {
        const existing = methodMap.get(p.payment_method) || { count: 0, total: 0 };
        methodMap.set(p.payment_method, {
          count: existing.count + 1,
          total: existing.total + parseFloat(p.amount.toString())
        });
      });
      const paymentsByMethod = Array.from(methodMap.entries())
        .map(([method, data]) => ({ method, ...data }));

      const propertyMap = new Map<string, { revenue: number; units: number }>();
      payments.forEach(p => {
        const property = properties.find(prop => prop.id === p.property_id);
        if (property) {
          const existing = propertyMap.get(property.name) || { revenue: 0, units: 0 };
          propertyMap.set(property.name, {
            revenue: existing.revenue + parseFloat(p.amount.toString()),
            units: existing.units
          });
        }
      });
      properties.forEach(p => {
        const propertyUnits = units.filter(u => u.property_id === p.id).length;
        const existing = propertyMap.get(p.name) || { revenue: 0, units: 0 };
        propertyMap.set(p.name, { ...existing, units: propertyUnits });
      });
      const propertyPerformance = Array.from(propertyMap.entries())
        .map(([property, data]) => ({ property, ...data }));

      const occupiedUnits = units.filter(u => u.is_occupied).length;
      const occupancyRate = units.length > 0 ? (occupiedUnits / units.length) * 100 : 0;

      setReportData({
        totalRevenue,
        monthlyRevenue,
        paymentsByMethod,
        propertyPerformance,
        occupancyRate
      });
    } catch (error) {
      console.error('Error loading report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    const reportText = `
PROPERTY MANAGEMENT SYSTEM - FINANCIAL REPORT
Date Range: ${new Date(dateRange.start).toLocaleDateString()} - ${new Date(dateRange.end).toLocaleDateString()}
Generated: ${new Date().toLocaleString()}

===============================================

SUMMARY
Total Revenue: $${reportData.totalRevenue.toLocaleString()}
Occupancy Rate: ${reportData.occupancyRate.toFixed(1)}%

MONTHLY REVENUE
${reportData.monthlyRevenue.map(m => `${m.month}: $${m.revenue.toLocaleString()}`).join('\n')}

PAYMENT METHODS
${reportData.paymentsByMethod.map(p => `${p.method.replace('_', ' ').toUpperCase()}: ${p.count} payments, $${p.total.toLocaleString()}`).join('\n')}

PROPERTY PERFORMANCE
${reportData.propertyPerformance.map(p => `${p.property}: $${p.revenue.toLocaleString()} (${p.units} units)`).join('\n')}

===============================================
    `;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PMS-Report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-600 mt-2">Financial insights and performance metrics</p>
        </div>
        <button
          onClick={exportReport}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-lg hover:bg-slate-800 transition"
        >
          <Download className="w-5 h-5" />
          Export Report
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-900 mb-4">Date Range</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Total Revenue</p>
              <p className="text-2xl font-bold text-slate-900">${reportData.totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Occupancy Rate</p>
              <p className="text-2xl font-bold text-slate-900">{reportData.occupancyRate.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Monthly Revenue</h3>
          <div className="space-y-3">
            {reportData.monthlyRevenue.map((item) => (
              <div key={item.month} className="flex items-center justify-between">
                <span className="text-slate-600">{item.month}</span>
                <span className="font-semibold text-slate-900">${item.revenue.toLocaleString()}</span>
              </div>
            ))}
            {reportData.monthlyRevenue.length === 0 && (
              <p className="text-slate-500 text-center py-4">No revenue data for selected period</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Payment Methods</h3>
          <div className="space-y-3">
            {reportData.paymentsByMethod.map((item) => (
              <div key={item.method} className="flex items-center justify-between">
                <div>
                  <p className="text-slate-900 font-medium capitalize">{item.method.replace('_', ' ')}</p>
                  <p className="text-sm text-slate-500">{item.count} payments</p>
                </div>
                <span className="font-semibold text-slate-900">${item.total.toLocaleString()}</span>
              </div>
            ))}
            {reportData.paymentsByMethod.length === 0 && (
              <p className="text-slate-500 text-center py-4">No payment data available</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Property Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-slate-200">
              <tr>
                <th className="text-left py-3 text-sm font-medium text-slate-600">Property</th>
                <th className="text-right py-3 text-sm font-medium text-slate-600">Revenue</th>
                <th className="text-right py-3 text-sm font-medium text-slate-600">Units</th>
                <th className="text-right py-3 text-sm font-medium text-slate-600">Avg per Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportData.propertyPerformance.map((item) => (
                <tr key={item.property}>
                  <td className="py-3 text-slate-900">{item.property}</td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    ${item.revenue.toLocaleString()}
                  </td>
                  <td className="py-3 text-right text-slate-600">{item.units}</td>
                  <td className="py-3 text-right text-slate-600">
                    ${item.units > 0 ? (item.revenue / item.units).toLocaleString() : '0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {reportData.propertyPerformance.length === 0 && (
            <p className="text-slate-500 text-center py-8">No property data available</p>
          )}
        </div>
      </div>
    </div>
  );
}
