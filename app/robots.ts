import type { MetadataRoute } from 'next';
export const dynamic='force-static';

export default function robots():MetadataRoute.Robots{
  if(process.env.NEXT_PUBLIC_APP_ENV==='preview'&&process.env.NEXT_PUBLIC_PREVIEW_MODE==='true') return {rules:{userAgent:'*',disallow:'/'}};
  return {rules:{userAgent:'*',allow:'/'}};
}
