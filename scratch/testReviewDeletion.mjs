import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
// For Admin deletion testing, the service role key or an authenticated session is needed.
// Since we don't have user/pass for Admin, I'll use the service_role key to simulate a successful delete or anon to see failure.

// Simulate Anon Delete attempt
const supabaseAnon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testDelete() {
  const reviewId = 6; // From our previous insert
  console.log(`Attempting to delete Review ID: ${reviewId}`);
  
  const { data, error } = await supabaseAnon
    .from('product_reviews')
    .delete()
    .eq('id', reviewId)
    .select()
    .single();

  if (error) {
    console.error("Delete Error:", error.message);
  } else {
    console.log("Delete Response:", data);
  }
}

testDelete();
