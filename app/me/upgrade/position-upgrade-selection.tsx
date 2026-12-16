'use client';
import Link from 'next/link';
import {money} from '../../_preview/demo-data';
import {marketplaceText} from '../../_i18n/marketplace-i18n';
import {marketplaceGet,marketplaceQuery,type MarketCategory,type MarketPage} from '../../_marketplace/marketplace-api';
import {isUpgradeCategory} from '../../_marketplace/category-visibility';
import {useEffect,useState} from 'react';
import {translate,type TranslationKey} from '../../_i18n/member-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';
type UpgradeItem={id:string;skuId?:string;skuCode?:string;targetTier:string;productName:string;imageUrl:string;price:string;pv:string;activeDays?:number};
export type UpgradePosition = 'mc' | 'md' | 'st' | 'sst';
class UpgradePolicyUnavailable extends Error {}
const packageIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export async function loadUpgradeItems(signal: AbortSignal): Promise<UpgradeItem[]> {
  const response = await fetch('/api/v1/member/commerce/upgrade-packages', {
    credentials: 'include', cache: 'no-store', signal,
  });
  if (response.status === 409) throw new UpgradePolicyUnavailable();
  if (!response.ok) throw new Error('Upgrade package API unavailable');
  const data: unknown = await response.json();
  if (!Array.isArray(data) || data.some(row =>
    !row || typeof row.id !== 'string' || !packageIdPattern.test(row.id) || typeof row.productName !== 'string' ||
    !/^\/api\/v1\/product-media\/[a-f0-9-]+\/card$/.test(row.imageUrl) ||
    !/^\d+(?:\.\d+)?$/.test(String(row.price)) ||
    !/^\d+(?:\.\d+)?$/.test(String(row.pv)) ||
    (row.activeDays !== undefined && (!Number.isInteger(row.activeDays) || row.activeDays < 0))
  )) throw new Error('Invalid package response');
  return data;
}

async function loadMcProductPreviews(signal: AbortSignal) {
  const categories = await marketplaceGet<MarketCategory[]>('/categories', signal);
  const category = categories.find(isUpgradeCategory);
  if (!category) return [];

  const previews = new Map<string, {id: string; name: string; slug: string; skuCode?: string; imageUrl?: string}>();
  let cursor: string | undefined;
  const visited = new Set<string>();
  do {
    const query = marketplaceQuery({limit: 48, cursor});
    const page = await marketplaceGet<MarketPage>(
      `/categories/${encodeURIComponent(category.slug)}/products?${query}`, signal,
    );
    for (const product of page.items) {
      if (product.category?.slug !== category.slug) continue;
      const image = product.media.find(item => item.isPrimary) ?? product.media[0];
      const imageUrl = image?.cardUrl;
      for (const sku of product.skus) {
        if (!sku.skuCode) continue;
        previews.set(sku.id, {
          id: sku.id,
          name: product.name,
          slug: product.slug,
          skuCode: sku.skuCode,
          imageUrl: imageUrl && /^\/api\/v1\/product-media\/[a-f0-9-]+\/card$/.test(imageUrl) ? imageUrl : undefined,
        });
      }
    }
    cursor = page.nextCursor ?? undefined;
    if (cursor && visited.has(cursor)) throw new Error('Repeated category cursor');
    if (cursor) visited.add(cursor);
  } while (cursor);
  return [...previews.values()];
}

