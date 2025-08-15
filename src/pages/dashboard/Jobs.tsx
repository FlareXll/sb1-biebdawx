import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, TruckIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/auth';
import { supabase } from '../../lib/supabase';
import Button from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

interface Job {
  id: string;
  cargo: string;
  origin_city: string;
  destination_city: string;
  distance: number;
  delivery_time: string;
  fuel_used?: number;
  damage_percentage: number;
  screenshot_url?: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const { user } = useAuthStore();

  useEffect(() => {
    if (user) {
      loadJobs();
    }
  }, [user, filter]);

  const loadJobs = async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('jobs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const stats = {
    total: jobs.length,
    pending: jobs.filter(j => j.status === 'pending').length,
    approved: jobs.filter(j => j.status === 'approved').length,
    rejected: jobs.filter(j => j.status === 'rejected').length,
    totalDistance: jobs.filter(j => j.status === 'approved').reduce((sum, j) => sum + j.distance, 0),
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Jobs</h1>
            <p className="mt-2 text-gray-600">Track and manage your delivery history</p>
          </div>
          <Link to="/dashboard/jobs/new">
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              Log New Job
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Jobs</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
              <div className="text-sm text-gray-600">Approved</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
              <div className="text-sm text-gray-600">Rejected</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {stats.totalDistance.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Miles Driven</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex space-x-2">
            {[
              { value: 'all', label: 'All Jobs' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ].map((filterOption) => (
              <Button
                key={filterOption.value}
                variant={filter === filterOption.value ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setFilter(filterOption.value as any)}
              >
                {filterOption.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Jobs List */}
        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <TruckIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {filter === 'all' ? 'No Jobs Yet' : `No ${filter} Jobs`}
                </h3>
                <p className="text-gray-600 mb-4">
                  {filter === 'all' 
                    ? "You haven't logged any jobs yet. Start by logging your first delivery!"
                    : `You don't have any ${filter} jobs.`
                  }
                </p>
                {filter === 'all' && (
                  <Link to="/dashboard/jobs/new">
                    <Button>Log Your First Job</Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <Card key={job.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {job.cargo}
                        </h3>
                        {getStatusBadge(job.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Route:</span>
                          <div className="text-gray-600">
                            {job.origin_city} → {job.destination_city}
                          </div>
                        </div>
                        
                        <div>
                          <span className="font-medium text-gray-700">Distance:</span>
                          <div className="text-gray-600">{job.distance.toLocaleString()} miles</div>
                        </div>
                        
                        <div>
                          <span className="font-medium text-gray-700">Damage:</span>
                          <div className="text-gray-600">{job.damage_percentage}%</div>
                        </div>
                        
                        <div>
                          <span className="font-medium text-gray-700">Delivered:</span>
                          <div className="text-gray-600">
                            {new Date(job.delivery_time).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      {job.fuel_used && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium text-gray-700">Fuel Used:</span>
                          <span className="text-gray-600 ml-2">{job.fuel_used}%</span>
                        </div>
                      )}

                      {job.notes && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium text-gray-700">Notes:</span>
                          <p className="text-gray-600 mt-1">{job.notes}</p>
                        </div>
                      )}

                      <div className="mt-3 text-xs text-gray-500">
                        Submitted: {new Date(job.created_at).toLocaleDateString()} at{' '}
                        {new Date(job.created_at).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                        {job.reviewed_at && (
                          <span className="ml-4">
                            Reviewed: {new Date(job.reviewed_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {job.screenshot_url && (
                      <div className="ml-6">
                        <img
                          src={job.screenshot_url}
                          alt="Delivery screenshot"
                          className="w-24 h-16 object-cover rounded-lg border"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}