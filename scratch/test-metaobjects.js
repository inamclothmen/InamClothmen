import { shopifyFetch } from "../src/lib/shopifyClient.js";

async function test() {
  const typesToTry = ["shop_by_collection", "shop_by_collections", "shopbycollection", "Shop_by_collection", "collection_banner"];
  for (const t of typesToTry) {
    const query = `
      query GetMetaobjects($type: String!) {
        metaobjects(type: $type, first: 20) {
          edges {
            node {
              id
              handle
              type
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
                      altText
                    }
                  }
                  ... on MediaImage {
                    image {
                      url
                      altText
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;
    try {
      const res = await shopifyFetch({ query, variables: { type: t } });
      console.log(`Type "${t}": count =`, res?.metaobjects?.edges?.length);
      if (res?.metaobjects?.edges?.length > 0) {
        console.log(`Data for "${t}":`, JSON.stringify(res.metaobjects.edges, null, 2));
      }
    } catch (e) {
      console.log(`Error for "${t}":`, e.message);
    }
  }
}

test();