export function PositionUpgradeSelection({position, sessionState}: {
  position: UpgradePosition;
  sessionState: 'authenticated' | 'anonymous' | 'error';
}) {
  const {locale} = useLocalePreference();
  const thai = locale === 'th';
  const rank = position.toUpperCase();
  const t = (key: TranslationKey) => translate(locale, key, {rank});
  const path = `/me/upgrade/${position}`;
  const [result, setResult] = useState<{
    position: UpgradePosition;
    state: 'ready' | 'inactive' | 'error';
    items: UpgradeItem[];
  }>();
  const [mcCatalog, setMcCatalog] = useState<Awaited<ReturnType<typeof loadMcProductPreviews>>>([]);
  useEffect(() => {
    if (sessionState !== 'authenticated' || position !== 'mc') return;
    const controller = new AbortController();
    void loadMcProductPreviews(controller.signal).then(items => {
      if (!controller.signal.aborted) setMcCatalog(items);
    }).catch(() => { if (!controller.signal.aborted) setMcCatalog([]); });
    return () => controller.abort();
  }, [position, sessionState]);
  const current = result?.position === position ? result : undefined;
  const items = current?.items ?? [];
  const catalogOnly = position === 'mc' ? mcCatalog.filter(product =>
    !items.some(item => item.skuId === product.id || item.skuCode === product.skuCode),
  ) : [];
  const format = (value: string, digits = 0) =>
    Number(value).toLocaleString(locale, {minimumFractionDigits: digits});

  useEffect(() => {
    if (sessionState !== 'authenticated') return;
    const controller = new AbortController();
    void loadUpgradeItems(controller.signal).then(packages => {
      if (!controller.signal.aborted) {
        setResult({position, state: 'ready', items: packages.filter(item => item.targetTier === rank)});
      }
    }).catch(error => {
      if (!controller.signal.aborted) {
        setResult({position, state: error instanceof UpgradePolicyUnavailable ? 'inactive' : 'error', items: []});
      }
    });
    return () => controller.abort();
  }, [position, rank, sessionState]);

  return <main className="position-upgrade-page position-upgrade-catalog">
    <SubpageHeader title={t('upgrade.pageTitle')} fallback="/me" />
    {sessionState !== 'authenticated' ? <section className="position-upgrade-empty">
      <h2>{t(sessionState === 'anonymous' ? 'auth.signInRequired' : 'auth.accountError')}</h2>
      <Link className="button" href={sessionState === 'anonymous' ? `/login?returnTo=${encodeURIComponent(path)}` : path}>
        {t(sessionState === 'anonymous' ? 'auth.signIn' : 'auth.retry')}
      </Link>
    </section> : <>
      <section className="position-upgrade-products" aria-labelledby="upgrade-products">
        <header><h2 id="upgrade-products">{thai ? `สินค้าอัปเกรด ${rank}` : `${rank} upgrade products`}</h2></header>
        {!current ? <p role="status">{thai ? 'กำลังตรวจสอบแพ็กเกจ…' : 'Checking packages…'}</p>
          : current.state === 'error' ? <p role="alert">{thai ? 'โหลดแพ็กเกจไม่สำเร็จ กรุณาโหลดหน้าใหม่' : 'Could not load packages. Please reload.'}</p>
          : items.length === 0 ? <div role="status">
            <h3>{thai ? 'แพ็กเกจยังไม่เปิดให้สมัคร' : 'Enrollment is not open yet'}</h3>
            <p>{thai ? 'ระบบยังไม่มีแพ็กเกจที่เปิดใช้งานและผ่านการตรวจสอบราคาและ PV สำหรับตำแหน่งนี้' : 'There is no active package with verified pricing and PV for this position.'}</p>
          </div> : null}
        {(items.length > 0 || catalogOnly.length > 0) && <div className="product-grid">
            {items.map(item => {
              const details = <>
                <div className="product-image"><img src={item.imageUrl} alt="" loading="lazy" style={{width:'100%',height:'100%',objectFit:'contain'}} /></div>
                <div className="product-content">
                  <h3>{item.productName}</h3>
                  {item.skuCode && <div className="muted upgrade-card-sku">SKU {item.skuCode}</div>}
                  <strong>{money(Number(item.price))} <em>{marketplaceText(locale, 'memberPrice')}</em></strong>
                  <p className="product-card-benefits">{format(item.pv)} PV / {item.activeDays ?? '—'} {marketplaceText(locale, 'days')}</p>
                </div>
              </>;
              return <article key={item.id} className="product-card">
                {details}
                <div className="upgrade-card-footer">
                  <small className="stock-ok">{thai ? 'เลือกแพ็กเกจได้' : 'Available to select'}</small>
                  <Link className="upgrade-cart-icon" href={`${path}/cart?package=${encodeURIComponent(item.id)}`}
                    aria-label={thai ? 'เพิ่มลงตะกร้าอัปเกรด' : 'Add to upgrade cart'}>
                    <Icon name="cart" />
                  </Link>
                </div>
              </article>;
            })}
          {catalogOnly.map(product => <article className="product-card" key={product.id}>
            <div className="product-card-link">
              <div className="product-image">{product.imageUrl && <img src={product.imageUrl} alt="" loading="lazy" style={{width:'100%',height:'100%',objectFit:'contain'}} />}</div>
              <div className="product-content"><h3>{product.name}</h3><div className="muted upgrade-card-sku">SKU {product.skuCode}</div></div>
            </div>
            <div className="upgrade-card-footer"><small className="muted">{thai ? 'รอเปิดแพ็กเกจ' : 'Awaiting package activation'}</small></div>
          </article>)}
        </div>}
      </section>
    </>}
  </main>;
}

