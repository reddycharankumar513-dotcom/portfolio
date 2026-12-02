import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET as healthGet } from "@/app/api/health/route";
import { GET as codingSummaryGet } from "@/app/api/coding/summary/route";
import { GET as codingGithubGet } from "@/app/api/coding/github/route";
import { POST as contactPost } from "@/app/api/contact/route";
import { GET as adminOverviewGet } from "@/app/api/admin/overview/route";
import { POST as adminMutatePost } from "@/app/api/admin/mutate/route";

describe("API Route Validation & Authorization", () => {
  it("returns health status without leaking secrets", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(typeof json.integrations.firebaseAdmin).toBe("boolean");
    expect(JSON.stringify(json)).not.toContain("PRIVATE_KEY");
  });

  it("validates contact submissions and rejects invalid payloads", async () => {
    const badReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({ name: "A", email: "not-an-email", subject: "Hi", message: "short" }),
      headers: { "Content-Type": "application/json" },
    });
    const badRes = await contactPost(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "Recruiter Test",
        email: "recruiter@example.com",
        organization: "Example Labs",
        purpose: "Internship opportunity",
        subject: "AI/ML Summer Internship",
        message: "We would like to discuss an AI engineering internship opportunity with you.",
        website: "",
      }),
      headers: { "Content-Type": "application/json" },
    });
    const goodRes = await contactPost(goodReq);
    expect(goodRes.status).toBe(200);
    const goodJson = await goodRes.json();
    expect(goodJson.ok).toBe(true);
  });

  it("returns coding summary and GitHub extended endpoints without fabricating stats", async () => {
    const summaryRes = await codingSummaryGet(
      new NextRequest("http://localhost:3000/api/coding/summary")
    );
    expect(summaryRes.status).toBe(200);
    const summaryJson = await summaryRes.json();
    expect(summaryJson.ok).toBe(true);
    expect(summaryJson.summary.totalPlatforms).toBe(6);
    expect(summaryJson.crossPlatformDisclaimer).toContain("multiple platforms");

    const ghRes = await codingGithubGet(
      new NextRequest("http://localhost:3000/api/coding/github")
    );
    expect(ghRes.status).toBe(200);
    const ghJson = await ghRes.json();
    expect(ghJson.ok).toBe(true);
    expect(Array.isArray(ghJson.enrichedRepos)).toBe(true);
  });

  it("blocks unauthenticated requests to admin endpoints", async () => {
    const overviewReq = new NextRequest("http://localhost:3000/api/admin/overview");
    const overviewRes = await adminOverviewGet(overviewReq);
    expect([401, 503]).toContain(overviewRes.status);

    const mutateReq = new NextRequest("http://localhost:3000/api/admin/mutate", {
      method: "POST",
      body: JSON.stringify({ collection: "projects", action: "delete", id: "x" }),
      headers: { "Content-Type": "application/json" },
    });
    const mutateRes = await adminMutatePost(mutateReq);
    expect([401, 503]).toContain(mutateRes.status);
  });
});
