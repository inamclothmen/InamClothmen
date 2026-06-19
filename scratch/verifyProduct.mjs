import dotenv from 'dotenv';
dotenv.config({ path: 'D:/Inam/.env' });

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN;
const token = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const endpoint = `https://${domain}/api/2024-01/graphql.json`;

const GET_PRODUCTS = `
  query {
    products(first: 50, query: "title:*Pasha Kashmiri White*") {
      edges {
        node {
          id
          title
          variants(first: 5) {
            edges {
              node {
                id
                title
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
        }
      }
    }
  }
`;

async function run() {
  const prodRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query: GET_PRODUCTS })
  }).then(r => r.json());
  
  if (!prodRes.data?.products?.edges?.length) {
    console.log("Product not found. Fetching all products to check names:");
    const allProdRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
      body: JSON.stringify({ query: `{ products(first: 50) { edges { node { title } } } }` })
    }).then(r => r.json());
    console.log(allProdRes.data.products.edges.map(e => e.node.title));
    return;
  }
  
  const product = prodRes.data.products.edges[0].node;
  console.log("=== Found Product ===");
  console.log("Title:", product.title);
  
  const variants = product.variants.edges.map(e => e.node);
  console.log("Available Variants:", JSON.stringify(variants, null, 2));
  
  const variantId = variants[0].id;
  console.log("Resolved Variant ID:", variantId);
  
  console.log("\n=== Attempting cartCreate ===");
  const cartCreateMutation = `
    mutation {
      cartCreate {
        cart { id checkoutUrl }
        userErrors { field message }
      }
    }
  `;
  const cartCreateRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query: cartCreateMutation })
  }).then(r => r.json());
  console.log("Cart Create Response:", JSON.stringify(cartCreateRes, null, 2));
  
  const newCartId = cartCreateRes.data.cartCreate.cart.id;
  
  console.log("\n=== Attempting cartLinesAdd ===");
  const cartLinesAddMutation = `
    mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          id
          checkoutUrl
          lines(first: 5) {
            edges { node { id quantity } }
          }
        }
        userErrors { field message }
      }
    }
  `;
  const addRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ 
      query: cartLinesAddMutation,
      variables: {
        cartId: newCartId,
        lines: [{ merchandiseId: variantId, quantity: 1 }]
      }
    })
  }).then(r => r.json());
  console.log("Add To Cart Response:", JSON.stringify(addRes, null, 2));
}

run();
