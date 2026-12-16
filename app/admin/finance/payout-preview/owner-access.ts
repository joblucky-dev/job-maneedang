import { validatedOrigin } from '../../../me/member-dashboard-loader';

export async function canPreviewPayout(
  session: string | undefined,
  origin: string | undefined,
  fetcher: typeof fetch = fetch,
) {
  if (!session || !origin || !/^[A-Za-z0-9._~-]+$/.test(session)) return false;
  try {
    const response = await fetcher(
      `${validatedOrigin(origin)}/api/v1/admin/company-finance/payout-history`,
      {
        headers: { cookie: `mdg_session=${session}`, accept: 'application/json' },
        cache: 'no-store',
        redirect: 'error',
      },
    );
    if (!response.ok) return false;
    const report = await response.json();
    return report?.executionEnabled === false && ['PASS', 'BLOCKED'].includes(report.status);
  } catch {
    return false;
  }
}

type Preview = {
  contractVersion: 'MDG/1.3';
  cases: { name: string; basis: string; decision: { postingAllowed: false; value?: unknown; code?: string } }[];
};

export async function loadCommissionPreview(
  session: string | undefined,
  origin: string | undefined,
  fetcher: typeof fetch = fetch,
): Promise<Preview | 'OWNER_REQUIRED' | null> {
  if (!session || !/^[A-Za-z0-9._~-]+$/.test(session)) return 'OWNER_REQUIRED';
  if (!origin) return null;
  try {
    const response = await fetcher(
      `${validatedOrigin(origin)}/api/v1/admin/company-finance/commission-preview`,
      {
        headers: { cookie: `mdg_session=${session}`, accept: 'application/json' },
        cache: 'no-store', redirect: 'error',
      },
    );
    if (response.status === 401 || response.status === 403) return 'OWNER_REQUIRED';
    if (!response.ok) return null;
    const preview = await response.json();
    if (preview?.contractVersion !== 'MDG/1.3' || preview.executionEnabled !== false ||
        preview.synthetic !== true || !Array.isArray(preview.cases) || preview.cases.length !== 6 ||
        !preview.cases.every((item: Preview['cases'][number]) =>
          typeof item?.name === 'string' && typeof item.basis === 'string' && item.decision?.postingAllowed === false)) {
      return null;
    }
    return preview;
  } catch {
    return null;
  }
}
