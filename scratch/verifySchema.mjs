import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function verifySchema() {
  console.log("=== SCHEMA VERIFICATION START ===");
  
  const { data, error } = await supabase
    .from('product_reviews')
    .select('id, product_id, user_id, user_email, user_name, rating, review, is_edited, created_at, updated_at')
    .limit(1);

  if (error) {
    console.error("Schema Verification Failed:", error.message);
  } else {
    console.log("Schema Verification Success. Columns exist.");
    console.log("Data:", data);
  }
}

verifySchema();
