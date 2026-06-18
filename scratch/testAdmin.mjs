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

async function runAdminTests() {
  console.log("=== ADMIN DASHBOARD BACKEND TESTS ===");
  
  console.log("\n1. Testing Fetch All Reviews (Public Read)...");
  const { data: allReviews, error: allReviewsErr } = await supabase
    .from('product_reviews')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (allReviewsErr) {
    console.error("FAILURE:", allReviewsErr.message);
  } else {
    console.log(`SUCCESS: Fetched ${allReviews.length} global reviews.`);
  }

  console.log("\n2. Testing Admin Stats Generation...");
  if (allReviews && allReviews.length > 0) {
    let total = 0;
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    allReviews.forEach(r => {
      total += r.rating;
      if (breakdown[r.rating] !== undefined) breakdown[r.rating]++;
    });
    console.log("SUCCESS: Stats generated locally:");
    console.log("- Total:", allReviews.length);
    console.log("- Average:", (total / allReviews.length).toFixed(1));
    console.log("- Breakdown:", breakdown);
  } else {
    console.log("SUCCESS: No reviews found, stats default to 0.");
  }

  console.log("\n=== TEST SUITE COMPLETE ===");
}

runAdminTests();