export function PositionUpgradeCart({ position, sessionState, packageId }: {
  position: UpgradePosition;
  sessionState: 'authenticated' | 'anonymous' | 'error';
  packageId?: string;
}) {
  const { locale } = useLocalePreference();
  const t = (key: TranslationKey) => translate(locale, key);
  const [result, setResult] = useState<{ id: string; position: UpgradePosition; item: UpgradeItem | null; failed?: boolean }>();
  const validId = Boolean(packageId && packageIdPattern.test(packageId));

  useEffect(() => {
    if (sessionState !== 'authenticated' || !packageId || !validId) return;
    const controller = new AbortController();
    void loadUpgradeItems(controller.signal).then(items => {
      if (!controller.signal.aborted) setResult({
        id: packageId, position,
        item: items.find(row => row.id === packageId && row.targetTier === position.toUpperCase()) ?? null,
      });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ id: packageId, position, item: null, failed: !(error instanceof UpgradePolicyUnavailable) });
    });
    return () => controller.abort();
  }, [sessionState, packageId, position, validId]);

  const selected = result?.id === packageId && result?.position === position ? result : undefined;
  const selectionPage = `/me/upgrade/${position}`;
  const item = selected?.item;
  const mt = (key: Parameters<typeof marketplaceText>[1]) => marketplaceText(locale, key);
  const price = item ? money(Number(item.price)) : '';
  const thai = locale === 'th';

  return <main className="market-shell cart-page">
    <div className="section-title">
      <h1>{t('upgrade.cart')}</h1>
      <Link href={selectionPage}>{t('upgrade.selectProducts')}</Link>
    </div>
    {sessionState !== 'authenticated' ? <section className="empty-state">
      <h2>{sessionState === 'anonymous' ? t('auth.signInRequired') : t('auth.accountError')}</h2>
    </section> : !packageId ? <section className="empty-state">
      <h2>{t('upgrade.cartEmpty')}</h2>
    </section> : validId && !selected ? <p role="status">{mt('cartLoading')}</p> : item ? <>
      <section className="cart-group">
        <h2>{position.toUpperCase()}</h2>
        <article className="cart-line">
          <img src={item.imageUrl} alt={item.productName} width={96} height={72} style={{objectFit:'contain'}} />
          <div className="cart-info">
            <b>{item.productName}</b>
            {item.skuCode && <p className="muted">SKU {item.skuCode}</p>}
            <strong>{price}</strong>
            <p>{item.pv} PV / {item.activeDays ?? '—'} {mt('days')}</p>
          </div>
          <b className="line-total">{price}</b>
        </article>
      </section>
      <aside className="cart-summary">
        <div className="summary-total"><span>{mt('systemTotal')}</span><b>{price}</b></div>
        <p>{item.pv} PV / {item.activeDays ?? '—'} {mt('days')}</p>
        <p>{mt('serverValidated')}</p>
        <Link className="button full" href={`/checkout?upgrade=${position.toUpperCase()}&package=${encodeURIComponent(item.id)}`}>
          {thai ? 'เลือกวิธีชำระเงิน' : 'Choose payment method'}
        </Link>
      </aside>
    </> : <p role="alert">{selected?.failed ? 'ตรวจสอบแพ็กเกจไม่สำเร็จ กรุณาเลือกใหม่' : 'แพ็กเกจนี้ยังไม่พร้อมใช้งาน กรุณาเลือกใหม่'}</p>}
  </main>;
}
