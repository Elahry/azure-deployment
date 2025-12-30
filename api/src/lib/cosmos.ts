import { CosmosClient } from "@azure/cosmos";

const endpoint = process.env.COSMOS_ENDPOINT!;
const key = process.env.COSMOS_KEY!;
const dbName = process.env.COSMOS_DB_NAME || "photosdb";

export const containers = {
  photos: process.env.COSMOS_CONTAINER_PHOTOS || "photos",
  comments: process.env.COSMOS_CONTAINER_COMMENTS || "comments",
  ratings: process.env.COSMOS_CONTAINER_RATINGS || "ratings"
};

export function getCosmos() {
  if (!endpoint || !key) throw new Error("Missing COSMOS_ENDPOINT or COSMOS_KEY");
  const client = new CosmosClient({ endpoint, key });
  const db = client.database(dbName);
  return {
    photos: db.container(containers.photos),
    comments: db.container(containers.comments),
    ratings: db.container(containers.ratings)
  };
}
