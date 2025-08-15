import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  CalendarIcon, 
  MapPinIcon, 
  UsersIcon, 
  ClockIcon 
} from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';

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
  user_rsvp?: {
    status: 'attending' | 'maybe' | 'not_attending';
    checked_in: boolean;
  };
}

export default function DashboardEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    if (user) {
      loadEvents();
    }
  }, [user]);

  const loadEvents = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          user_rsvp:event_rsvps!left (status, checked_in)
        `)
        .eq('event_rsvps.user_id', user.id)
        .in('status', ['upcoming', 'ongoing'])
        .order('start_time');

      if (error) throw error;

      // Process the data to get user RSVP status
      const processedEvents = (data || []).map(event => ({
        ...event,
        user_rsvp: event.user_rsvp?.length > 0 ? event.user_rsvp[0] : null
      }));

      setEvents(processedEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (eventId: string, status: 'attending' | 'maybe' | 'not_attending') => {
    if (!user) return;

    try {
      const event = events.find(e => e.id === eventId);
      if (!event) return;

      if (event.user_rsvp) {
        // Update existing RSVP
        const { error } = await supabase
          .from('event_rsvps')
          .update({ status })
          .eq('event_id', eventId)
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Create new RSVP
        const { error } = await supabase
          .from('event_rsvps')
          .insert({
            event_id: eventId,
            user_id: user.id,
            status,
          });

        if (error) throw error;
      }

      // Reload events
      await loadEvents();
    } catch (error) {
      console.error('Error updating RSVP:', error);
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

  const getRSVPBadge = (rsvpStatus?: string) => {
    if (!rsvpStatus) return null;
    
    const styles = {
      attending: 'bg-green-100 text-green-800',
      maybe: 'bg-yellow-100 text-yellow-800',
      not_attending: 'bg-red-100 text-red-800',
    };
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[rsvpStatus as keyof typeof styles]}`}>
        {rsvpStatus === 'not_attending' ? 'Not Attending' : rsvpStatus.charAt(0).toUpperCase() + rsvpStatus.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Events</h1>
          <p className="mt-2 text-gray-600">Manage your event participation and RSVPs</p>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-12">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <CalendarIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Upcoming Events
                </h3>
                <p className="text-gray-600 mb-4">
                  There are no upcoming events at the moment. Check back later or browse all events.
                </p>
                <Link to="/events">
                  <Button>Browse All Events</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {events.map((event) => (
              <Card key={event.id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                    <div className="flex flex-col items-end space-y-2">
                      {getStatusBadge(event.status)}
                      {event.user_rsvp && getRSVPBadge(event.user_rsvp.status)}
                      {event.user_rsvp?.checked_in && (
                        <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                          Checked In
                        </span>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {event.description && (
                    <p className="text-gray-600">{event.description}</p>
                  )}
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center text-gray-600">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      <div>
                        <div>{new Date(event.start_time).toLocaleDateString()}</div>
                        <div>{new Date(event.start_time).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-gray-600">
                      <MapPinIcon className="h-4 w-4 mr-2" />
                      <div>
                        <div>{event.start_location}</div>
                        <div className="text-xs">to {event.end_location}</div>
                      </div>
                    </div>
                    
                    {event.estimated_duration && (
                      <div className="flex items-center text-gray-600">
                        <ClockIcon className="h-4 w-4 mr-2" />
                        {event.estimated_duration}
                      </div>
                    )}
                  </div>

                  {event.requirements && (
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 mb-1">Requirements</h4>
                      <p className="text-sm text-gray-600">{event.requirements}</p>
                    </div>
                  )}

                  {event.status === 'upcoming' && (
                    <div className="flex items-center space-x-2 pt-4 border-t">
                      <Button
                        size="sm"
                        variant={event.user_rsvp?.status === 'attending' ? 'primary' : 'outline'}
                        onClick={() => handleRSVP(event.id, 'attending')}
                      >
                        Attending
                      </Button>
                      <Button
                        size="sm"
                        variant={event.user_rsvp?.status === 'maybe' ? 'primary' : 'outline'}
                        onClick={() => handleRSVP(event.id, 'maybe')}
                      >
                        Maybe
                      </Button>
                      <Button
                        size="sm"
                        variant={event.user_rsvp?.status === 'not_attending' ? 'danger' : 'outline'}
                        onClick={() => handleRSVP(event.id, 'not_attending')}
                      >
                        Can't Attend
                      </Button>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <Link to={`/events/${event.id}`}>
                      <Button variant="ghost" size="sm">
                        View Details
                      </Button>
                    </Link>
                    
                    {event.discord_channel && (
                      <div className="text-xs text-gray-500">
                        Discord: {event.discord_channel}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to="/events">
            <Button variant="outline">
              Browse All Events
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}