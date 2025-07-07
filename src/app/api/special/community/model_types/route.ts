import { NextResponse } from 'next/server';

const modelTypes = [
  { id: 1, name: 'Checkpoint' },
  { id: 2, name: 'LoRA' },
];

const baseModelTypes = [
  { id: 1, name: 'SD 1.5' },
  { id: 2, name: 'SDXL' },
];

export async function GET() {
  return NextResponse.json({
    code: 20000,
    data: modelTypes,
    base_model_types: baseModelTypes,
  });
}
