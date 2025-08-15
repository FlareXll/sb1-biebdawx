import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    console.log('Starting leaderboard recalculation...');

    // Calculate weekly leaderboards
    await calculateLeaderboards('weekly');
    
    // Calculate monthly leaderboards
    await calculateLeaderboards('monthly');
    
    // Calculate all-time leaderboards
    await calculateLeaderboards('all_time');

    console.log('Leaderboard recalculation completed');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Leaderboards recalculated successfully',
        timestamp: new Date().toISOString()
      }),
      { 
        headers: { 
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      }
    );
  } catch (error) {
    console.error('Error in recalc-leaderboards:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      }
    );
  }
});

async function calculateLeaderboards(period: 'weekly' | 'monthly' | 'all_time') {
  console.log(`Calculating ${period} leaderboards...`);

  let dateFilter = '';
  switch (period) {
    case 'weekly':
      dateFilter = "AND j.created_at >= date_trunc('week', now())";
      break;
    case 'monthly':
      dateFilter = "AND j.created_at >= date_trunc('month', now())";
      break;
    case 'all_time':
      dateFilter = '';
      break;
  }

  // Calculate overall leaderboard
  const overallQuery = `
    WITH user_stats AS (
      SELECT 
        p.id as user_id,
        p.division_id,
        COUNT(j.id) as total_jobs,
        COALESCE(SUM(j.distance), 0) as total_distance,
        COALESCE(SUM(j.distance) / 10, 0) + COALESCE(COUNT(j.id) * 5, 0) as points
      FROM profiles p
      LEFT JOIN jobs j ON p.id = j.user_id AND j.status = 'approved' ${dateFilter}
      WHERE p.role IN ('driver', 'staff', 'admin')
      GROUP BY p.id, p.division_id
    ),
    ranked_stats AS (
      SELECT 
        *,
        ROW_NUMBER() OVER (ORDER BY points DESC, total_distance DESC) as rank
      FROM user_stats
    )
    INSERT INTO leaderboard_cache (user_id, period, division_id, total_jobs, total_distance, points, rank, calculated_at)
    SELECT 
      user_id, 
      '${period}', 
      null,
      total_jobs, 
      total_distance, 
      points::integer, 
      rank::integer,
      now()
    FROM ranked_stats
    ON CONFLICT (user_id, period, COALESCE(division_id::text, 'all'))
    DO UPDATE SET
      total_jobs = EXCLUDED.total_jobs,
      total_distance = EXCLUDED.total_distance,
      points = EXCLUDED.points,
      rank = EXCLUDED.rank,
      calculated_at = now()
  `;

  await supabase.rpc('exec_sql', { sql: overallQuery });

  // Calculate division-specific leaderboards
  const { data: divisions } = await supabase.from('divisions').select('id');
  
  for (const division of divisions || []) {
    const divisionQuery = `
      WITH user_stats AS (
        SELECT 
          p.id as user_id,
          COUNT(j.id) as total_jobs,
          COALESCE(SUM(j.distance), 0) as total_distance,
          COALESCE(SUM(j.distance) / 10, 0) + COALESCE(COUNT(j.id) * 5, 0) as points
        FROM profiles p
        LEFT JOIN jobs j ON p.id = j.user_id AND j.status = 'approved' ${dateFilter}
        WHERE p.role IN ('driver', 'staff', 'admin') AND p.division_id = '${division.id}'
        GROUP BY p.id
      ),
      ranked_stats AS (
        SELECT 
          *,
          ROW_NUMBER() OVER (ORDER BY points DESC, total_distance DESC) as rank
        FROM user_stats
      )
      INSERT INTO leaderboard_cache (user_id, period, division_id, total_jobs, total_distance, points, rank, calculated_at)
      SELECT 
        user_id, 
        '${period}', 
        '${division.id}',
        total_jobs, 
        total_distance, 
        points::integer, 
        rank::integer,
        now()
      FROM ranked_stats
      ON CONFLICT (user_id, period, COALESCE(division_id::text, 'all'))
      DO UPDATE SET
        total_jobs = EXCLUDED.total_jobs,
        total_distance = EXCLUDED.total_distance,
        points = EXCLUDED.points,
        rank = EXCLUDED.rank,
        calculated_at = now()
    `;

    await supabase.rpc('exec_sql', { sql: divisionQuery });
  }

  console.log(`${period} leaderboards calculated`);
}