import React, { useEffect, useState } from 'react';
import { TruckIcon, UserIcon } from '@heroicons/react/24/outline';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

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

export default function Fleet() {
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFleet();
  }, []);

  const loadFleet = async () => {
    try {
      const { data, error } = await supabase
        .from('fleets')
        .select(`
          *,
          profiles:assigned_to (display_name)
        `)
        .order('truck_name');

      if (error) throw error;
      setVehicles(data || []);
    } catch (error) {
      console.error('Error loading fleet:', error);
    } finally {
      setLoading(false);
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading fleet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Our Fleet
          </h1>
          <p className="text-lg text-gray-600">
            Professional trucks maintained to the highest standards
          </p>
        </div>

        {vehicles.length === 0 ? (
          <div className="text-center py-12">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <TruckIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Vehicles Available
                </h3>
                <p className="text-gray-600">
                  Our fleet information will be available soon.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vehicles.map((vehicle) => (
              <Card key={vehicle.id} className="overflow-hidden">
                {vehicle.image_url ? (
                  <img
                    src={vehicle.image_url}
                    alt={vehicle.truck_name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                    <TruckIcon className="h-16 w-16 text-gray-400" />
                  </div>
                )}
                
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{vehicle.truck_name}</CardTitle>
                    {getStatusBadge(vehicle.status)}
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </h3>
                    <p className="text-sm text-gray-600">
                      License: {vehicle.license_plate}
                    </p>
                  </div>

                  {vehicle.assigned_to && (
                    <div className="flex items-center text-sm text-gray-600">
                      <UserIcon className="h-4 w-4 mr-2" />
                      Assigned to: {vehicle.profiles?.display_name || 'Unknown Driver'}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {vehicle.engine_type && (
                      <div>
                        <span className="font-medium">Engine:</span>
                        <div className="text-gray-600">{vehicle.engine_type}</div>
                      </div>
                    )}
                    
                    {vehicle.transmission && (
                      <div>
                        <span className="font-medium">Trans:</span>
                        <div className="text-gray-600">{vehicle.transmission}</div>
                      </div>
                    )}
                    
                    {vehicle.fuel_capacity && (
                      <div>
                        <span className="font-medium">Fuel:</span>
                        <div className="text-gray-600">{vehicle.fuel_capacity}L</div>
                      </div>
                    )}
                    
                    {vehicle.max_weight && (
                      <div>
                        <span className="font-medium">Max Weight:</span>
                        <div className="text-gray-600">{vehicle.max_weight}kg</div>
                      </div>
                    )}
                  </div>

                  {vehicle.mileage && (
                    <div className="text-sm">
                      <span className="font-medium">Mileage:</span>
                      <span className="text-gray-600 ml-2">
                        {vehicle.mileage.toLocaleString()} miles
                      </span>
                    </div>
                  )}

                  {vehicle.last_service && (
                    <div className="text-sm">
                      <span className="font-medium">Last Service:</span>
                      <span className="text-gray-600 ml-2">
                        {new Date(vehicle.last_service).toLocaleDateString()}
                      </span>
                    </div>
                  )}

                  {vehicle.notes && (
                    <div className="text-sm">
                      <span className="font-medium">Notes:</span>
                      <p className="text-gray-600 mt-1">{vehicle.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Fleet Stats */}
        {vehicles.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Fleet Statistics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-blue-600">
                    {vehicles.length}
                  </div>
                  <div className="text-sm text-gray-600">Total Vehicles</div>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-green-600">
                    {vehicles.filter(v => v.status === 'available').length}
                  </div>
                  <div className="text-sm text-gray-600">Available</div>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-blue-600">
                    {vehicles.filter(v => v.status === 'in_service').length}
                  </div>
                  <div className="text-sm text-gray-600">In Service</div>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-orange-600">
                    {vehicles.filter(v => v.status === 'maintenance').length}
                  </div>
                  <div className="text-sm text-gray-600">Maintenance</div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}