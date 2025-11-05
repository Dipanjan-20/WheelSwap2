-- Vehicle Marketplace Seed Data
-- Creates admin user, sample users, categories, and listings

-- Admin User
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'authenticated',
  'authenticated',
  'admin@marketplace.com',
  crypt('admin123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, full_name, role, verification_status, verified_at, is_active)
VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'admin@marketplace.com',
  'Admin User',
  'admin',
  'verified',
  NOW(),
  true
) ON CONFLICT (id) DO UPDATE SET role = 'admin', verification_status = 'verified';

-- Sample Seller User
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'authenticated',
  'authenticated',
  'seller@marketplace.com',
  crypt('seller123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, full_name, role, verification_status, verified_at, phone, location, bio, is_active)
VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'seller@marketplace.com',
  'John Smith',
  'seller',
  'verified',
  NOW(),
  '555-0101',
  'Los Angeles, CA',
  'Experienced vehicle dealer with over 10 years in the industry. Specializing in quality used vehicles.',
  true
) ON CONFLICT (id) DO NOTHING;

-- Sample Buyer User
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'authenticated',
  'authenticated',
  'buyer@marketplace.com',
  crypt('buyer123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, full_name, role, location, is_active)
VALUES (
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'buyer@marketplace.com',
  'Sarah Johnson',
  'user',
  'San Francisco, CA',
  true
) ON CONFLICT (id) DO NOTHING;

-- Additional Sample User
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'authenticated',
  'authenticated',
  'user@marketplace.com',
  crypt('user123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, full_name, role, location, is_active)
VALUES (
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'user@marketplace.com',
  'Mike Davis',
  'user',
  'Seattle, WA',
  true
) ON CONFLICT (id) DO NOTHING;

-- Vehicle Categories
INSERT INTO public.categories (id, name, slug, description, icon, is_active)
VALUES
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Sedan', 'sedan', 'Comfortable four-door passenger vehicles', '🚗', true),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'SUV', 'suv', 'Sport utility vehicles for all terrains', '🚙', true),
  ('aaaabbbb-aaaa-bbbb-aaaa-bbbbaaaabbbb', 'Truck', 'truck', 'Pickup trucks and work vehicles', '🚚', true),
  ('bbbbcccc-bbbb-cccc-bbbb-ccccbbbbcccc', 'Coupe', 'coupe', 'Two-door sports and luxury vehicles', '🏎️', true),
  ('ccccdddd-cccc-dddd-cccc-ddddccccdddd', 'Van', 'van', 'Passenger and cargo vans', '🚐', true),
  ('ddddeeee-dddd-eeee-dddd-eeeeddddeeee', 'Motorcycle', 'motorcycle', 'Two-wheeled motor vehicles', '🏍️', true),
  ('eeeeffff-eeee-ffff-eeee-ffffeeeeffff', 'Electric', 'electric', 'Electric and hybrid vehicles', '⚡', true)
ON CONFLICT (id) DO NOTHING;

-- Sample Vehicle Listings
INSERT INTO public.listings (
  id,
  seller_id,
  category_id,
  title,
  description,
  price,
  status,
  make,
  model,
  year,
  mileage,
  condition,
  vin,
  location,
  city,
  state,
  zip_code,
  features,
  is_featured,
  published_at
) VALUES
  (
    'aaaacccc-aaaa-cccc-aaaa-ccccaaaacccc',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    '2020 Honda Accord LX - Excellent Condition',
    'Well-maintained 2020 Honda Accord in excellent condition. Single owner, full service history available. This reliable sedan features comfortable seating, excellent fuel economy, and Honda''s legendary reliability. Perfect for daily commuting or family trips.',
    22500.00,
    'active',
    'Honda',
    'Accord',
    2020,
    35000,
    'Excellent',
    '1HGCV1F30LA000001',
    'Los Angeles, CA 90001',
    'Los Angeles',
    'CA',
    '90001',
    '{"transmission": "Automatic", "fuel_type": "Gasoline", "color": "Silver", "doors": 4, "seats": 5, "mpg_city": 30, "mpg_highway": 38, "features": ["Backup Camera", "Bluetooth", "Cruise Control", "Power Windows", "Air Conditioning"]}',
    true,
    NOW()
  ),
  (
    'bbbbdddd-bbbb-dddd-bbbb-ddddbbbbdddd',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    '2019 Toyota RAV4 Adventure AWD',
    'Spacious and reliable 2019 Toyota RAV4 with all-wheel drive. Perfect for families and outdoor enthusiasts. Features include premium audio system, navigation, and Toyota Safety Sense. Clean title, no accidents.',
    28900.00,
    'active',
    'Toyota',
    'RAV4',
    2019,
    42000,
    'Very Good',
    '2T3F1RFV8KC000002',
    'Los Angeles, CA 90025',
    'Los Angeles',
    'CA',
    '90025',
    '{"transmission": "Automatic", "fuel_type": "Gasoline", "color": "Blue", "doors": 4, "seats": 5, "drivetrain": "AWD", "features": ["Navigation", "Sunroof", "Leather Seats", "Heated Seats", "Blind Spot Monitor", "Lane Departure Warning"]}',
    true,
    NOW()
  ),
  (
    'cccceeee-cccc-eeee-cccc-eeeecccceeee',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'aaaabbbb-aaaa-bbbb-aaaa-bbbbaaaabbbb',
    '2021 Ford F-150 XLT SuperCrew 4WD',
    'Powerful and versatile 2021 Ford F-150 with 4-wheel drive. Loaded with features including towing package, bed liner, and FordPass Connect. Perfect for work or play. Low mileage, well maintained.',
    42000.00,
    'active',
    'Ford',
    'F-150',
    2021,
    28000,
    'Excellent',
    '1FTFW1E50MFA00003',
    'Los Angeles, CA 90015',
    'Los Angeles',
    'CA',
    '90015',
    '{"transmission": "Automatic", "fuel_type": "Gasoline", "color": "Black", "doors": 4, "seats": 6, "drivetrain": "4WD", "engine": "3.5L V6", "towing_capacity": 11000, "features": ["Towing Package", "Bed Liner", "Running Boards", "Remote Start", "Apple CarPlay", "Android Auto"]}',
    false,
    NOW()
  ),
  (
    'dddfffff-dddd-ffff-dddd-ffffdddfffff',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'eeeeffff-eeee-ffff-eeee-ffffeeeeffff',
    '2022 Tesla Model 3 Long Range AWD',
    'Cutting-edge 2022 Tesla Model 3 with dual motor AWD. Features autopilot, premium interior, and over 350 miles of range. Includes free supercharging for life. One owner, garage kept.',
    47500.00,
    'active',
    'Tesla',
    'Model 3',
    2022,
    15000,
    'Excellent',
    '5YJ3E1EA5NF000004',
    'Los Angeles, CA 90045',
    'Los Angeles',
    'CA',
    '90045',
    '{"transmission": "Automatic", "fuel_type": "Electric", "color": "White", "doors": 4, "seats": 5, "drivetrain": "AWD", "range": 358, "battery": "75 kWh", "features": ["Autopilot", "Premium Audio", "Glass Roof", "Wireless Charging", "Heated Seats", "Navigation"]}',
    true,
    NOW()
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Reviews
INSERT INTO public.reviews (id, listing_id, seller_id, buyer_id, rating, comment, is_verified)
VALUES
  (
    'eeee0000-eeee-0000-eeee-0000eeee0000',
    'aaaacccc-aaaa-cccc-aaaa-ccccaaaacccc',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    5,
    'Excellent seller! The car was exactly as described. Very professional and helpful throughout the process. Highly recommended!',
    true
  ),
  (
    'ffff1111-ffff-1111-ffff-1111ffff1111',
    'bbbbdddd-bbbb-dddd-bbbb-ddddbbbbdddd',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    4,
    'Great vehicle and smooth transaction. The seller was responsive and honest about the vehicle''s condition. Would buy from again.',
    true
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Saved Listings
INSERT INTO public.saved_listings (user_id, listing_id)
VALUES
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'cccceeee-cccc-eeee-cccc-eeeecccceeee'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'dddfffff-dddd-ffff-dddd-ffffdddfffff'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'aaaacccc-aaaa-cccc-aaaa-ccccaaaacccc')
ON CONFLICT (user_id, listing_id) DO NOTHING;