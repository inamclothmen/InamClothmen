import dotenv from 'dotenv';
dotenv.config({ path: 'D:/Inam/.env' });

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN;
const token = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const endpoint = `https://${domain}/api/2024-01/graphql.json`;

const cartCreateMutation = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl }
      userErrors { field message }
    }
  }
`;

async function run() {
  console.log("=== Testing with Valid Token ===");
  const validRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ 
      query: cartCreateMutation,
      variables: { input: {} }
    })
  }).then(r => r.json());
  console.log(JSON.stringify(validRes, null, 2));

  console.log("\n=== Testing with 'null' string as Customer Access Token ===");
  const invalidRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ 
      query: cartCreateMutation,
      variables: { 
        input: { buyerIdentity: { customerAccessToken: "null" } }
      }
    })
  }).then(r => r.json());
  console.log(JSON.stringify(invalidRes, null, 2));
}

run();
