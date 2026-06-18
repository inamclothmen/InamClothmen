import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testSubmit() {
  const shopifyCustomerId = "gid://shopify/Customer/273181998874";
  const productId = "gid://shopify/Product/123456789";
  
  const payload = { 
    product_id: productId, 
    user_id: shopifyCustomerId,
    user_email: "test_customer@example.com",
    user_name: "John Doe",
    rating: 5,
    review: "This is a test review using a Shopify Customer ID format.",
    is_edited: false
  };
  
  console.log("Review Payload:", payload);

  const { data, error } = await supabase
    .from('product_reviews')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error("Insert error:", error.message);
  } else {
    console.log("Insert success!", data);
  }
}

testSubmit();
