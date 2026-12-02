import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'kaliva-185',
    version: process.env.npm_package_version ?? '0.1.0',
  })
}