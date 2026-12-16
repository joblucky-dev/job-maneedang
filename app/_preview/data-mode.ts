export type DataMode='demo'|'real';

export function resolveDataMode(value=process.env.NEXT_PUBLIC_DATA_MODE):DataMode{
  return value==='demo'?'demo':'real';
}

export const demoMode=resolveDataMode()==='demo';
