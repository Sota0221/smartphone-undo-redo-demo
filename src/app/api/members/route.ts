import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.KEITALAB_MEMBER_API_KEY;
  const baseUrl = "https://script.google.com/macros/s/AKfycbzgwQmoPJgKItKHfLyrqeov6utkEj6VzXyWxHlm9Eim3g4wKbLrLXdmsTOq6fkQEN8fUg/exec";
  const url = `${baseUrl}?key=${apiKey}`;

  if (!apiKey) {
    return NextResponse.json(
      { error: "KEITALAB_MEMBER_API_KEY is not set in environment variables." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText}`);
    }

    const data = await response.json();
    
    // The user mentioned "confirming the acquisition format later".
    // I will try to map the data to a standard format if it's an array or has a specific property.
    let members = Array.isArray(data) ? data : data.members || data.data || [];
    
    // Basic mapping to ensure we have name and grade
    const formattedMembers = members.map((m: any, index: number) => ({
      id: m.id || String(index),
      name: m.name || m.name_ja || "Unknown",
      grade: m.grade || m.year || "B4",
    }));

    return NextResponse.json(formattedMembers);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
