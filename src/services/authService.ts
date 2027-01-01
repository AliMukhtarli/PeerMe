import { getPasswordRecoveryRedirectUrl } from '@/features/auth/recoveryLinking';
import { getSupabaseClient } from '@/lib/supabase';
import { normalizeEmail } from '@/utils/email';
import { validateEmail } from '@/utils/validation';

export type SignUpInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  educationProgramSlug: string;
};

export async function signInWithEmail(email: string, password: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function signUpStudent(input: SignUpInput) {
  const emailError = validateEmail(input.email);
  if (emailError) {
    throw new Error(emailError.key);
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(input.email),
    password: input.password,
    options: {
      data: {
        first_name: input.firstName.trim(),
        last_name: input.lastName.trim(),
        education_program_slug: input.educationProgramSlug,
      },
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function sendPasswordReset(email: string) {
  const emailError = validateEmail(email);
  if (emailError) {
    throw new Error(emailError.key);
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
    redirectTo: getPasswordRecoveryRedirectUrl(),
  });

  if (error) {
    throw error;
  }
}

export async function updatePassword(password: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    throw error;
  }
}

export async function resendVerificationEmail(email: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: normalizeEmail(email),
  });

  if (error) {
    throw error;
  }
}

export async function signOut() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}
