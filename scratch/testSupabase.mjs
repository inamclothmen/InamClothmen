import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function runTests() {
  console.log("=== SUPABASE QA TEST START ===");
  const testProductId = "gid://shopify/Product/123456789";
  const testHandle = "test-product";

  try {
    // 1. Check Table Structure & Existing Count
    console.log("\n1. FETCHING EXISTING REVIEWS...");
    let { data: initialReviews, error: fetchErr } = await supabase
      .from('product_reviews')
      .select('*')
      .eq('product_id', testProductId);

    if (fetchErr) {
      console.error("Fetch Error (Does table exist?):", fetchErr);
      process.exit(1);
    }
    
    console.log(`Table 'product_reviews' exists.`);
    console.log(`Pre-insert count for ${testProductId}:`, initialReviews.length);
    if (initialReviews.length > 0) {
      console.log("Columns found on existing row:", Object.keys(initialReviews[0]).join(", "));
    }

    // 2. Insert Test Review
    console.log("\n2. EXECUTING LIVE INSERT TEST...");
    const { data: inserted, error: insertErr } = await supabase
      .from('product_reviews')
      .insert([
        {
          product_id: testProductId,
          product_handle: testHandle,
          customer_name: "Test QA User",
          customer_email: "qa@test.com",
          rating: 5,
          review_text: "Supabase live architecture verification test."
        }
      ])
      .select()
      .single();

    if (insertErr) {
      console.error("Insert Error:", insertErr);
      process.exit(1);
    }

    console.log("Insert Success!");
    console.log("Inserted Row ID:", inserted.id);
    console.log("Timestamp:", inserted.created_at);
    console.log("Inserted Object:", inserted);

    // 3. Post-Insert Fetch
    console.log("\n3. FETCHING REVIEWS AFTER INSERT...");
    let { data: postReviews, error: postFetchErr } = await supabase
      .from('product_reviews')
      .select('*')
      .eq('product_id', testProductId);

    if (postFetchErr) {
      console.error("Post-fetch Error:", postFetchErr);
      process.exit(1);
    }

    console.log(`Post-insert count for ${testProductId}:`, postReviews.length);

    // Test Delete to clean up
    console.log("\nCleaning up test row...");
    await supabase.from('product_reviews').delete().eq('id', inserted.id);
    console.log("Cleanup complete.");

    console.log("\n=== SUPABASE QA TEST SUCCESS ===");

  } catch (err) {
    console.error("Unexpected Script Error:", err);
  }
}

runTests();
