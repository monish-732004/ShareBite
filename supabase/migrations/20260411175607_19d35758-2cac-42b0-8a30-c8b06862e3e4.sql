
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('institution', 'ngo', 'volunteer', 'admin');

-- Create donation status enum
CREATE TYPE public.donation_status AS ENUM ('pending', 'accepted', 'assigned', 'picked_up', 'delivered', 'expired');

-- Create volunteer role enum
CREATE TYPE public.volunteer_role AS ENUM ('volunteer', 'driver');

-- Create food type enum
CREATE TYPE public.food_type AS ENUM ('veg', 'non_veg');

-- User roles table (separate from profiles per security best practices)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Institutions table
CREATE TABLE public.institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  institution_name TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  location TEXT NOT NULL,
  safety_confirmed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;

-- NGOs table
CREATE TABLE public.ngos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  ngo_name TEXT NOT NULL,
  area TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ngos ENABLE ROW LEVEL SECURITY;

-- Volunteers table
CREATE TABLE public.volunteers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT,
  ngo_name TEXT,
  volunteer_role volunteer_role NOT NULL DEFAULT 'volunteer',
  availability TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;

-- Donations table
CREATE TABLE public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE NOT NULL,
  food_title TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  remaining_quantity INTEGER NOT NULL CHECK (remaining_quantity >= 0),
  pickup_time_window TEXT NOT NULL,
  preparation_time TIMESTAMPTZ NOT NULL,
  expiration_time TIMESTAMPTZ NOT NULL,
  food_type food_type,
  notes TEXT,
  status donation_status NOT NULL DEFAULT 'pending',
  location TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- Donation acceptances (partial acceptance support)
CREATE TABLE public.donation_acceptances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id UUID REFERENCES public.donations(id) ON DELETE CASCADE NOT NULL,
  ngo_id UUID REFERENCES public.ngos(id) ON DELETE CASCADE NOT NULL,
  quantity_accepted INTEGER NOT NULL CHECK (quantity_accepted > 0),
  status donation_status NOT NULL DEFAULT 'accepted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.donation_acceptances ENABLE ROW LEVEL SECURITY;

-- Assignments table
CREATE TABLE public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  acceptance_id UUID REFERENCES public.donation_acceptances(id) ON DELETE CASCADE NOT NULL,
  volunteer_id UUID REFERENCES public.volunteers(id) ON DELETE CASCADE NOT NULL,
  status donation_status NOT NULL DEFAULT 'assigned',
  picked_up_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- Notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Feedback table
CREATE TABLE public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id UUID REFERENCES public.donations(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to get user role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- Updated at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_institutions_updated_at BEFORE UPDATE ON public.institutions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_ngos_updated_at BEFORE UPDATE ON public.ngos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_volunteers_updated_at BEFORE UPDATE ON public.volunteers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_donations_updated_at BEFORE UPDATE ON public.donations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_acceptances_updated_at BEFORE UPDATE ON public.donation_acceptances FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_assignments_updated_at BEFORE UPDATE ON public.assignments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS POLICIES

-- user_roles: users can read their own role, admins can read all
CREATE POLICY "Users can read own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can read all roles" ON public.user_roles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "System can insert roles" ON public.user_roles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- institutions
CREATE POLICY "Institutions can view own" ON public.institutions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Institutions can insert own" ON public.institutions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Institutions can update own" ON public.institutions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Anyone authenticated can view institutions" ON public.institutions FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage institutions" ON public.institutions FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- ngos
CREATE POLICY "NGOs can view own" ON public.ngos FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "NGOs can insert own" ON public.ngos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "NGOs can update own" ON public.ngos FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Anyone authenticated can view NGOs" ON public.ngos FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage NGOs" ON public.ngos FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- volunteers
CREATE POLICY "Volunteers can view own" ON public.volunteers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Volunteers can insert own" ON public.volunteers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Volunteers can update own" ON public.volunteers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage volunteers" ON public.volunteers FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- donations
CREATE POLICY "Institutions can manage own donations" ON public.donations FOR ALL USING (
  EXISTS (SELECT 1 FROM public.institutions WHERE id = donations.institution_id AND user_id = auth.uid())
);
CREATE POLICY "Authenticated can view donations" ON public.donations FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage all donations" ON public.donations FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- donation_acceptances
CREATE POLICY "NGOs can manage own acceptances" ON public.donation_acceptances FOR ALL USING (
  EXISTS (SELECT 1 FROM public.ngos WHERE id = donation_acceptances.ngo_id AND user_id = auth.uid())
);
CREATE POLICY "Authenticated can view acceptances" ON public.donation_acceptances FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage all acceptances" ON public.donation_acceptances FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- assignments
CREATE POLICY "Volunteers can view own assignments" ON public.assignments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.volunteers WHERE id = assignments.volunteer_id AND user_id = auth.uid())
);
CREATE POLICY "Volunteers can update own assignments" ON public.assignments FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.volunteers WHERE id = assignments.volunteer_id AND user_id = auth.uid())
);
CREATE POLICY "NGOs can create assignments" ON public.assignments FOR INSERT WITH CHECK (
  public.has_role(auth.uid(), 'ngo')
);
CREATE POLICY "Admins can manage assignments" ON public.assignments FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Authenticated can view assignments" ON public.assignments FOR SELECT USING (auth.uid() IS NOT NULL);

-- notifications
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "System can create notifications" ON public.notifications FOR INSERT WITH CHECK (true);

-- feedback
CREATE POLICY "Users can create own feedback" ON public.feedback FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Authenticated can view feedback" ON public.feedback FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage feedback" ON public.feedback FOR ALL USING (public.has_role(auth.uid(), 'admin'));
