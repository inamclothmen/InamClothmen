import { shopifyFetch } from "./src/lib/shopifyClient.js";

const query = `
query {
  collection(handle: "home-page") {
    title
    products(first: 10) {
      edges {
        node {
          title
          handle
        }
      }
    }
  }
}
`;

async function run() {
  const data = await shopifyFetch({ query });
  console.log(JSON.stringify(data, null, 2));
}

run();
