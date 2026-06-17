import dotenv from 'dotenv';
dotenv.config({ path: 'D:/Inam/.env' });

const domain = process.env.VITE_SHOPIFY_STORE_DOMAIN;
const token = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const endpoint = `https://${domain}/api/2024-01/graphql.json`;

const query = `
  query {
    white_collection: collection(handle: "white-collection") {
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
    plain_boski: collection(handle: "plain-boski") {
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
    premium_suiting: collection(handle: "premium-suiting") {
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
    boutique_work: collection(handle: "boutique-work") {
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
    'X-Shopify-Storefront-Access-Token': token
  },
  body: JSON.stringify({ query })
})
.then(res => res.json())
.then(json => console.log(JSON.stringify(json, null, 2)))
.catch(console.error);
