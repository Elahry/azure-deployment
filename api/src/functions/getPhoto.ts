import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { getCosmos } from "../lib/cosmos";

export async function getPhoto(req: HttpRequest): Promise<HttpResponseInit> {
  try {
    const id = req.params.id;
    if (!id) return { status: 400, jsonBody: { error: "Missing id" } };

    const { photos, comments, ratings } = getCosmos();

    const photo = await photos.item(id, id).read().then(r => r.resource);
    if (!photo) return { status: 404, jsonBody: { error: "Not found" } };

    const { resources: commentItems } = await comments.items
      .query({
        query: "SELECT * FROM c WHERE c.photoId=@id ORDER BY c.createdAt DESC",
        parameters: [{ name: "@id", value: id }]
      })
      .fetchAll();

    const { resources: ratingItems } = await ratings.items
      .query({
        query: "SELECT * FROM c WHERE c.photoId=@id",
        parameters: [{ name: "@id", value: id }]
      })
      .fetchAll();

    return { status: 200, jsonBody: { photo, comments: commentItems, ratings: ratingItems } };
  } catch (e: any) {
    return { status: 500, jsonBody: { error: e.message || "Server error" } };
  }
}

app.http("getPhoto", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "photos/{id}",
  handler: getPhoto
});
