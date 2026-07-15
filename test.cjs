const fs = require('fs');
const dotenv = require('dotenv');
dotenv.config();

const url = 'https://' + process.env.VITE_SHOPIFY_STORE_DOMAIN + '/api/2024-01/graphql.json';
const token = process.env.VITE_SHOPIFY_STOREFRONT_TOKEN;

const query = `query { collections(first: 20) { edges { node { handle image { url } } } } }`;

fetch(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Storefront-Access-Token': token
  },
  body: JSON.stringify({ query })
}).then(r => r.json()).then(data => {
  console.log(JSON.stringify(data, null, 2));
}).catch(console.error);
