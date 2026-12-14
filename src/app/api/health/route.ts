import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/config/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    brand: "BELOKIRI®",
    phase: "PHASE_1_FOUNDATION",
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
