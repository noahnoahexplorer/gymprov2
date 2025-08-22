-- Update service types for gym operations
UPDATE appointments SET service_type = 'Personal Training' WHERE service_type = 'Hair Cut';
UPDATE appointments SET service_type = 'Group Fitness Class' WHERE service_type = 'Hair Color';
UPDATE appointments SET service_type = 'Nutrition Consultation' WHERE service_type = 'Hair Cut & Color';
UPDATE appointments SET service_type = 'Fitness Assessment' WHERE service_type = 'Styling';
UPDATE appointments SET service_type = 'Massage Therapy' WHERE service_type = 'Treatment';

-- Add gym-specific columns to customers table
ALTER TABLE customers ADD COLUMN IF NOT EXISTS membership_type VARCHAR(50) DEFAULT 'basic';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS membership_start_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS fitness_goals TEXT[];

-- Create trainers table
CREATE TABLE IF NOT EXISTS trainers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20),
  specializations TEXT[],
  certification_level VARCHAR(50),
  hourly_rate DECIMAL(10,2),
  availability JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive'))
);

-- Add trainer_id to appointments table
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS trainer_id UUID REFERENCES trainers(id);

-- Create gym_classes table
CREATE TABLE IF NOT EXISTS gym_classes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_name VARCHAR(255) NOT NULL,
  instructor_id UUID REFERENCES trainers(id),
  class_type VARCHAR(100) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  max_capacity INTEGER DEFAULT 20,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create class_bookings table
CREATE TABLE IF NOT EXISTS class_bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  class_id UUID REFERENCES gym_classes(id) ON DELETE CASCADE,
  booking_status VARCHAR(20) DEFAULT 'confirmed' CHECK (booking_status IN ('confirmed', 'cancelled', 'attended', 'no_show')),
  booked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(customer_id, class_id)
);

-- Insert sample trainers
INSERT INTO trainers (name, email, phone, specializations, certification_level, hourly_rate) VALUES
('Mike Johnson', 'mike.j@gymflow.com', '+1234567800', ARRAY['Strength Training', 'Weight Loss'], 'NASM-CPT', 75.00),
('Sarah Williams', 'sarah.w@gymflow.com', '+1234567801', ARRAY['Yoga', 'Pilates', 'Flexibility'], 'RYT-500', 65.00),
('David Chen', 'david.c@gymflow.com', '+1234567802', ARRAY['CrossFit', 'HIIT', 'Athletic Performance'], 'CrossFit Level 2', 80.00),
('Lisa Rodriguez', 'lisa.r@gymflow.com', '+1234567803', ARRAY['Nutrition', 'Weight Management'], 'RD', 70.00);

-- Insert sample gym classes
INSERT INTO gym_classes (class_name, instructor_id, class_type, duration_minutes, max_capacity, scheduled_at) VALUES
('Morning HIIT', (SELECT id FROM trainers WHERE name = 'David Chen'), 'HIIT', 45, 15, '2024-01-22T07:00:00Z'),
('Yoga Flow', (SELECT id FROM trainers WHERE name = 'Sarah Williams'), 'Yoga', 60, 20, '2024-01-22T18:00:00Z'),
('Strength Training Basics', (SELECT id FROM trainers WHERE name = 'Mike Johnson'), 'Strength', 60, 12, '2024-01-23T10:00:00Z');

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_trainers_status ON trainers(status);
CREATE INDEX IF NOT EXISTS idx_gym_classes_scheduled_at ON gym_classes(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_class_bookings_customer ON class_bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_class_bookings_class ON class_bookings(class_id);

-- Create trigger for trainers updated_at
CREATE TRIGGER update_trainers_updated_at BEFORE UPDATE ON trainers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
