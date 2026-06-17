import dotenv from 'dotenv';
dotenv.config({ path: 'D:/Inam/.env' });

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN;
const token = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const endpoint = `https://${domain}/api/2024-01/graphql.json`;

const query = `
  query {
    collection(handle: "white-collection") {
      id
      title
      products(first: 250) {
        edges {
          node {
            id
            title
            handle
          }
        }
      }
    }
  }
`;

fetch(endpoint, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Storefront-Access-Token': token,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  },
  body: JSON.stringify({ query })
})
.then(res => res.json())
.then(json => {
  const products = json.data?.collection?.products?.edges || [];
  console.log('Total Products Returned:', products.length);
  products.forEach((edge, index) => {
    console.log(`[${index + 1}] Title: "${edge.node.title}" | Handle: "${edge.node.handle}" | ID: ${edge.node.id}`);
  });
})
.catch(console.error);
