import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  TruckIcon, 
  DocumentTextIcon, 
  CalendarIcon, 
  TrophyIcon,
  PlusIcon 
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../store/auth';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

interface DashboardStats {
  totalJobs: number;
  totalDistance: number;
  pendingJobs: number;
  upcomingEvents: number;
  currentRank: number | null;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({
    totalJobs: 0,
    totalDistance: 0,
    pendingJobs: 0,
    upcomingEvents: 0,
    currentRank: null,
  });
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      // Load user stats
      const [jobsRes, pendingJobsRes, eventsRes] = await Promise.all([
        supabase
          .from('jobs')
          .select('distance')
          .eq('user_id', user.id)
          .eq('status', 'approved'),
        supabase
          .from('jobs')
          .select('id', { count: 'exact' })
          .eq('user_id', user.id)
          .eq('status', 'pending'),
        supabase
          .from('event_rsvps')
          .select('event_id', { count: 'exact' })
          .eq('user_id', user.id)
          .eq('status', 'attending'),
      ]);

      const totalDistance = jobsRes.data?.reduce((sum, job) => sum + (job.distance || 0), 0) || 0;

      // Get current rank from leaderboard cache
      const { data: rankData } = await supabase
        .from('leaderboard_cache')
        .select('rank')
        .eq('user_id', user.id)
        .eq('period', 'all_time')
        .is('division_id', null)
        .maybeSingle();

      setStats({
        totalJobs: jobsRes.data?.length || 0,
        totalDistance,
        pendingJobs: pendingJobsRes.count || 0,
        upcomingEvents: eventsRes.count || 0,
        currentRank: rankData?.rank || null,
      });

      // Load recent jobs
      const { data: recentJobsData } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentJobs(recentJobsData || []);

      // Load upcoming events
      const { data: upcomingEventsData } = await supabase
        .from('events')
        .select('*, event_rsvps!inner(status)')
        .eq('event_rsvps.user_id', user.id)
        .eq('event_rsvps.status', 'attending')
        .eq('status', 'upcoming')
        .order('start_time')
        .limit(3);

      setUpcomingEvents(upcomingEventsData || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  if (!user) {
    return null;
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user.profile?.display_name || user.email}
          </h1>
          <p className="mt-2 text-gray-600">
            Role: {user.profile?.role ? user.profile.role.charAt(0).toUpperCase() + user.profile.role.slice(1) : 'Guest'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TruckIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Jobs</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalJobs}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DocumentTextIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Distance Driven</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalDistance.toLocaleString()} mi</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CalendarIcon className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Jobs</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.pendingJobs}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrophyIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Current Rank</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.currentRank ? `#${stats.currentRank}` : 'Unranked'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Jobs */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Jobs</CardTitle>
              <Link to="/dashboard/jobs/new">
                <Button size="sm">
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Log Job
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentJobs.length > 0 ? (
                <div className="space-y-4">
                  {recentJobs.map((job) => (
                    <div key={job.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{job.cargo}</h3>
                        {getStatusBadge(job.status)}
                      </div>
                      <p className="text-sm text-gray-600">
                        {job.origin_city} → {job.destination_city}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {job.distance.toLocaleString()} miles • {new Date(job.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                  <Link to="/dashboard/jobs">
                    <Button variant="outline" size="sm" className="w-full">
                      View All Jobs
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <TruckIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">No jobs logged yet</p>
                  <Link to="/dashboard/jobs/new" className="mt-4 inline-block">
                    <Button size="sm">Log Your First Job</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Events */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length > 0 ? (
                <div className="space-y-4">
                  {upcomingEvents.map((event) => (
                    <div key={event.id} className="border rounded-lg p-4">
                      <h3 className="font-medium mb-2">{event.title}</h3>
                      <p className="text-sm text-gray-600 mb-1">
                        {event.start_location} → {event.end_location}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(event.start_time).toLocaleDateString()} at{' '}
                        {new Date(event.start_time).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  ))}
                  <Link to="/events">
                    <Button variant="outline" size="sm" className="w-full">
                      View All Events
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">No upcoming events</p>
                  <Link to="/events" className="mt-4 inline-block">
                    <Button size="sm">Browse Events</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/dashboard/jobs/new">
              <Button variant="outline" className="w-full">
                Log New Job
              </Button>
            </Link>
            <Link to="/events">
              <Button variant="outline" className="w-full">
                Browse Events
              </Button>
            </Link>
            <Link to="/leaderboards">
              <Button variant="outline" className="w-full">
                View Rankings
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" className="w-full">
                Get Support
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}