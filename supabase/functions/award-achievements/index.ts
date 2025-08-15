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

interface AwardAchievementPayload {
  user_id: string;
  trigger_type: 'job' | 'event' | 'distance';
  trigger_value?: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { user_id, trigger_type, trigger_value }: AwardAchievementPayload = await req.json();
    
    console.log(`Checking achievements for user ${user_id}, trigger: ${trigger_type}`);

    const newAchievements = await checkAndAwardAchievements(user_id, trigger_type, trigger_value);

    return new Response(
      JSON.stringify({ 
        success: true,
        user_id,
        new_achievements: newAchievements,
        message: `${newAchievements.length} new achievements awarded`
      }),
      { 
        headers: { 
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      }
    );
  } catch (error) {
    console.error('Error in award-achievements:', error);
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

async function checkAndAwardAchievements(
  userId: string, 
  triggerType: string, 
  triggerValue?: number
): Promise<any[]> {
  const newAchievements: any[] = [];

  // Get user's current stats
  const { data: userStats } = await supabase
    .from('profiles')
    .select('total_jobs, total_distance')
    .eq('id', userId)
    .single();

  if (!userStats) return newAchievements;

  // Get all achievements the user hasn't earned yet
  const { data: availableAchievements } = await supabase
    .from('achievements')
    .select('*')
    .not('id', 'in', 
      supabase
        .from('user_achievements')
        .select('achievement_id')
        .eq('user_id', userId)
    );

  for (const achievement of availableAchievements || []) {
    let shouldAward = false;

    switch (achievement.requirement_type) {
      case 'jobs':
        if (triggerType === 'job' && userStats.total_jobs >= achievement.requirement_value) {
          shouldAward = true;
        }
        break;

      case 'distance':
        if (triggerType === 'distance' && userStats.total_distance >= achievement.requirement_value) {
          shouldAward = true;
        }
        break;

      case 'events':
        if (triggerType === 'event') {
          // Count user's event participation
          const { count } = await supabase
            .from('event_rsvps')
            .select('*', { count: 'exact' })
            .eq('user_id', userId)
            .eq('checked_in', true);

          if (count && count >= achievement.requirement_value) {
            shouldAward = true;
          }
        }
        break;
    }

    if (shouldAward) {
      // Award the achievement
      const { data, error } = await supabase
        .from('user_achievements')
        .insert({
          user_id: userId,
          achievement_id: achievement.id,
          awarded_at: new Date().toISOString()
        })
        .select()
        .single();

      if (!error && data) {
        newAchievements.push({
          ...achievement,
          awarded_at: data.awarded_at
        });

        console.log(`Awarded achievement "${achievement.name}" to user ${userId}`);
      }
    }
  }

  return newAchievements;
}