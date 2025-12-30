import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { v4 as uuid } from "uuid";
import { getCosmos } from "../lib/cosmos";
import { requireString, requireStars } from "../lib/validate";
import { Rating } from "../models";

export async function addRating(req: HttpRequest): Promise<HttpResponseInit> {
  try {
    const photoId = req.params.id;
    if (!photoId) throw new Error("Missing photo id");

    const body = await req.json();
    const userId = requireString(body.userId, "userId");
    const stars = requireStars(body.stars);

    const { ratings, photos } = getCosmos();

    const rating: Rating = {
      id: uuid(),
      photoId,
      userId,
      stars,
      createdAt: new Date().toISOString()
    };

    await ratings.items.create(rating);

    const { resources } = await ratings.items
      .query({
        query: "SELECT VALUE c.stars FROM c WHERE c.photoId=@id",
        parameters: [{ name: "@id", value: photoId }]
      })
      .fetchAll();

    const count = resources.length;
    const avg = count ? resources.reduce((a: number, b: number) => a + b, 0) / count : 0;

    const photoResp = await photos.item(photoId, photoId).read();
    const photo = photoResp.resource;
    if (photo) {
      photo.ratingCount = count;
      photo.ratingAvg = avg;
      await photos.items.upsert(photo);
    }

    return { status: 200, jsonBody: { ok: true, summary: { avg, count } } };
  } catch (e: any) {
    return { status: 400, jsonBody: { error: e.message || "Bad Request" } };
  }
}

app.http("addRating", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "photos/{id}/ratings",
  handler: addRating
});
