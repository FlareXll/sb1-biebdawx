import React, { useEffect, useState } from 'react';
import { CheckIcon, XMarkIcon, EyeIcon } from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

interface Application {
  id: string;
  user_id: string;
  preferred_division_id?: string;
  age?: number;
  experience_ats?: string;
  experience_trucking?: string;
  why_join?: string;
  availability?: string;
  additional_info?: string;
  status: 'pending' | 'reviewing' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  profiles: {
    display_name?: string;
    discord_username?: string;
  };
  divisions?: {
    name: string;
    color: string;
  };
}

export default function AdminApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewing' | 'approved' | 'rejected'>('pending');
  const { user } = useAuthStore();

  useEffect(() => {
    loadApplications();
  }, [filter]);

  const loadApplications = async () => {
    try {
      let query = supabase
        .from('applications')
        .select(`
          *,
          profiles (display_name, discord_username),
          divisions (name, color)
        `)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewApplication = (application: Application) => {
    setSelectedApplication(application);
    setReviewNotes(application.notes || '');
    setDetailModalOpen(true);
  };

  const handleReviewApplication = async (applicationId: string, status: 'approved' | 'rejected', notes: string) => {
    if (!user) return;

    try {
      // Update application status
      const { error: updateError } = await supabase
        .from('applications')
        .update({
          status,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          notes: notes || null,
        })
        .eq('id', applicationId);

      if (updateError) throw updateError;

      // If approved, update user role to driver
      if (status === 'approved') {
        const application = applications.find(app => app.id === applicationId);
        if (application) {
          const { error: roleError } = await supabase
            .from('profiles')
            .update({ 
              role: 'driver',
              division_id: application.preferred_division_id || null,
              hire_date: new Date().toISOString(),
            })
            .eq('id', application.user_id);

          if (roleError) throw roleError;

          // Send notification email
          try {
            await supabase.functions.invoke('notify-application-status', {
              body: {
                application_id: applicationId,
                status: 'approved',
                user_email: 'user@example.com', // Would get from auth
                user_name: application.profiles.display_name || 'Driver',
                notes: notes,
              },
            });
          } catch (notificationError) {
            console.warn('Failed to send notification:', notificationError);
          }
        }
      }

      setDetailModalOpen(false);
      setSelectedApplication(null);
      setReviewNotes('');
      await loadApplications();
    } catch (error) {
      console.error('Error reviewing application:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      reviewing: 'bg-blue-100 text-blue-800',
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
        <h1 className="text-3xl font-bold text-gray-900">Application Management</h1>
        <p className="mt-2 text-gray-600">Review and manage driver applications</p>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex space-x-2">
          {[
            { value: 'pending', label: 'Pending' },
            { value: 'reviewing', label: 'Reviewing' },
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

      {/* Applications List */}
      <Card>
        <CardHeader>
          <CardTitle>Applications ({applications.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No applications found for the selected filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <div key={application.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {application.profiles.display_name || 'Unknown User'}
                        </h3>
                        {getStatusBadge(application.status)}
                        {application.divisions && (
                          <span 
                            className="inline-block px-2 py-1 rounded-full text-xs font-medium"
                            style={{ 
                              backgroundColor: `${application.divisions.color}20`,
                              color: application.divisions.color 
                            }}
                          >
                            {application.divisions.name}
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-3">
                        <div>
                          <span className="font-medium text-gray-700">Age:</span>
                          <span className="text-gray-600 ml-2">{application.age || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Discord:</span>
                          <span className="text-gray-600 ml-2">
                            {application.profiles.discord_username || 'Not provided'}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Applied:</span>
                          <span className="text-gray-600 ml-2">
                            {new Date(application.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 mb-3">
                        <span className="font-medium">Why join:</span>
                        <p className="mt-1 line-clamp-2">{application.why_join}</p>
                      </div>

                      {application.reviewed_at && (
                        <div className="text-xs text-gray-500">
                          Reviewed: {new Date(application.reviewed_at).toLocaleDateString()}
                          {application.notes && (
                            <span className="ml-4">Notes: {application.notes}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewApplication(application)}
                      >
                        <EyeIcon className="w-4 h-4" />
                      </Button>
                      
                      {application.status === 'pending' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReviewApplication(application.id, 'approved', '')}
                          >
                            <CheckIcon className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleReviewApplication(application.id, 'rejected', '')}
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

      {/* Application Detail Modal */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="Application Details"
        maxWidth="2xl"
      >
        {selectedApplication && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Applicant Information</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Name:</span>
                    <span className="ml-2">{selectedApplication.profiles.display_name}</span>
                  </div>
                  <div>
                    <span className="font-medium">Age:</span>
                    <span className="ml-2">{selectedApplication.age}</span>
                  </div>
                  <div>
                    <span className="font-medium">Discord:</span>
                    <span className="ml-2">{selectedApplication.profiles.discord_username || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="font-medium">Preferred Division:</span>
                    <span className="ml-2">
                      {selectedApplication.divisions?.name || 'No preference'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Application Status</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Status:</span>
                    <span className="ml-2">{getStatusBadge(selectedApplication.status)}</span>
                  </div>
                  <div>
                    <span className="font-medium">Applied:</span>
                    <span className="ml-2">{new Date(selectedApplication.created_at).toLocaleDateString()}</span>
                  </div>
                  {selectedApplication.reviewed_at && (
                    <div>
                      <span className="font-medium">Reviewed:</span>
                      <span className="ml-2">{new Date(selectedApplication.reviewed_at).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-2">ATS Experience</h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                {selectedApplication.experience_ats}
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-2">Real-World Trucking Experience</h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                {selectedApplication.experience_trucking}
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-2">Why Join Our VTC?</h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                {selectedApplication.why_join}
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-2">Availability</h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                {selectedApplication.availability}
              </p>
            </div>

            {selectedApplication.additional_info && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Additional Information</h3>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  {selectedApplication.additional_info}
                </p>
              </div>
            )}

            {selectedApplication.status === 'pending' && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Review Notes</h3>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  rows={3}
                  placeholder="Add notes for this review (optional)..."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            )}

            {selectedApplication.status === 'pending' && (
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button
                  variant="danger"
                  onClick={() => handleReviewApplication(selectedApplication.id, 'rejected', reviewNotes)}
                >
                  <XMarkIcon className="w-4 h-4 mr-2" />
                  Reject Application
                </Button>
                <Button
                  onClick={() => handleReviewApplication(selectedApplication.id, 'approved', reviewNotes)}
                >
                  <CheckIcon className="w-4 h-4 mr-2" />
                  Approve Application
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}