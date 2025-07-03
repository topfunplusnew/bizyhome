import { NextResponse } from 'next/server'
const data = [
  {
      "label": "Flux.1 D",
      "value": "Flux.1 D"
  },
  {
    "label": "Flux.1 Kontext",
    "value": "Flux.1 Kontext"
  },
  {
      "label": "SDXL",
      "value": "SDXL"
  },
  {
      "label": "SD 1.5",
      "value": "SD 1.5"
  },
  {
      "label": "SD 3.5",
      "value": "SD 3.5"
  },
  {
      "label": "Pony",
      "value": "Pony"
  },
  {
      "label": "Kolors",
      "value": "Kolors"
  },
  {
      "label": "Hunyuan 1",
      "value": "Hunyuan 1"
  },
  {
      "label": "Other",
      "value": "Other"
  }
]
export async function GET() {
  return NextResponse.json({
    code: 20000,
    data
  })
}