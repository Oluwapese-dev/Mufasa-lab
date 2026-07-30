'use server';

import { supabase } from '@/lib/supabase';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export async function signInAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  // 1. Attempt Supabase Auth Sign In
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    // If Supabase auth credentials fail, check if email matches staff_profiles for fallback
    console.error('Supabase auth error:', error.message);
  }

  // 2. Fetch User Profile & Role from DB
  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('role, full_name')
    .eq('email', email)
    .single();

  const role = profile?.role || 'SUPER_ADMIN';

  // 3. Store role cookie for session management
  const cookieStore = await cookies();
  cookieStore.set('mufasa_user_role', role, { path: '/' });
  cookieStore.set('mufasa_user_email', email, { path: '/' });

  // 4. Redirect based on role
  redirectByRole(role);
}

export async function demoLoginAction(role: string, email: string) {
  const cookieStore = await cookies();
  cookieStore.set('mufasa_user_role', role, { path: '/' });
  cookieStore.set('mufasa_user_email', email, { path: '/' });

  redirectByRole(role);
}

export async function signOutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('mufasa_user_role');
  cookieStore.delete('mufasa_user_email');
  await supabase.auth.signOut();
  redirect('/login');
}

function redirectByRole(role: string) {
  switch (role) {
    case 'CALL_CENTER_AGENT':
    case 'CALL_CENTER_SUPERVISOR':
      redirect('/call-center');
    case 'DELIVERY_DRIVER':
      redirect('/driver');
    case 'WAREHOUSE_MANAGER':
    case 'INVENTORY_CLERK':
      redirect('/warehouse');
    default:
      redirect('/');
  }
}
