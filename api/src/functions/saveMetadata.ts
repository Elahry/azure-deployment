import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { getCosmos } from "../lib/cosmos";
import { requireString, requireStringArray } from "../lib/validate";
import { Photo } from "../models";

export async function saveMetadata(req: HttpRequest): Promise<HttpResponseInit> {
  try {
    const photoId = req.params.id;
    if (!photoId) throw new Error("Missing photo id");

    const body = await req.json();
    const creatorId = requireString(body.creatorId, "creatorId");
    const blobUrl = requireString(body.blobUrl, "blobUrl");
    const title = requireString(body.title, "title");
    const caption = requireString(body.caption, "caption");
    const location = requireString(body.location, "location");
    const peoplePresent = requireStringArray(body.peoplePresent ?? [], "peoplePresent");

    const photo: Photo = {
      id: photoId,
      creatorId,
      blobUrl,
      title,
      caption,
      location,
      peoplePresent,
      createdAt: new Date().toISOString(),
      ratingAvg: 0,
      ratingCount: 0
    };

    const { photos } = getCosmos();
    await photos.items.upsert(photo);

    return { status: 200, jsonBody: { ok: true, photo } };
  } catch (e: any) {
    return { status: 400, jsonBody: { error: e.message || "Bad Request" } };
  }
}

app.http("saveMetadata", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "photos/{id}/metadata",
  handler: saveMetadata
});
