import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Search, Edit2, Trash2, Home, User, DollarSign, Calendar } from 'lucide-react';

interface Unit {
  id: string;
  property_id: string;
  unit_number: string;
  rent_amount: number;
  is_occupied: boolean;
  tenant_name: string;
  tenant_contact: string;
  tenant_email: string;
  lease_start_date: string | null;
  lease_end_date: string | null;
  notes: string;
}

interface Property {
  id: string;
  name: string;
}

export default function Units() {
  const { isAdmin } = useAuth();
  const [units, setUnits] = useState<Unit[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProperty, setFilterProperty] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    property_id: '',
    unit_number: '',
    rent_amount: 0,
    is_occupied: false,
    tenant_name: '',
    tenant_contact: '',
    tenant_email: '',
    lease_start_date: '',
    lease_end_date: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [unitsRes, propertiesRes] = await Promise.all([
        supabase
          .from('units')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('properties')
          .select('id, name')
          .order('name')
      ]);

      if (unitsRes.error) throw unitsRes.error;
      if (propertiesRes.error) throw propertiesRes.error;

      setUnits(unitsRes.data || []);
      setProperties(propertiesRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUnit) {
        const { error } = await supabase
          .from('units')
          .update({ ...formData, updated_at: new Date().toISOString() })
          .eq('id', editingUnit.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('units')
          .insert(formData);
        if (error) throw error;
      }
      setShowModal(false);
      setEditingUnit(null);
      resetForm();
      loadData();
    } catch (error: any) {
      console.error('Error saving unit:', error);
      alert(error.message || 'Failed to save unit');
    }
  };

  const handleEdit = (unit: Unit) => {
    setEditingUnit(unit);
    setFormData({
      property_id: unit.property_id,
      unit_number: unit.unit_number,
      rent_amount: unit.rent_amount,
      is_occupied: unit.is_occupied,
      tenant_name: unit.tenant_name,
      tenant_contact: unit.tenant_contact,
      tenant_email: unit.tenant_email,
      lease_start_date: unit.lease_start_date || '',
      lease_end_date: unit.lease_end_date || '',
      notes: unit.notes
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this unit?')) {
      return;
    }
    try {
      const { error } = await supabase
        .from('units')
        .delete()
        .eq('id', id);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting unit:', error);
      alert('Failed to delete unit');
    }
  };

  const resetForm = () => {
    setFormData({
      property_id: '',
      unit_number: '',
      rent_amount: 0,
      is_occupied: false,
      tenant_name: '',
      tenant_contact: '',
      tenant_email: '',
      lease_start_date: '',
      lease_end_date: '',
      notes: ''
    });
  };

  const getPropertyName = (propertyId: string) => {
    return properties.find(p => p.id === propertyId)?.name || 'Unknown';
  };

  const filteredUnits = units.filter(unit => {
    const matchesSearch =
      unit.unit_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.tenant_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProperty = filterProperty === 'all' || unit.property_id === filterProperty;
    const matchesStatus = filterStatus === 'all' ||
      (filterStatus === 'occupied' && unit.is_occupied) ||
      (filterStatus === 'vacant' && !unit.is_occupied);
    return matchesSearch && matchesProperty && matchesStatus;
  });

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
          <h1 className="text-3xl font-bold text-slate-900">Units & Tenants</h1>
          <p className="text-slate-600 mt-2">Manage rental units and tenant information</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingUnit(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-lg hover:bg-slate-800 transition"
        >
          <Plus className="w-5 h-5" />
          Add Unit
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Search className="w-5 h-5" />
            <input
              type="text"
              placeholder="Search units or tenants..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-slate-900"
            />
          </div>
          <select
            value={filterProperty}
            onChange={(e) => setFilterProperty(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg outline-none"
          >
            <option value="all">All Properties</option>
            {properties.map(property => (
              <option key={property.id} value={property.id}>{property.name}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg outline-none"
          >
            <option value="all">All Status</option>
            <option value="occupied">Occupied</option>
            <option value="vacant">Vacant</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUnits.map((unit) => (
          <div key={unit.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-lg ${unit.is_occupied ? 'bg-green-100' : 'bg-orange-100'}`}>
                  <Home className={`w-6 h-6 ${unit.is_occupied ? 'text-green-600' : 'text-orange-600'}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Unit {unit.unit_number}</h3>
                  <p className="text-sm text-slate-500">{getPropertyName(unit.property_id)}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(unit)}
                  className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(unit.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-sm text-slate-600">Rent Amount</span>
                <span className="font-semibold text-slate-900">${unit.rent_amount.toLocaleString()}</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-sm text-slate-600">Status</span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  unit.is_occupied
                    ? 'bg-green-100 text-green-700'
                    : 'bg-orange-100 text-orange-700'
                }`}>
                  {unit.is_occupied ? 'Occupied' : 'Vacant'}
                </span>
              </div>

              {unit.is_occupied && unit.tenant_name && (
                <>
                  <div className="pt-2">
                    <div className="flex items-center gap-2 text-sm mb-1">
                      <User className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-900 font-medium">{unit.tenant_name}</span>
                    </div>
                    {unit.tenant_contact && (
                      <p className="text-sm text-slate-600 ml-6">{unit.tenant_contact}</p>
                    )}
                    {unit.tenant_email && (
                      <p className="text-sm text-slate-600 ml-6">{unit.tenant_email}</p>
                    )}
                  </div>
                  {unit.lease_end_date && (
                    <div className="flex items-center gap-2 text-sm text-slate-600 pt-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>Lease ends: {new Date(unit.lease_end_date).toLocaleDateString()}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredUnits.length === 0 && (
        <div className="text-center py-12">
          <Home className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">No units found</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">
                {editingUnit ? 'Edit Unit' : 'Add New Unit'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Property
                  </label>
                  <select
                    required
                    value={formData.property_id}
                    onChange={(e) => setFormData({ ...formData, property_id: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  >
                    <option value="">Select Property</option>
                    {properties.map(property => (
                      <option key={property.id} value={property.id}>{property.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Unit Number
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.unit_number}
                    onChange={(e) => setFormData({ ...formData, unit_number: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Rent Amount
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.rent_amount}
                    onChange={(e) => setFormData({ ...formData, rent_amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Occupancy Status
                  </label>
                  <select
                    value={formData.is_occupied ? 'true' : 'false'}
                    onChange={(e) => setFormData({ ...formData, is_occupied: e.target.value === 'true' })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  >
                    <option value="false">Vacant</option>
                    <option value="true">Occupied</option>
                  </select>
                </div>
              </div>

              {formData.is_occupied && (
                <>
                  <div className="border-t border-slate-200 pt-4">
                    <h3 className="font-semibold text-slate-900 mb-4">Tenant Information</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Tenant Name
                        </label>
                        <input
                          type="text"
                          value={formData.tenant_name}
                          onChange={(e) => setFormData({ ...formData, tenant_name: e.target.value })}
                          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Tenant Contact
                          </label>
                          <input
                            type="text"
                            value={formData.tenant_contact}
                            onChange={(e) => setFormData({ ...formData, tenant_contact: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Tenant Email
                          </label>
                          <input
                            type="email"
                            value={formData.tenant_email}
                            onChange={(e) => setFormData({ ...formData, tenant_email: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Lease Start Date
                          </label>
                          <input
                            type="date"
                            value={formData.lease_start_date}
                            onChange={(e) => setFormData({ ...formData, lease_start_date: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Lease End Date
                          </label>
                          <input
                            type="date"
                            value={formData.lease_end_date}
                            onChange={(e) => setFormData({ ...formData, lease_end_date: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingUnit(null);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                >
                  {editingUnit ? 'Update Unit' : 'Add Unit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
