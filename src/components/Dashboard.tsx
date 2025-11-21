import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  Building2,
  Home,
  DollarSign,
  Users,
  TrendingUp,
  Calendar,
  AlertCircle
} from 'lucide-react';

interface DashboardStats {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  totalRevenue: number;
  pendingPayments: number;
  recentPayments: any[];
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalProperties: 0,
    totalUnits: 0,
    occupiedUnits: 0,
    vacantUnits: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    recentPayments: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [propertiesRes, unitsRes, paymentsRes] = await Promise.all([
        supabase.from('properties').select('*'),
        supabase.from('units').select('*'),
        supabase
          .from('payments')
          .select('*, units(unit_number, property_id), properties(name)')
          .order('created_at', { ascending: false })
          .limit(5)
      ]);

      const properties = propertiesRes.data || [];
      const units = unitsRes.data || [];
      const payments = paymentsRes.data || [];

      const currentMonth = new Date().toISOString().slice(0, 7);
      const monthlyPayments = payments.filter(p =>
        p.payment_date.startsWith(currentMonth) && p.payment_status === 'paid'
      );

      const totalRevenue = monthlyPayments.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);
      const pendingCount = units.filter(u => u.is_occupied).length -
        payments.filter(p => p.payment_status === 'paid' && p.payment_date.startsWith(currentMonth)).length;

      setStats({
        totalProperties: properties.length,
        totalUnits: units.length,
        occupiedUnits: units.filter(u => u.is_occupied).length,
        vacantUnits: units.filter(u => !u.is_occupied).length,
        totalRevenue,
        pendingPayments: Math.max(0, pendingCount),
        recentPayments: payments
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  const StatCard = ({ icon: Icon, label, value, color, subtext }: any) => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm font-medium text-slate-600">{label}</p>
        {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
      </div>
    </div>
  );

  const occupancyRate = stats.totalUnits > 0
    ? ((stats.occupiedUnits / stats.totalUnits) * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-2">Welcome back, {profile?.full_name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Building2}
          label="Total Properties"
          value={stats.totalProperties}
          color="bg-slate-900"
        />
        <StatCard
          icon={Home}
          label="Total Units"
          value={stats.totalUnits}
          subtext={`${occupancyRate}% occupied`}
          color="bg-blue-600"
        />
        <StatCard
          icon={DollarSign}
          label="Revenue This Month"
          value={`$${stats.totalRevenue.toLocaleString()}`}
          color="bg-green-600"
        />
        <StatCard
          icon={AlertCircle}
          label="Pending Payments"
          value={stats.pendingPayments}
          color="bg-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Occupancy Overview</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Occupied Units</span>
              <span className="font-semibold text-green-600">{stats.occupiedUnits}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5">
              <div
                className="bg-green-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${occupancyRate}%` }}
              ></div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Vacant Units</span>
              <span className="font-semibold text-orange-600">{stats.vacantUnits}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Payments</h3>
          <div className="space-y-3">
            {stats.recentPayments.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No recent payments</p>
            ) : (
              stats.recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">
                        {payment.properties?.name} - Unit {payment.units?.unit_number}
                      </p>
                      <p className="text-sm text-slate-500">{payment.payment_period}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">${parseFloat(payment.amount).toLocaleString()}</p>
                    <p className="text-xs text-slate-500">{new Date(payment.payment_date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
