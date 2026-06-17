import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: 'D:/Inam/.env' });

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN;
const token = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const endpoint = `https://${domain}/api/2024-01/graphql.json`;

const query = `
  query {
    boutique_work: collection(handle: "boutique-work") { products(first: 5) { edges { node { id } } } }
    premium_suiting: collection(handle: "premium-suiting") { products(first: 5) { edges { node { id } } } }
    sale_discount: collection(handle: "sale-discount") { products(first: 5) { edges { node { id } } } }
    all_season_fabrics: collection(handle: "all-season-fabrics") { products(first: 5) { edges { node { id } } } }
    cotton_plain: collection(handle: "cotton-plain") { products(first: 5) { edges { node { id } } } }
    plain_wash_wear: collection(handle: "plain-wash-wear") { products(first: 5) { edges { node { id } } } }
    white_collection: collection(handle: "white-collection") { products(first: 5) { edges { node { id } } } }
    plain_boski: collection(handle: "plain-boski") { products(first: 5) { edges { node { id } } } }
  }
`;

fetch(endpoint, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Storefront-Access-Token': token
  },
  body: JSON.stringify({ query })
})
.then(res => res.json())
.then(json => {
  for (const [key, val] of Object.entries(json.data)) {
    console.log(`${key}:`, val ? val.products.edges.length : 'NOT FOUND');
  }
})
.catch(console.error);
