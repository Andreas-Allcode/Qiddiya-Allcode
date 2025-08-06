-- ROOMS
create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  room_number text unique not null,
  room_type text check (room_type in ('single', 'double', 'triple', 'quad', 'suite')) not null,
  block text not null,
  floor int,
  capacity int not null,
  current_occupancy int default 0,
  gender_restriction text check (gender_restriction in ('male', 'female', 'mixed')) not null,
  room_quality int check (room_quality in (1,2,3)) default 2,
  amenities text[],
  status text default 'available' check (status in ('available', 'occupied', 'maintenance', 'reserved')),
  notes text
);

-- EMPLOYEES
create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  employee_id text unique not null,
  full_name text not null,
  job_grade text check (job_grade in ('grade_1','grade_2','grade_3','grade_4','grade_5','grade_6','grade_7','grade_8','grade_9','grade_10')) not null,
  nationality text not null,
  city text,
  gender text check (gender in ('male','female')) not null,
  department text not null,
  contact_number text,
  email text,
  hire_date date not null,
  check_in_date date,
  free_days int check (free_days between 1 and 30),
  housing_status text default 'pending' check (housing_status in ('assigned','pending','not_required')),
  priority_score int default 0,
  documents jsonb[]
);

-- ASSIGNMENTS
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade not null,
  room_id uuid references rooms(id) on delete cascade not null,
  assignment_date date not null,
  move_in_date date,
  move_out_date date,
  monthly_deduction numeric not null,
  assignment_type text check (assignment_type in ('automatic','manual','reassignment')) not null,
  status text default 'pending' check (status in ('active','pending','completed','cancelled')),
  assigned_by text,
  notes text
);

-- MAINTENANCE REQUESTS
create table if not exists maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  request_title text not null,
  description text not null,
  category text check (category in ('laundry','food','security','cleaning','electrical','plumbing','air_conditioning','furniture','general')) not null,
  priority text default 'medium' check (priority in ('low','medium','high','urgent')),
  room_id uuid references rooms(id) on delete set null,
  location text,
  submitted_by uuid references employees(id) on delete set null not null,
  status text default 'submitted' check (status in ('submitted','acknowledged','in_progress','completed','escalated','cancelled')),
  assigned_to text,
  estimated_completion date,
  actual_completion date,
  cost numeric,
  admin_notes text,
  escalation_reason text
);

-- DEDUCTIONS
create table if not exists deductions (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade not null,
  deduction_type text default 'housing' check (deduction_type in ('housing')) not null,
  amount numeric not null,
  deduction_month date not null,
  description text,
  status text default 'pending' check (status in ('pending','processed','cancelled')),
  processed_date date,
  notes text
);

-- MEALS
create table if not exists meals (
  id uuid primary key default gen_random_uuid(),
  meal_type text check (meal_type in ('breakfast','lunch','dinner','snack')) not null,
  meal_name text not null,
  description text,
  available_date date not null,
  category text check (category in ('vegetarian','non_vegetarian','vegan','halal')) not null,
  ingredients text[],
  calories int,
  available boolean default true,
  chef_special boolean default false
);

-- TRANSPORTATION ROUTES
create table if not exists transportation_routes (
  id uuid primary key default gen_random_uuid(),
  route_name text not null,
  departure_location text not null,
  destination text not null,
  departure_time time not null,
  arrival_time time,
  vehicle_type text check (vehicle_type in ('bus','van','car','shuttle')) not null,
  capacity int not null,
  current_bookings int default 0,
  schedule_days text[],
  driver_name text,
  driver_contact text,
  active boolean default true,
  notes text
);

-- TRANSFER REQUESTS
create table if not exists transfer_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade not null,
  current_room text not null,
  preferred_room text,
  reason text not null,
  status text default 'pending' check (status in ('pending','approved','rejected','completed')),
  request_date date,
  processed_by text,
  processed_date date,
  admin_notes text,
  approved_room text
);
