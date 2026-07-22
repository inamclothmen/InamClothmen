import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config({ path: ".env" });

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN;
const storefrontAccessToken = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;

const GET_ALL_COLLECTIONS_NAVIGATION = `
  query getAllCollectionsNavigation($first: Int = 250) {
    collections(first: $first) {
      edges {
        node {
          title
          handle
          metafield_nav_parent: metafield(namespace: "custom", key: "navigation_parent") {
            value
          }
          metafield_nav_group: metafield(namespace: "custom", key: "navigation_group") {
            value
          }
          metafield_nav_order: metafield(namespace: "custom", key: "navigation_order") {
            value
          }
        }
      }
    }
  }
`;

async function run() {
  const url = `https://${domain}/api/2024-01/graphql.json`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
    },
    body: JSON.stringify({ query: GET_ALL_COLLECTIONS_NAVIGATION }),
  });
  
  const json = await response.json();
  
  if (json.errors) {
    console.error("GraphQL Errors:", json.errors);
    return;
  }
  
  const edges = json.data.collections.edges;
  console.log(`Found ${edges.length} collections.`);
  
  edges.forEach(({ node }) => {
    const parent = node.metafield_nav_parent?.value;
    const group = node.metafield_nav_group?.value;
    const order = node.metafield_nav_order?.value;
    
    console.log(`\nCollection: ${node.title} (${node.handle})`);
    console.log(`parent = ${parent}`);
    console.log(`group = ${group}`);
    console.log(`order = ${order}`);
  });
}

run();
