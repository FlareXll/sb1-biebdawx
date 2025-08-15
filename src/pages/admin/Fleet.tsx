import React, { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';

interface FleetVehicle {
  id: string;
  truck_name: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  vin?: string;
  engine_type?: string;
  transmission?: string;
  fuel_capacity?: number;
  max_weight?: number;
  image_url?: string;
  assigned_to?: string;
  status: 'available' | 'in_service' | 'maintenance' | 'retired';
  mileage?: number;
  last_service?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    display_name: string;
  };
}

interface User {
  id: string;
  display_name: string;
}

export default function AdminFleet() {
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingVehicle, setEditingVehicle] = useState<FleetVehicle | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load vehicles
      const { data: vehiclesData, error: vehiclesError } = await supabase
        .from('fleets')
        .select(`
          *,
          profiles:assigned_to (display_name)
        `)
        .order('truck_name');

      if (vehiclesError) throw vehiclesError;
      setVehicles(vehiclesData || []);

      // Load users for assignment dropdown
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('id, display_name')
        .in('role', ['driver', 'staff', 'admin'])
        .order('display_name');

      if (usersError) throw usersError;
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVehicle = () => {
    setEditingVehicle(null);
    setIsCreating(true);
    setModalOpen(true);
  };

  const handleEditVehicle = (vehicle: FleetVehicle) => {
    setEditingVehicle(vehicle);
    setIsCreating(false);
    setModalOpen(true);
  };

  const handleSaveVehicle = async (formData: FormData) => {
    try {
      const vehicleData = {
        truck_name: formData.get('truck_name') as string,
        make: formData.get('make') as string,
        model: formData.get('model') as string,
        year: parseInt(formData.get('year') as string),
        license_plate: formData.get('license_plate') as string,
        vin: formData.get('vin') as string || null,
        engine_type: formData.get('engine_type') as string || null,
        transmission: formData.get('transmission') as string || null,
        fuel_capacity: parseInt(formData.get('fuel_capacity') as string) || null,
        max_weight: parseInt(formData.get('max_weight') as string) || null,
        image_url: formData.get('image_url') as string || null,
        assigned_to: formData.get('assigned_to') as string || null,
        status: formData.get('status') as string,
        mileage: parseInt(formData.get('mileage') as string) || null,
        last_service: formData.get('last_service') as string || null,
        notes: formData.get('notes') as string || null,
      };

      if (isCreating) {
        const { error } = await supabase
          .from('fleets')
          .insert(vehicleData);

        if (error) throw error;
      } else if (editingVehicle) {
        const { error } = await supabase
          .from('fleets')
          .update(vehicleData)
          .eq('id', editingVehicle.id);

        if (error) throw error;
      }

      setModalOpen(false);
      setEditingVehicle(null);
      setIsCreating(false);
      await loadData();
    } catch (error) {
      console.error('Error saving vehicle:', error);
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;

    try {
      const { error } = await supabase
        .from('fleets')
        .delete()
        .eq('id', vehicleId);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      available: 'bg-green-100 text-green-800',
      in_service: 'bg-blue-100 text-blue-800',
      maintenance: 'bg-yellow-100 text-yellow-800',
      retired: 'bg-gray-100 text-gray-800',
    };
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[status as keyof typeof styles]}`}>
        {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fleet Management</h1>
          <p className="mt-2 text-gray-600">Manage company vehicles and assignments</p>
        </div>
        <Button onClick={handleCreateVehicle}>
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Vehicle
        </Button>
      </div>

      {/* Vehicles List */}
      <Card>
        <CardHeader>
          <CardTitle>Fleet Vehicles ({vehicles.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {vehicles.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No vehicles in fleet yet.</p>
              <Button onClick={handleCreateVehicle}>Add Your First Vehicle</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {vehicles.map((vehicle) => (
                <div key={vehicle.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{vehicle.truck_name}</h3>
                        {getStatusBadge(vehicle.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <span className="font-medium text-gray-700">Vehicle:</span>
                          <div className="text-gray-600">{vehicle.year} {vehicle.make} {vehicle.model}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">License:</span>
                          <div className="text-gray-600">{vehicle.license_plate}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Assigned to:</span>
                          <div className="text-gray-600">
                            {vehicle.profiles?.display_name || 'Unassigned'}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Mileage:</span>
                          <div className="text-gray-600">
                            {vehicle.mileage ? `${vehicle.mileage.toLocaleString()} mi` : 'Not recorded'}
                          </div>
                        </div>
                      </div>

                      {vehicle.notes && (
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Notes:</span> {vehicle.notes}
                        </p>
                      )}

                      <div className="text-xs text-gray-500">
                        Added: {new Date(vehicle.created_at).toLocaleDateString()}
                        {vehicle.last_service && (
                          <span className="ml-4">
                            Last Service: {new Date(vehicle.last_service).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditVehicle(vehicle)}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteVehicle(vehicle.id)}
                      >
                        <TrashIcon className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vehicle Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isCreating ? 'Add Vehicle' : 'Edit Vehicle'}
        maxWidth="2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleSaveVehicle(formData);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              name="truck_name"
              label="Truck Name"
              defaultValue={editingVehicle?.truck_name || ''}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                defaultValue={editingVehicle?.status || 'available'}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="available">Available</option>
                <option value="in_service">In Service</option>
                <option value="maintenance">Maintenance</option>
                <option value="retired">Retired</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              name="make"
              label="Make"
              defaultValue={editingVehicle?.make || ''}
              required
            />

            <Input
              name="model"
              label="Model"
              defaultValue={editingVehicle?.model || ''}
              required
            />

            <Input
              name="year"
              label="Year"
              type="number"
              defaultValue={editingVehicle?.year || ''}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              name="license_plate"
              label="License Plate"
              defaultValue={editingVehicle?.license_plate || ''}
              required
            />

            <Input
              name="vin"
              label="VIN (Optional)"
              defaultValue={editingVehicle?.vin || ''}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              name="engine_type"
              label="Engine Type"
              placeholder="e.g., Cummins X15"
              defaultValue={editingVehicle?.engine_type || ''}
            />

            <Input
              name="transmission"
              label="Transmission"
              placeholder="e.g., 18-speed manual"
              defaultValue={editingVehicle?.transmission || ''}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              name="fuel_capacity"
              label="Fuel Capacity (L)"
              type="number"
              defaultValue={editingVehicle?.fuel_capacity || ''}
            />

            <Input
              name="max_weight"
              label="Max Weight (kg)"
              type="number"
              defaultValue={editingVehicle?.max_weight || ''}
            />

            <Input
              name="mileage"
              label="Current Mileage"
              type="number"
              defaultValue={editingVehicle?.mileage || ''}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assigned Driver
              </label>
              <select
                name="assigned_to"
                defaultValue={editingVehicle?.assigned_to || ''}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.display_name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              name="last_service"
              label="Last Service Date"
              type="date"
              defaultValue={editingVehicle?.last_service || ''}
            />
          </div>

          <Input
            name="image_url"
            label="Image URL (Optional)"
            type="url"
            placeholder="https://example.com/truck-image.jpg"
            defaultValue={editingVehicle?.image_url || ''}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              rows={3}
              placeholder="Additional notes about this vehicle..."
              defaultValue={editingVehicle?.notes || ''}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isCreating ? 'Add Vehicle' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}