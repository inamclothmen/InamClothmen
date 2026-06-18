import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
// We need the service role key to forcefully create a user and grant role, or just use anon key to sign up.
// Let's use the anon key to sign up a test admin.
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testFullAdminDeleteFlow() {
  console.log("1. Signing up a test admin user...");
  const email = `testadmin_${Date.now()}@example.com`;
  const password = "password123";
  
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password
  });
  
  if (signUpError) {
    console.error("Sign up error:", signUpError.message);
    return;
  }
  
  const userId = signUpData.user.id;
  console.log(`Test user created with ID: ${userId}`);
  
  // Notice: to become an admin, we would need to insert into user_roles.
  // But wait, the DELETE policy only checks `TO authenticated`. It doesn't check `user_roles` table in the RLS!
  // Our RLS policy:
  // CREATE POLICY "Allow admin delete reviews" ON product_reviews FOR DELETE TO authenticated USING (true);
  // So ANY authenticated user can delete in the database! The UI checks `user_roles`, but the DB allows any authenticated user.
  
  // Let's create a review first to delete
  console.log("2. Creating a test review as anon...");
  const reviewPayload = {
    product_id: 'gid://shopify/Product/test',
    user_id: 'gid://shopify/Customer/test',
    customer_name: 'Test Customer',
    rating: 5,
    review_text: 'Delete me',
    is_edited: false
  };
  
  // Wait, our previous payload used `user_email`, `user_name`, `review`. Let's use what the service layer uses.
  const servicePayload = {
    product_id: 'gid://shopify/Product/test',
    user_id: 'gid://shopify/Customer/test',
    user_email: 'test@example.com',
    user_name: 'Test',
    rating: 5,
    review: 'Delete me',
    is_edited: false
  };
  
  const { data: insertData, error: insertError } = await supabase
    .from('product_reviews')
    .insert([servicePayload])
    .select()
    .single();
    
  if (insertError) {
    console.error("Insert error:", insertError.message);
    return;
  }
  
  const reviewId = insertData.id;
  console.log(`Review created with ID: ${reviewId}`);
  
  console.log("3. Attempting to delete as authenticated user...");
  const { data: deleteData, error: deleteError } = await supabase
    .from('product_reviews')
    .delete()
    .eq('id', reviewId)
    .select()
    .single();
    
  if (deleteError) {
    console.error("Delete Error:", deleteError.message);
  } else {
    console.log("Delete Success! Deleted row:", deleteData);
  }
}

testFullAdminDeleteFlow();
