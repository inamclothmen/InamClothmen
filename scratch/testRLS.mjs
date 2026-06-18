import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error("Missing credentials");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function runTests() {
  console.log("=== SUPABASE AUTH & RLS VERIFICATION ===");
  
  // 1. We will attempt a test insert as a 'guest' using the Anon key directly.
  // Because of RLS "Allow authenticated users insert reviews", this MUST fail.
  console.log("\n1. Testing RLS: Guest Insert...");
  const { data: guestInsert, error: guestErr } = await supabase
    .from('product_reviews')
    .insert([{
      product_id: 'test-123',
      user_id: '123e4567-e89b-12d3-a456-426614174000',
      user_name: 'Guest Hacker',
      rating: 5,
      review: 'I should not be able to do this.'
    }]);
  
  if (guestErr) {
    console.log("SUCCESS: Guest insert correctly blocked by RLS.", guestErr.message);
  } else {
    console.error("FAILURE: Guest was able to insert! RLS is broken.");
  }

  // 2. We will attempt a test fetch as a 'guest'
  // Because of RLS "Allow public read", this MUST succeed.
  console.log("\n2. Testing RLS: Public Read...");
  const { data: publicFetch, error: publicFetchErr } = await supabase
    .from('product_reviews')
    .select('id')
    .limit(1);

  if (publicFetchErr) {
    console.error("FAILURE: Public could not read reviews.", publicFetchErr.message);
  } else {
    console.log("SUCCESS: Public read is working correctly. Rows found:", publicFetch.length);
  }

  console.log("\n=== TEST SUITE COMPLETE ===");
  console.log("To fully verify auth flows, open the browser and interact with the UI.");
}

runTests();
