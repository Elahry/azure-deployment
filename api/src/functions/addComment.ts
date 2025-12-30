import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { v4 as uuid } from "uuid";
import { getCosmos } from "../lib/cosmos";
import { requireString } from "../lib/validate";
import { Comment } from "../models";

export async function addComment(req: HttpRequest): Promise<HttpResponseInit> {
  try {
    const photoId = req.params.id;
    if (!photoId) throw new Error("Missing photo id");

    const body = await req.json();
    const userId = requireString(body.userId, "userId");
    const text = requireString(body.text, "text");

    const c: Comment = {
      id: uuid(),
      photoId,
      userId,
      text,
      createdAt: new Date().toISOString()
    };

    const { comments } = getCosmos();
    await comments.items.create(c);

    return { status: 200, jsonBody: { ok: true, comment: c } };
  } catch (e: any) {
    return { status: 400, jsonBody: { error: e.message || "Bad Request" } };
  }
}

app.http("addComment", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "photos/{id}/comments",
  handler: addComment
});
