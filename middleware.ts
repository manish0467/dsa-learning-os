import { NextRequest, NextResponse } from "next/server"

// Other sites must not be able to submit forms to the local workspace.
export function middleware(request: NextRequest) {
    if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return NextResponse.next()
    const origin = request.headers.get("origin")
    const host = request.headers.get("host")
    if (origin && origin !== `http://${host}` && origin !== `https://${host}`) {
        return NextResponse.json({ error: "Cross-origin write blocked" }, { status: 403 })
    }
    return NextResponse.next()
}

export const config = { matcher: "/api/:path*" }
