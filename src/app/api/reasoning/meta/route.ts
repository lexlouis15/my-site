import { NextResponse } from "next/server";

/**
 * Challenge 2, step 1: announce the service.
 * The grader knocks on this door before sending probes. The token proves
 * the service answering is yours.
 */
export async function GET() {
  return NextResponse.json({
    service: "reasoning", // which decision service is answering
    specVersion: "1", // which version of the wire contract it speaks
    studentToken: process.env.SITE_TOKEN, // proves this service is yours
  });
}
