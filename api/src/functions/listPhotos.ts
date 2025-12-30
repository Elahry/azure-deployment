import { app, HttpRequest, HttpResponseInit } from "@azure/functions";
import { getCosmos } from "../lib/cosmos";

export async function listPhotos(req: HttpRequest): Promise<HttpResponseInit> {
  try {
    const q = (req.query.get("q") || "").toLowerCase();
    const location = (req.query.get("location") || "").toLowerCase();
    const person = (req.query.get("person") || "").toLowerCase();

    const { photos } = getCosmos();

    const parts: string[] = ["SELECT * FROM c"];
    const where: string[] = [];
    const parameters: any[] = [];

    if (q) {
      where.push("(CONTAINS(LOWER(c.title), @q) OR CONTAINS(LOWER(c.caption), @q))");
      parameters.push({ name: "@q", value: q });
    }
    if (location) {
      where.push("CONTAINS(LOWER(c.location), @loc)");
      parameters.push({ name: "@loc", value: location });
    }
    if (person) {
      where.push("EXISTS(SELECT VALUE p FROM p IN c.peoplePresent WHERE CONTAINS(LOWER(p), @person))");
      parameters.push({ name: "@person", value: person });
    }

    if (where.length) parts.push("WHERE " + where.join(" AND "));
    parts.push("ORDER BY c.createdAt DESC");

    const query = { query: parts.join(" "), parameters };
    const { resources } = await photos.items.query(query).fetchAll();

    return { status: 200, jsonBody: { items: resources } };
  } catch (e: any) {
    return { status: 500, jsonBody: { error: e.message || "Server error" } };
  }
}

app.http("listPhotos", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "photos",
  handler: listPhotos
});
