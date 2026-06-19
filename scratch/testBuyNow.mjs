import dotenv from 'dotenv';
dotenv.config({ path: 'D:/Inam/.env' });

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN;
const token = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const endpoint = `https://${domain}/api/2024-01/graphql.json`;

const query = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        lines(first: 5) {
          edges {
            node {
              id
              quantity
              merchandise {
                ... on ProductVariant {
                  id
                  title
                  product { title }
                }
              }
            }
          }
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;

async function run() {
  const prodRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query: `{ products(first: 1) { edges { node { variants(first: 1) { edges { node { id } } } } } } }` })
  }).then(r => r.json());
  
  const variantId = prodRes.data.products.edges[0].node.variants.edges[0].node.id;

  const cartRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ 
      query, 
      variables: { 
        input: { lines: [{ merchandiseId: variantId, quantity: 2 }] } 
      } 
    })
  }).then(r => r.json());

  console.log("\n--- RAW SHOPIFY CARTCREATE RESPONSE ---");
  console.log(JSON.stringify(cartRes, null, 2));
  
  if (cartRes.data?.cartCreate?.cart) {
    console.log("\n--- REDIRECT CODE USED ---");
    console.log(`window.location.href = "${cartRes.data.cartCreate.cart.checkoutUrl}";`);
  }
}

run();
