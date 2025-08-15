import React, { useEffect, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { 
  CalendarIcon, 
  MapPinIcon, 
  UsersIcon, 
  ClockIcon,
  ArrowLeftIcon 
} from '@heroicons/react/24/outline';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';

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
}

interface RSVP {
  id: string;
  user_id: string;
  status: 'attending' | 'maybe' | 'not_attending';
  checked_in: boolean;
  notes?: string;
  profiles: {
    display_name: string;
  };
}

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [rsvps, setRSVPs] = useState<RSVP[]>([]);
  const [userRSVP, setUserRSVP] = useState<RSVP | null>(null);
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRSVPLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    if (id) {
      loadEventDetails();
    }
  }, [id, user]);

  const loadEventDetails = async () => {
    try {
      // Load event details
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .select('*')
        .eq('id', id)
        .single();

      if (eventError) {
        if (eventError.code === 'PGRST116') {
          setNotFound(true);
        } else {
          throw eventError;
        }
        return;
      }

      setEvent(eventData);

      // Load RSVPs
      const { data: rsvpData, error: rsvpError } = await supabase
        .from('event_rsvps')
        .select(`
          *,
          profiles (display_name)
        `)
        .eq('event_id', id)
        .eq('status', 'attending');

      if (rsvpError) throw rsvpError;
      setRSVPs(rsvpData || []);

      // Load user's RSVP if logged in
      if (user) {
        const { data: userRSVPData } = await supabase
          .from('event_rsvps')
          .select(`
            *,
            profiles (display_name)
          `)
          .eq('event_id', id)
          .eq('user_id', user.id)
          .maybeSingle();

        setUserRSVP(userRSVPData);
      }
    } catch (error) {
      console.error('Error loading event details:', error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (status: 'attending' | 'maybe' | 'not_attending') => {
    if (!user || !event) return;

    try {
      setRSVPLoading(true);

      if (userRSVP) {
        // Update existing RSVP
        const { error } = await supabase
          .from('event_rsvps')
          .update({ status })
          .eq('id', userRSVP.id);

        if (error) throw error;
      } else {
        // Create new RSVP
        const { error } = await supabase
          .from('event_rsvps')
          .insert({
            event_id: event.id,
            user_id: user.id,
            status,
          });

        if (error) throw error;
      }

      // Reload data
      await loadEventDetails();
    } catch (error) {
      console.error('Error updating RSVP:', error);
    } finally {
      setRSVPLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading event...</p>
        </div>
      </div>
    );
  }

  if (notFound || !event) {
    return <Navigate to="/events" replace />;
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      upcoming: 'bg-blue-100 text-blue-800',
      ongoing: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    
    return (
      <span className={`px-3 py-1 text-sm rounded-full ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/events">
            <Button variant="ghost" size="sm">
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Events
            </Button>
          </Link>
        </div>

        <div className="space-y-8">
          {/* Event Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-3xl mb-2">{event.title}</CardTitle>
                  {event.description && (
                    <p className="text-gray-600 text-lg">{event.description}</p>
                  )}
                </div>
                {getStatusBadge(event.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center text-gray-600">
                    <CalendarIcon className="h-5 w-5 mr-3" />
                    <div>
                      <div className="font-medium">
                        {new Date(event.start_time).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <div className="text-sm">
                        {new Date(event.start_time).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-gray-600">
                    <MapPinIcon className="h-5 w-5 mr-3" />
                    <div>
                      <div className="font-medium">{event.start_location}</div>
                      <div className="text-sm">to {event.end_location}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {event.estimated_duration && (
                    <div className="flex items-center text-gray-600">
                      <ClockIcon className="h-5 w-5 mr-3" />
                      <div>
                        <div className="font-medium">Duration</div>
                        <div className="text-sm">{event.estimated_duration}</div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center text-gray-600">
                    <UsersIcon className="h-5 w-5 mr-3" />
                    <div>
                      <div className="font-medium">Participants</div>
                      <div className="text-sm">
                        {rsvps.length} attending
                        {event.max_participants && ` / ${event.max_participants} max`}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Route & Requirements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {event.route_description && (
              <Card>
                <CardHeader>
                  <CardTitle>Route Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{event.route_description}</p>
                </CardContent>
              </Card>
            )}

            {event.requirements && (
              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{event.requirements}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* RSVP Section */}
          {user && event.status === 'upcoming' && (
            <Card>
              <CardHeader>
                <CardTitle>RSVP</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <Button
                    onClick={() => handleRSVP('attending')}
                    loading={rsvpLoading}
                    variant={userRSVP?.status === 'attending' ? 'primary' : 'outline'}
                  >
                    Attending
                  </Button>
                  <Button
                    onClick={() => handleRSVP('maybe')}
                    loading={rsvpLoading}
                    variant={userRSVP?.status === 'maybe' ? 'primary' : 'outline'}
                  >
                    Maybe
                  </Button>
                  <Button
                    onClick={() => handleRSVP('not_attending')}
                    loading={rsvpLoading}
                    variant={userRSVP?.status === 'not_attending' ? 'danger' : 'outline'}
                  >
                    Can't Attend
                  </Button>
                </div>
                {userRSVP && (
                  <p className="mt-2 text-sm text-gray-600">
                    Your status: {userRSVP.status.replace('_', ' ')}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Participants List */}
          {rsvps.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Attending Drivers ({rsvps.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {rsvps.map((rsvp) => (
                    <div key={rsvp.id} className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium text-sm">
                          {rsvp.profiles.display_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        {rsvp.profiles.display_name}
                      </span>
                      {rsvp.checked_in && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          Checked In
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Discord Info */}
          {event.discord_channel && (
            <Card>
              <CardHeader>
                <CardTitle>Communication</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Join the convoy discussion in Discord channel: 
                  <span className="font-mono bg-gray-100 px-2 py-1 rounded ml-2">
                    {event.discord_channel}
                  </span>
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}