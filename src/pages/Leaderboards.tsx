import React, { useEffect, useState } from 'react';
import { TrophyIcon, TruckIcon, MapIcon } from '@heroicons/react/24/outline';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';

interface LeaderboardEntry {
  user_id: string;
  total_jobs: number;
  total_distance: number;
  points: number;
  rank: number;
  profiles: {
    display_name: string;
    division_id?: string;
  };
  divisions?: {
    name: string;
    color: string;
  };
}

interface Division {
  id: string;
  name: string;
  color: string;
}

export default function Leaderboards() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'monthly' | 'all_time'>('all_time');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDivisions();
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [selectedPeriod, selectedDivision]);

  const loadDivisions = async () => {
    try {
      const { data, error } = await supabase
        .from('divisions')
        .select('*')
        .order('name');

      if (error) throw error;
      setDivisions(data || []);
    } catch (error) {
      console.error('Error loading divisions:', error);
    }
  };

  const loadLeaderboard = async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('leaderboard_cache')
        .select(`
          *,
          profiles (
            display_name,
            division_id,
            divisions (name, color)
          )
        `)
        .eq('period', selectedPeriod)
        .order('rank');

      if (selectedDivision === 'all') {
        query = query.is('division_id', null);
      } else {
        query = query.eq('division_id', selectedDivision);
      }

      const { data, error } = await query.limit(50);

      if (error) throw error;
      setLeaderboard(data || []);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-600';
    if (rank === 2) return 'text-gray-500';
    if (rank === 3) return 'text-orange-600';
    return 'text-gray-700';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Driver Leaderboards
          </h1>
          <p className="text-lg text-gray-600">
            Top performing drivers in our VTC community
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time Period
                  </label>
                  <div className="flex space-x-2">
                    {[
                      { value: 'weekly', label: 'This Week' },
                      { value: 'monthly', label: 'This Month' },
                      { value: 'all_time', label: 'All Time' },
                    ].map((period) => (
                      <Button
                        key={period.value}
                        variant={selectedPeriod === period.value ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedPeriod(period.value as any)}
                      >
                        {period.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Division
                  </label>
                  <select
                    value={selectedDivision}
                    onChange={(e) => setSelectedDivision(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="all">All Divisions</option>
                    {divisions.map((division) => (
                      <option key={division.id} value={division.id}>
                        {division.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading leaderboard...</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <TrophyIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Data Available
                </h3>
                <p className="text-gray-600">
                  No leaderboard data available for the selected period and division.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Top 3 Podium */}
            {leaderboard.length >= 3 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
                  Top Performers
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {leaderboard.slice(0, 3).map((entry, index) => (
                    <Card key={entry.user_id} className={`text-center ${
                      index === 0 ? 'ring-2 ring-yellow-400' : 
                      index === 1 ? 'ring-2 ring-gray-400' : 
                      'ring-2 ring-orange-400'
                    }`}>
                      <CardContent className="p-6">
                        <div className="text-4xl mb-2">
                          {getRankIcon(entry.rank)}
                        </div>
                        <h3 className="font-bold text-lg mb-2">
                          {entry.profiles.display_name}
                        </h3>
                        {entry.profiles.divisions && (
                          <div 
                            className="inline-block px-2 py-1 rounded-full text-xs font-medium mb-3"
                            style={{ 
                              backgroundColor: `${entry.profiles.divisions.color}20`,
                              color: entry.profiles.divisions.color 
                            }}
                          >
                            {entry.profiles.divisions.name}
                          </div>
                        )}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-center">
                            <TrophyIcon className="h-4 w-4 mr-1" />
                            {entry.points.toLocaleString()} points
                          </div>
                          <div className="flex items-center justify-center">
                            <TruckIcon className="h-4 w-4 mr-1" />
                            {entry.total_jobs} jobs
                          </div>
                          <div className="flex items-center justify-center">
                            <MapIcon className="h-4 w-4 mr-1" />
                            {entry.total_distance.toLocaleString()} miles
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Full Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {selectedPeriod === 'weekly' ? 'Weekly' : 
                   selectedPeriod === 'monthly' ? 'Monthly' : 'All-Time'} Rankings
                  {selectedDivision !== 'all' && (
                    <span className="text-base font-normal text-gray-600 ml-2">
                      - {divisions.find(d => d.id === selectedDivision)?.name}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Rank</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Driver</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Division</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-900">Points</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-900">Jobs</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-900">Distance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((entry) => (
                        <tr key={entry.user_id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <span className={`font-bold ${getRankColor(entry.rank)}`}>
                              {getRankIcon(entry.rank)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-900">
                              {entry.profiles.display_name}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {entry.profiles.divisions ? (
                              <span 
                                className="inline-block px-2 py-1 rounded-full text-xs font-medium"
                                style={{ 
                                  backgroundColor: `${entry.profiles.divisions.color}20`,
                                  color: entry.profiles.divisions.color 
                                }}
                              >
                                {entry.profiles.divisions.name}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-sm">No Division</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-medium">
                            {entry.points.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {entry.total_jobs}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {entry.total_distance.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Scoring Information */}
        <div className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle>How Points Are Calculated</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Point System</h3>
                  <ul className="space-y-1 text-sm text-gray-600">
                    <li>• 1 point per 10 miles driven</li>
                    <li>• 5 points per completed job</li>
                    <li>• Bonus points for event participation</li>
                    <li>• Achievement bonuses</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Leaderboard Updates</h3>
                  <ul className="space-y-1 text-sm text-gray-600">
                    <li>• Weekly: Resets every Monday</li>
                    <li>• Monthly: Resets on the 1st</li>
                    <li>• All-time: Cumulative since joining</li>
                    <li>• Updated daily at midnight EST</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}