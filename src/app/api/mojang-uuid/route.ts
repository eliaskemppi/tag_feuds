import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username');
  const uuid = searchParams.get('uuid');

  if (!username && !uuid) {
    return NextResponse.json({ error: 'Either "username" or "uuid" is required' }, { status: 400 });
  }

  try {
    let url: string;

    if (username) {
      // Get UUID from username
      url = `https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`;
    } else {
      // Get current username from UUID
      url = `https://sessionserver.mojang.com/session/minecraft/profile/${encodeURIComponent(uuid!)}`;
    }

    const response = await fetch(url);
    if (!response.ok) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 });
    }

    const data = await response.json();
    return NextResponse.json(data);
    } catch {
    const message = username ? 'Failed to fetch UUID' : 'Failed to fetch username';
    return NextResponse.json({ error: message }, { status: 500 });
    }
}
