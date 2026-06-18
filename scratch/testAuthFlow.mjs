import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testAuth() {
  const email = `testuser${Date.now()}@gmail.com`;
  console.log(`Creating user ${email}...`);
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password: 'password123'
  });

  if (signUpError) {
    console.log("Signup error:", signUpError.message);
  } else {
    console.log("Sign up successful. Session after signup:", !!signUpData.session);
    console.log("User object:", signUpData.user ? "Present" : "Null");
  }

  console.log("\nSigning in...");
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: 'password123'
  });

  if (signInError) {
    console.error("Sign in error:", signInError);
    return;
  }

  console.log("Sign in successful!");
  console.log("User:", signInData.user.id);
  console.log("Session:", !!signInData.session);
  
  const { data: sessionData } = await supabase.auth.getSession();
  console.log("\nGlobal getSession present:", !!sessionData.session);
}

testAuth();
