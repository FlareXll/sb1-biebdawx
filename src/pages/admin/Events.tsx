import React, { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';

interface Event {
  id: string;
  title: string;
  description?: string;
  start_location: string;
  end_location: string;
  route_description?: string;
  start_time: string;
  estimated_duration?: string;
  max_participants?: number;
  requirements?: string;
  discord_channel?: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  created_by: string;
  created_at: string;
  updated_at: string;
  participant_count?: number;
}

export default function AdminEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          event_rsvps!left (count)
        `)
        .order('start_time', { ascending: false });

      if (error) throw error;

      // Process the data to get participant counts
      const processedEvents = (data || []).map(event => ({
        ...event,
        participant_count: event.event_rsvps?.length || 0
      }));

      setEvents(processedEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = () => {
    setEditingEvent(null);
    setIsCreating(true);
    setModalOpen(true);
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setIsCreating(false);
    setModalOpen(true);
  };

  const handleSaveEvent = async (formData: FormData) => {
    if (!user) return;

    try {
      const eventData = {
        title: formData.get('title') as string,
        description: formData.get('description') as string || null,
        start_location: formData.get('start_location') as string,
        end_location: formData.get('end_location') as string,
        route_description: formData.get('route_description') as string || null,
        start_time: formData.get('start_time') as string,
        estimated_duration: formData.get('estimated_duration') as string || null,
        max_participants: parseInt(formData.get('max_participants') as string) || null,
        requirements: formData.get('requirements') as string || null,
        discord_channel: formData.get('discord_channel') as string || null,
        status: formData.get('status') as string,
      };

      if (isCreating) {
        const { error } = await supabase
          .from('events')
          .insert({
            ...eventData,
            created_by: user.id,
          });

        if (error) throw error;
      } else if (editingEvent) {
        const { error } = await supabase
          .from('events')
          .update(eventData)
          .eq('id', editingEvent.id);

        if (error) throw error;
      }

      setModalOpen(false);
      setEditingEvent(null);
      setIsCreating(false);
      await loadEvents();
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
      await loadEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      upcoming: 'bg-blue-100 text-blue-800',
      ongoing: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Event Management</h1>
          <p className="mt-2 text-gray-600">Create and manage convoy events</p>
        </div>
        <Button onClick={handleCreateEvent}>
          <PlusIcon className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Events List */}
      <Card>
        <CardHeader>
          <CardTitle>Events ({events.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No events created yet.</p>
              <Button onClick={handleCreateEvent}>Create Your First Event</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{event.title}</h3>
                        {getStatusBadge(event.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-3">
                        <div>
                          <span className="font-medium text-gray-700">Route:</span>
                          <div className="text-gray-600">{event.start_location} → {event.end_location}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Date:</span>
                          <div className="text-gray-600">
                            {new Date(event.start_time).toLocaleDateString()} at{' '}
                            {new Date(event.start_time).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Participants:</span>
                          <div className="text-gray-600">
                            {event.participant_count}
                            {event.max_participants && ` / ${event.max_participants}`}
                          </div>
                        </div>
                      </div>

                      {event.description && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {event.description}
                        </p>
                      )}

                      <div className="text-xs text-gray-500">
                        Created: {new Date(event.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditEvent(event)}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteEvent(event.id)}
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

      {/* Event Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isCreating ? 'Create Event' : 'Edit Event'}
        maxWidth="2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleSaveEvent(formData);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              name="title"
              label="Event Title"
              defaultValue={editingEvent?.title || ''}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                defaultValue={editingEvent?.status || 'upcoming'}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              defaultValue={editingEvent?.description || ''}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              name="start_location"
              label="Start Location"
              defaultValue={editingEvent?.start_location || ''}
              required
            />

            <Input
              name="end_location"
              label="End Location"
              defaultValue={editingEvent?.end_location || ''}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Route Description
            </label>
            <textarea
              name="route_description"
              rows={2}
              defaultValue={editingEvent?.route_description || ''}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              name="start_time"
              label="Start Time"
              type="datetime-local"
              defaultValue={editingEvent?.start_time ? new Date(editingEvent.start_time).toISOString().slice(0, 16) : ''}
              required
            />

            <Input
              name="estimated_duration"
              label="Estimated Duration"
              placeholder="e.g., 2 hours"
              defaultValue={editingEvent?.estimated_duration || ''}
            />

            <Input
              name="max_participants"
              label="Max Participants"
              type="number"
              defaultValue={editingEvent?.max_participants || ''}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Requirements
            </label>
            <textarea
              name="requirements"
              rows={2}
              placeholder="e.g., Heavy haul truck required, Discord mandatory"
              defaultValue={editingEvent?.requirements || ''}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <Input
            name="discord_channel"
            label="Discord Channel"
            placeholder="e.g., #convoy-chat"
            defaultValue={editingEvent?.discord_channel || ''}
          />

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isCreating ? 'Create Event' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}