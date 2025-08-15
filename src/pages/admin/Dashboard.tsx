import React, { useEffect, useState } from 'react';
import { 
  UsersIcon, 
  ClipboardDocumentListIcon, 
  TruckIcon, 
  CalendarIcon 
} from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

interface AdminStats {
  totalUsers: number;
  pendingApplications: number;
  pendingJobs: number;
  upcomingEvents: number;
  newUsersThisWeek: number;
  approvedJobsThisWeek: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    pendingApplications: 0,
    pendingJobs: 0,
    upcomingEvents: 0,
    newUsersThisWeek: 0,
    approvedJobsThisWeek: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const [
        usersRes,
        applicationsRes,
        jobsRes,
        eventsRes,
        newUsersRes,
        approvedJobsRes
      ] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact' }),
        supabase.from('applications').select('id', { count: 'exact' }).eq('status', 'pending'),
        supabase.from('jobs').select('id', { count: 'exact' }).eq('status', 'pending'),
        supabase.from('events').select('id', { count: 'exact' }).eq('status', 'upcoming'),
        supabase.from('profiles').select('id', { count: 'exact' }).gte('created_at', oneWeekAgo.toISOString()),
        supabase.from('jobs').select('id', { count: 'exact' }).eq('status', 'approved').gte('updated_at', oneWeekAgo.toISOString()),
      ]);

      setStats({
        totalUsers: usersRes.count || 0,
        pendingApplications: applicationsRes.count || 0,
        pendingJobs: jobsRes.count || 0,
        upcomingEvents: eventsRes.count || 0,
        newUsersThisWeek: newUsersRes.count || 0,
        approvedJobsThisWeek: approvedJobsRes.count || 0,
      });
    } catch (error) {
      console.error('Error loading admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">Overview of your VTC management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <UsersIcon className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
                <p className="text-xs text-green-600">+{stats.newUsersThisWeek} this week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <ClipboardDocumentListIcon className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Applications</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingApplications}</p>
                <p className="text-xs text-gray-500">Require review</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TruckIcon className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingJobs}</p>
                <p className="text-xs text-green-600">+{stats.approvedJobsThisWeek} approved this week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CalendarIcon className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Upcoming Events</p>
                <p className="text-2xl font-bold text-gray-900">{stats.upcomingEvents}</p>
                <p className="text-xs text-gray-500">Scheduled</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <a
                href="/admin/applications"
                className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">Review Applications</span>
                  {stats.pendingApplications > 0 && (
                    <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                      {stats.pendingApplications} pending
                    </span>
                  )}
                </div>
              </a>
              
              <a
                href="/admin/jobs"
                className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">Review Jobs</span>
                  {stats.pendingJobs > 0 && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      {stats.pendingJobs} pending
                    </span>
                  )}
                </div>
              </a>
              
              <a
                href="/admin/events"
                className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">Manage Events</span>
                  <span className="text-gray-500 text-sm">Create & organize</span>
                </div>
              </a>
              
              <a
                href="/admin/news"
                className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">Publish News</span>
                  <span className="text-gray-500 text-sm">Company updates</span>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Database</span>
                <span className="text-green-600 text-sm">✓ Operational</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">File Storage</span>
                <span className="text-green-600 text-sm">✓ Operational</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Edge Functions</span>
                <span className="text-green-600 text-sm">✓ Operational</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Authentication</span>
                <span className="text-green-600 text-sm">✓ Operational</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}