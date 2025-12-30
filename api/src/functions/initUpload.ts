import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { v4 as uuid } from "uuid";
import { makeUploadSasUrl, makeReadUrl } from "../lib/storage";

export async function initUpload(req: HttpRequest, ctx: InvocationContext): Promise<HttpResponseInit> {
  try {
    const body = (await req.json()) as { fileExt?: string; creatorId?: string };
    const creatorId = body.creatorId || "creator-demo";

    const fileExt = (body.fileExt || "jpg").replace(".", "").toLowerCase();
    const photoId = uuid();
    const blobName = `${photoId}.${fileExt}`;

    const uploadUrl = makeUploadSasUrl(blobName, 10);
    const blobUrl = makeReadUrl(blobName);

    return { status: 200, jsonBody: { photoId, blobName, uploadUrl, blobUrl, creatorId } };
  } catch (e: any) {
    return { status: 400, jsonBody: { error: e.message || "Bad Request" } };
  }
}

app.http("initUpload", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "photos/init-upload",
  handler: initUpload
});
