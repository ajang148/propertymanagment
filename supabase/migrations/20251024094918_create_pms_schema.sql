/*
  # Property Management System Database Schema

  ## Overview
  This migration creates a comprehensive database schema for a private Property Management System (PMS)
  designed for property owners and management teams to organize, monitor, and manage multiple housing properties.

  ## 1. New Tables

  ### `profiles`
  User profile information extending Supabase auth.users
  - `id` (uuid, references auth.users) - Primary key
  - `full_name` (text) - User's full name
  - `role` (text) - User role: 'admin', 'staff'
  - `phone` (text) - Contact phone number
  - `is_active` (boolean) - Account active status
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `properties`
  Master property records (buildings, complexes, estates)
  - `id` (uuid) - Primary key
  - `name` (text) - Property name
  - `location` (text) - Physical address
  - `property_type` (text) - Type: 'apartment', 'house', 'estate', 'commercial'
  - `caretaker_name` (text) - Caretaker/supervisor name
  - `caretaker_contact` (text) - Caretaker phone number
  - `total_units` (integer) - Total number of units
  - `notes` (text) - Additional property information
  - `created_by` (uuid) - User who created the record
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `units`
  Individual rental units within properties
  - `id` (uuid) - Primary key
  - `property_id` (uuid) - References properties table
  - `unit_number` (text) - Unit identifier (e.g., "A1", "House 5")
  - `rent_amount` (decimal) - Monthly rent amount
  - `is_occupied` (boolean) - Occupancy status
  - `tenant_name` (text) - Current tenant name
  - `tenant_contact` (text) - Tenant phone number
  - `tenant_email` (text) - Tenant email address
  - `lease_start_date` (date) - Lease start date
  - `lease_end_date` (date) - Lease end date
  - `notes` (text) - Unit-specific notes
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `payments`
  Rent payment records
  - `id` (uuid) - Primary key
  - `unit_id` (uuid) - References units table
  - `property_id` (uuid) - References properties table
  - `amount` (decimal) - Payment amount
  - `payment_date` (date) - Date payment was received
  - `payment_method` (text) - Method: 'cash', 'bank_transfer', 'mobile_money', 'cheque'
  - `payment_status` (text) - Status: 'paid', 'pending', 'late', 'partial'
  - `payment_period` (text) - Period covered (e.g., "January 2025")
  - `receipt_number` (text) - Generated receipt number
  - `notes` (text) - Payment notes
  - `recorded_by` (uuid) - User who recorded the payment
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `messages`
  Internal communication and notifications
  - `id` (uuid) - Primary key
  - `title` (text) - Message title
  - `content` (text) - Message body
  - `message_type` (text) - Type: 'payment_confirmation', 'system_alert', 'general'
  - `related_payment_id` (uuid) - Optional link to payment record
  - `related_property_id` (uuid) - Optional link to property
  - `sender_id` (uuid) - User who sent the message
  - `is_read` (boolean) - Read status
  - `created_at` (timestamptz) - Message timestamp

  ### `system_settings`
  System-wide configuration
  - `id` (uuid) - Primary key
  - `setting_key` (text) - Setting identifier (unique)
  - `setting_value` (text) - Setting value
  - `updated_by` (uuid) - User who last updated
  - `updated_at` (timestamptz) - Last update timestamp

  ## 2. Security

  ### Row Level Security (RLS)
  All tables have RLS enabled with the following policies:

  #### Profiles
  - Authenticated users can view all profiles
  - Users can update their own profile
  - Only admins can insert or delete profiles

  #### Properties
  - Authenticated users can view all properties
  - Admins and staff can insert and update properties
  - Only admins can delete properties

  #### Units
  - Authenticated users can view all units
  - Admins and staff can insert and update units
  - Only admins can delete units

  #### Payments
  - Authenticated users can view all payments
  - Admins and staff can insert and update payments
  - Only admins can delete payments

  #### Messages
  - Authenticated users can view all messages
  - Any authenticated user can insert messages
  - Users can update their own sent messages
  - Only admins can delete messages

  #### System Settings
  - Authenticated users can view settings
  - Only admins can modify settings

  ## 3. Important Notes
  - All monetary values use DECIMAL(10,2) for precision
  - Foreign keys ensure referential integrity
  - Indexes added on frequently queried columns for performance
  - Default values set for boolean and timestamp fields
  - RLS policies enforce role-based access control
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'staff')),
  phone text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create properties table
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL,
  property_type text NOT NULL CHECK (property_type IN ('apartment', 'house', 'estate', 'commercial')),
  caretaker_name text,
  caretaker_contact text,
  total_units integer DEFAULT 0,
  notes text DEFAULT '',
  created_by uuid REFERENCES auth.users,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create units table
CREATE TABLE IF NOT EXISTS units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties ON DELETE CASCADE,
  unit_number text NOT NULL,
  rent_amount decimal(10,2) NOT NULL,
  is_occupied boolean DEFAULT false,
  tenant_name text DEFAULT '',
  tenant_contact text DEFAULT '',
  tenant_email text DEFAULT '',
  lease_start_date date,
  lease_end_date date,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(property_id, unit_number)
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES units ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES properties ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  payment_method text NOT NULL CHECK (payment_method IN ('cash', 'bank_transfer', 'mobile_money', 'cheque')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('paid', 'pending', 'late', 'partial')),
  payment_period text NOT NULL,
  receipt_number text UNIQUE,
  notes text DEFAULT '',
  recorded_by uuid REFERENCES auth.users,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  message_type text NOT NULL DEFAULT 'general' CHECK (message_type IN ('payment_confirmation', 'system_alert', 'general')),
  related_payment_id uuid REFERENCES payments ON DELETE SET NULL,
  related_property_id uuid REFERENCES properties ON DELETE SET NULL,
  sender_id uuid REFERENCES auth.users,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create system_settings table
CREATE TABLE IF NOT EXISTS system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value text NOT NULL,
  updated_by uuid REFERENCES auth.users,
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_units_property_id ON units(property_id);
CREATE INDEX IF NOT EXISTS idx_units_is_occupied ON units(is_occupied);
CREATE INDEX IF NOT EXISTS idx_payments_unit_id ON payments(unit_id);
CREATE INDEX IF NOT EXISTS idx_payments_property_id ON payments(property_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_payments_payment_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Authenticated users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete profiles"
  ON profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Properties policies
CREATE POLICY "Authenticated users can view properties"
  ON properties FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins and staff can insert properties"
  ON properties FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins and staff can update properties"
  ON properties FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins can delete properties"
  ON properties FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Units policies
CREATE POLICY "Authenticated users can view units"
  ON units FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins and staff can insert units"
  ON units FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins and staff can update units"
  ON units FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins can delete units"
  ON units FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Payments policies
CREATE POLICY "Authenticated users can view payments"
  ON payments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins and staff can insert payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins and staff can update payments"
  ON payments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins can delete payments"
  ON payments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Messages policies
CREATE POLICY "Authenticated users can view messages"
  ON messages FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Users can update own messages"
  ON messages FOR UPDATE
  TO authenticated
  USING (auth.uid() = sender_id)
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Admins can delete messages"
  ON messages FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- System settings policies
CREATE POLICY "Authenticated users can view settings"
  ON system_settings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage settings"
  ON system_settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value)
VALUES 
  ('currency', 'USD'),
  ('date_format', 'MM/DD/YYYY'),
  ('company_name', 'Property Management System')
ON CONFLICT (setting_key) DO NOTHING;