import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function verifyRolesSchema() {
  const { data, error } = await supabase
    .from('user_roles')
    .select('user_id, role')
    .limit(1);

  if (error) {
    console.error("Roles Verification Failed:", error.message);
  } else {
    console.log("Roles Schema Success.");
  }
}

verifyRolesSchema();
