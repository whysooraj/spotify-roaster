import { getRoastById } from '@/lib/db';
import { isRoastOwner, toPublicRoast } from '@/lib/owner';
import { NextResponse } from 'next/server';

const ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        if (typeof id !== 'string' || !ID_RE.test(id)) {
            return NextResponse.json({ error: 'Invalid roast ID' }, { status: 400 });
        }

        const roast = await getRoastById(id);

        if (!roast) {
            return NextResponse.json({ error: 'Roast not found' }, { status: 404 });
        }

        return NextResponse.json({
            ...toPublicRoast(roast),
            is_owner: isRoastOwner(request, roast),
        });
    } catch (error) {
        console.error('Error fetching shared roast:', error);
        return NextResponse.json({ error: 'Failed to fetch roast' }, { status: 500 });
    }
}
