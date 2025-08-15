import React, { useEffect, useState } from 'react';
import { CheckIcon, XMarkIcon, EyeIcon } from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

interface Job {
  id: string;
  user_id: string;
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
  profiles: {
    display_name?: string;
  };
}

export default function AdminJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const { user } = useAuthStore();

  useEffect(() => {
    loadJobs();
  }, [filter]);

  const loadJobs = async () => {
    try {
      let query = supabase
        .from('jobs')
        .select(`
          *,
          profiles (display_name)
        `)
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

  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
    setDetailModalOpen(true);
  };

  const handleReviewJob = async (jobId: string, status: 'approved' | 'rejected') => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('jobs')
        .update({
          status,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', jobId);

      if (error) throw error;

      setDetailModalOpen(false);
      setSelectedJob(null);
      await loadJobs();
    } catch (error) {
      console.error('Error reviewing job:', error);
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Job Management</h1>
        <p className="mt-2 text-gray-600">Review and approve driver job submissions</p>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex space-x-2">
          {[
            { value: 'pending', label: 'Pending' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'all', label: 'All' },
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
      <Card>
        <CardHeader>
          <CardTitle>Jobs ({jobs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No jobs found for the selected filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div key={job.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{job.cargo}</h3>
                        {getStatusBadge(job.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <span className="font-medium text-gray-700">Driver:</span>
                          <div className="text-gray-600">{job.profiles.display_name || 'Unknown'}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Route:</span>
                          <div className="text-gray-600">{job.origin_city} → {job.destination_city}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Distance:</span>
                          <div className="text-gray-600">{job.distance.toLocaleString()} miles</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Damage:</span>
                          <div className="text-gray-600">{job.damage_percentage}%</div>
                        </div>
                      </div>

                      <div className="text-xs text-gray-500">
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

                    <div className="flex items-center space-x-2 ml-4">
                      {job.screenshot_url && (
                        <img
                          src={job.screenshot_url}
                          alt="Job screenshot"
                          className="w-16 h-10 object-cover rounded border"
                        />
                      )}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewJob(job)}
                      >
                        <EyeIcon className="w-4 h-4" />
                      </Button>
                      
                      {job.status === 'pending' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReviewJob(job.id, 'approved')}
                          >
                            <CheckIcon className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleReviewJob(job.id, 'rejected')}
                          >
                            <XMarkIcon className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Job Detail Modal */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="Job Details"
        maxWidth="2xl"
      >
        {selectedJob && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Job Information</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Driver:</span>
                    <span className="ml-2">{selectedJob.profiles.display_name}</span>
                  </div>
                  <div>
                    <span className="font-medium">Cargo:</span>
                    <span className="ml-2">{selectedJob.cargo}</span>
                  </div>
                  <div>
                    <span className="font-medium">Route:</span>
                    <span className="ml-2">{selectedJob.origin_city} → {selectedJob.destination_city}</span>
                  </div>
                  <div>
                    <span className="font-medium">Distance:</span>
                    <span className="ml-2">{selectedJob.distance.toLocaleString()} miles</span>
                  </div>
                  <div>
                    <span className="font-medium">Delivery Time:</span>
                    <span className="ml-2">{new Date(selectedJob.delivery_time).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-3">Performance</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Damage:</span>
                    <span className="ml-2">{selectedJob.damage_percentage}%</span>
                  </div>
                  {selectedJob.fuel_used && (
                    <div>
                      <span className="font-medium">Fuel Used:</span>
                      <span className="ml-2">{selectedJob.fuel_used}%</span>
                    </div>
                  )}
                  <div>
                    <span className="font-medium">Status:</span>
                    <span className="ml-2">{getStatusBadge(selectedJob.status)}</span>
                  </div>
                  <div>
                    <span className="font-medium">Submitted:</span>
                    <span className="ml-2">{new Date(selectedJob.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {selectedJob.notes && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Driver Notes</h3>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  {selectedJob.notes}
                </p>
              </div>
            )}

            {selectedJob.screenshot_url && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Delivery Screenshot</h3>
                <img
                  src={selectedJob.screenshot_url}
                  alt="Delivery screenshot"
                  className="max-w-full h-auto rounded-lg border"
                />
              </div>
            )}

            {selectedJob.status === 'pending' && (
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button
                  variant="danger"
                  onClick={() => handleReviewJob(selectedJob.id, 'rejected')}
                >
                  <XMarkIcon className="w-4 h-4 mr-2" />
                  Reject Job
                </Button>
                <Button
                  onClick={() => handleReviewJob(selectedJob.id, 'approved')}
                >
                  <CheckIcon className="w-4 h-4 mr-2" />
                  Approve Job
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}