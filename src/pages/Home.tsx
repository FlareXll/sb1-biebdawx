import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  TruckIcon, 
  UsersIcon, 
  CalendarIcon, 
  TrophyIcon,
  ArrowRightIcon 
} from '@heroicons/react/24/outline';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

interface Stats {
  totalDrivers: number;
  totalJobs: number;
  totalDistance: number;
  upcomingEvents: number;
}

export default function Home() {
  const [stats, setStats] = useState<Stats>({
    totalDrivers: 0,
    totalJobs: 0,
    totalDistance: 0,
    upcomingEvents: 0,
  });
  const [recentNews, setRecentNews] = useState<any[]>([]);
  const [fleetVehicles, setFleetVehicles] = useState<any[]>([]);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      // Load stats
      const [driversRes, jobsRes, eventsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact' }).in('role', ['driver', 'staff', 'admin']),
        supabase.from('jobs').select('distance', { count: 'exact' }).eq('status', 'approved'),
        supabase.from('events').select('id', { count: 'exact' }).eq('status', 'upcoming'),
      ]);

      const totalDistance = jobsRes.data?.reduce((sum, job) => sum + (job.distance || 0), 0) || 0;

      setStats({
        totalDrivers: driversRes.count || 0,
        totalJobs: jobsRes.count || 0,
        totalDistance,
        upcomingEvents: eventsRes.count || 0,
      });

      // Load recent news
      const { data: newsData } = await supabase
        .from('news')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(3);

      setRecentNews(newsData || []);

      // Load fleet vehicles
      const { data: fleetData } = await supabase
        .from('fleets')
        .select('*')
        .limit(6);

      setFleetVehicles(fleetData || []);
    } catch (error) {
      console.error('Error loading home data:', error);
    }
  };

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Professional Virtual Trucking
            </h1>
            <p className="mt-6 text-xl leading-8 text-blue-100 max-w-3xl mx-auto">
              Join our elite community of virtual truckers. Experience realistic logistics,
              professional convoy events, and build your trucking career in American Truck Simulator.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link to="/apply">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600">
                  Join Our Fleet
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-blue-600">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="text-center">
            <CardContent className="p-6">
              <UsersIcon className="mx-auto h-12 w-12 text-blue-600" />
              <div className="mt-4">
                <div className="text-3xl font-bold text-gray-900">{stats.totalDrivers}</div>
                <div className="text-sm text-gray-600">Active Drivers</div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <TruckIcon className="mx-auto h-12 w-12 text-green-600" />
              <div className="mt-4">
                <div className="text-3xl font-bold text-gray-900">{stats.totalJobs.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Completed Deliveries</div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <TrophyIcon className="mx-auto h-12 w-12 text-orange-600" />
              <div className="mt-4">
                <div className="text-3xl font-bold text-gray-900">{Math.round(stats.totalDistance / 1000).toLocaleString()}K</div>
                <div className="text-sm text-gray-600">Miles Driven</div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <CalendarIcon className="mx-auto h-12 w-12 text-purple-600" />
              <div className="mt-4">
                <div className="text-3xl font-bold text-gray-900">{stats.upcomingEvents}</div>
                <div className="text-sm text-gray-600">Upcoming Events</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Fleet Gallery */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">Our Professional Fleet</h2>
          <p className="mt-4 text-lg text-gray-600">
            Modern trucks maintained to the highest standards
          </p>
        </div>
        
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fleetVehicles.map((vehicle) => (
            <Card key={vehicle.id} className="overflow-hidden">
              <img
                src={vehicle.image_url}
                alt={vehicle.truck_name}
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg">{vehicle.truck_name}</h3>
                <p className="text-gray-600">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                {vehicle.assigned_to ? (
                  <p className="text-sm text-orange-600 mt-2">In Service</p>
                ) : (
                  <p className="text-sm text-green-600 mt-2">Available</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link to="/fleet">
            <Button variant="outline" size="lg">
              View Full Fleet
            </Button>
          </Link>
        </div>
      </section>

      {/* Latest News */}
      {recentNews.length > 0 && (
        <section className="bg-gray-100 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Latest News</h2>
              <p className="mt-4 text-lg text-gray-600">
                Stay updated with company announcements and events
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {recentNews.map((article) => (
                <Card key={article.id} className="overflow-hidden">
                  {article.featured_image_url && (
                    <img
                      src={article.featured_image_url}
                      alt={article.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-2">{article.title}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {article.excerpt}
                    </p>
                    <Link
                      to={`/news/${article.slug}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Read More →
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-8">
              <Link to="/news">
                <Button variant="outline" size="lg">
                  View All News
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="bg-blue-600">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white">Ready to Hit the Road?</h2>
            <p className="mt-4 text-xl text-blue-100">
              Join our professional team and start your virtual trucking career today
            </p>
            <div className="mt-8">
              <Link to="/apply">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600">
                  Apply Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}