/*
  # Seed Data for VTC

  1. Initial Divisions
    - Logistics Division
    - Freight Division
    - Heavy Haul Division

  2. Sample Achievements
    - First Job, Distance Milestones, Event Participation

  3. Sample Rules Version
    - Basic company rules and regulations

  4. Sample Fleet Trucks
    - Various truck models and specifications
*/

-- Insert divisions
INSERT INTO divisions (id, name, description, color) VALUES
  (gen_random_uuid(), 'Logistics Division', 'Standard freight and logistics operations', '#3B82F6'),
  (gen_random_uuid(), 'Heavy Haul Division', 'Oversized and heavy cargo transport', '#EF4444'),
  (gen_random_uuid(), 'Specialized Transport', 'Hazmat and specialized cargo', '#F59E0B');

-- Insert achievements
INSERT INTO achievements (name, description, icon, requirement_type, requirement_value, points) VALUES
  ('First Mile', 'Complete your first delivery', '🚚', 'jobs', 1, 10),
  ('Getting Started', 'Complete 10 deliveries', '📦', 'jobs', 10, 50),
  ('Experienced Driver', 'Complete 50 deliveries', '🏆', 'jobs', 50, 200),
  ('Veteran Trucker', 'Complete 100 deliveries', '⭐', 'jobs', 100, 500),
  ('Road Warrior', 'Drive 10,000 miles', '🛣️', 'distance', 10000, 100),
  ('Cross Country', 'Drive 50,000 miles', '🌍', 'distance', 50000, 300),
  ('Million Miler', 'Drive 1,000,000 miles', '💎', 'distance', 1000000, 1000),
  ('Social Driver', 'Attend your first convoy event', '🚛', 'events', 1, 25),
  ('Convoy Regular', 'Attend 10 convoy events', '🎉', 'events', 10, 150);

-- Insert initial rules version
INSERT INTO rules_versions (version, content, active, created_by) VALUES
  ('1.0', '# Company Rules and Regulations

## 1. General Conduct
- Treat all members with respect
- No harassment, discrimination, or toxic behavior
- Follow all applicable gaming platform rules

## 2. Driving Standards
- Drive realistically and follow traffic laws
- No reckless driving or road rage
- Maintain appropriate speed limits
- Use turn signals and proper lane changes

## 3. Convoy Guidelines  
- Arrive on time for scheduled events
- Follow convoy leader instructions
- Maintain safe following distances
- Use CB radio for communication when available

## 4. Job Requirements
- Submit accurate job logs with screenshots
- Complete jobs within reasonable time frames
- Report any issues or accidents immediately
- Maintain good standing with the company

## 5. Application Process
- Fill out application completely and honestly
- Wait for admin approval before assuming driver status
- Attend orientation session if required
- Provide valid contact information

## 6. Violations
- Minor violations: verbal warning
- Moderate violations: written warning  
- Major violations: suspension or termination
- Appeals process available through admin team

*Last updated: ' || now()::date || '*', true, (SELECT id FROM profiles WHERE role = 'admin' LIMIT 1));

-- Insert sample fleet trucks
DO $$
DECLARE
  truck_data jsonb[] := ARRAY[
    '{"make": "Peterbilt", "model": "579", "year": 2022, "license_plate": "VTC-001", "truck_name": "Iron Eagle", "specifications": {"engine": "Cummins X15", "transmission": "18-speed", "sleeper": true, "color": "Blue"}}'::jsonb,
    '{"make": "Kenworth", "model": "W900", "year": 2021, "license_plate": "VTC-002", "truck_name": "Road King", "specifications": {"engine": "Caterpillar C15", "transmission": "13-speed", "sleeper": true, "color": "Red"}}'::jsonb,
    '{"make": "Freightliner", "model": "Cascadia", "year": 2023, "license_plate": "VTC-003", "truck_name": "Highway Hero", "specifications": {"engine": "Detroit DD15", "transmission": "12-speed", "sleeper": true, "color": "White"}}'::jsonb,
    '{"make": "Volvo", "model": "VNL", "year": 2022, "license_plate": "VTC-004", "truck_name": "Nordic Thunder", "specifications": {"engine": "Volvo D13", "transmission": "I-Shift", "sleeper": true, "color": "Black"}}'::jsonb,
    '{"make": "Mack", "model": "Anthem", "year": 2021, "license_plate": "VTC-005", "truck_name": "Bulldog Express", "specifications": {"engine": "Mack MP8", "transmission": "mDrive", "sleeper": true, "color": "Green"}}'::jsonb
  ];
  truck jsonb;
BEGIN
  FOREACH truck IN ARRAY truck_data
  LOOP
    INSERT INTO fleets (
      make, 
      model, 
      year, 
      license_plate, 
      truck_name, 
      specifications,
      image_url
    ) VALUES (
      truck->>'make',
      truck->>'model', 
      (truck->>'year')::integer,
      truck->>'license_plate',
      truck->>'truck_name',
      truck->'specifications',
      'https://images.pexels.com/photos/1112597/pexels-photo-1112597.jpeg'
    );
  END LOOP;
END $$;

-- Insert sample news article
INSERT INTO news (title, slug, content, excerpt, published, author_id, featured_image_url) VALUES
  ('Welcome to Our VTC!', 'welcome-to-our-vtc', 
   '# Welcome to Our Virtual Trucking Company!

We are excited to have you join our growing community of professional virtual truckers. Our company has been operating since 2020 and has grown to become one of the most respected VTCs in American Truck Simulator.

## What We Offer

- Professional convoy events every weekend
- Comprehensive training programs for new drivers  
- Competitive leaderboards and achievements
- Active Discord community with 24/7 support
- Modern fleet of virtual trucks
- Multiple divisions to match your interests

## Getting Started

1. Complete your driver application
2. Wait for admin approval  
3. Join our Discord server
4. Attend new driver orientation
5. Start logging jobs and attending events!

We look forward to seeing you on the virtual highways!',
   'Join our growing community of professional virtual truckers in American Truck Simulator.',
   true,
   (SELECT id FROM profiles WHERE role = 'admin' LIMIT 1),
   'https://images.pexels.com/photos/1112597/pexels-photo-1112597.jpeg'
  );