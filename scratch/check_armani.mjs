const domain = "ipstjh-tv.myshopify.com";
const storefrontAccessToken = "1e8b3b69d68a789d8b8b0a4c3c261148";
const apiVersion = "2024-07";

async function fetchShopify(query) {
  const url = `https://${domain}/api/${apiVersion}/graphql.json`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
    },
    body: JSON.stringify({ query }),
  });
  return res.json();
}

const query = `
  query getHomepageBanners {
    metaobjects(type: "homepage_banner", first: 50) {
      edges {
        node {
          id
          handle
          type
          updatedAt
          fields {
            key
            value
            type
            reference {
              ... on Collection {
                id
                title
                handle
                image {
                  url
                }
              }
              ... on MediaImage {
                image {
                  url
                }
              }
              ... on GenericFile {
                url
              }
            }
          }
        }
      }
    }
  }
`;

fetchShopify(query).then(data => {
  const edges = data?.data?.metaobjects?.edges || [];
  console.log("Metaobjects:");
  edges.forEach((e) => {
    console.log("Handle:", e.node.handle, "UpdatedAt:", e.node.updatedAt);
    e.node.fields.forEach(f => {
      console.log(`  ${f.key}: ${f.value} | ref: ${JSON.stringify(f.reference)}`);
    });
  });
}).catch(console.error);
