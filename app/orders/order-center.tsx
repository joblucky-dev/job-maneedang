'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useLocalePreference } from '../_i18n/locale-preference';
import { translate, type TranslationKey } from '../_i18n/member-i18n';
import { SubpageHeader } from '../_social/subpage-header';
import { orderStatusItems, type OrderStatusItem } from '../me/member-dashboard-model';
import { previewMode } from '../_preview/demo-data';

const labels: Record<OrderStatusItem, TranslationKey> = {
  toPay: 'orders.toPay',
  preparing: 'orders.preparing',
  toReceive: 'orders.toReceive',
  completed: 'orders.completed',
  refundCancelled: 'orders.refundCancelled',
};

type OrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  total: string | number;
  currency: string;
  createdAt: string;
  items?: Array<{id:string;productName:string;imageUrl:string|null}>;
};

export function OrderCenter() {
  const { locale } = useLocalePreference();
  const router = useRouter();
  const [selected, setSelected] = useState<OrderStatusItem>('toPay');
  const t = (key: TranslationKey) => translate(locale, key);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(previewMode ? 'ready' : 'loading');
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const tabRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  useEffect(() => {
    const syncFromLocation = () => {
      const status = new URLSearchParams(window.location.search).get('status') as OrderStatusItem;
      setSelected(orderStatusItems.includes(status) ? status : 'toPay');
    };
    syncFromLocation();
    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, []);

  useEffect(() => {
    tabRefs.current[orderStatusItems.indexOf(selected)]?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [locale, selected]);

  useEffect(() => {
    if (previewMode) {
      setState('ready');
      setOrders([]);
      return;
    }
    const abort = new AbortController();
    const origin = '';
    const status = selected.replace(/[A-Z]/g, (value) => `_${value}`).toUpperCase();
    setState('loading');
    void fetch(`${origin}/api/v1/member/commerce/orders?status=${status}`, {
      credentials: 'include',
      signal: abort.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error('Orders unavailable');
      const result = await response.json() as { items?: OrderSummary[] };
      setOrders(result.items ?? []);
      setState('ready');
    }).catch((error) => {
      if ((error as Error).name !== 'AbortError') setState('error');
    });
    return () => abort.abort();
  }, [selected]);

  const moveTab = (event: KeyboardEvent<HTMLAnchorElement>, currentIndex: number) => {
    let targetIndex: number | undefined;
    if (event.key === 'ArrowRight') targetIndex = (currentIndex + 1) % orderStatusItems.length;
    if (event.key === 'ArrowLeft') targetIndex = (currentIndex - 1 + orderStatusItems.length) % orderStatusItems.length;
    if (event.key === 'Home') targetIndex = 0;
    if (event.key === 'End') targetIndex = orderStatusItems.length - 1;
    if (targetIndex === undefined) return;
    event.preventDefault();
    const status = orderStatusItems[targetIndex];
    tabRefs.current[targetIndex]?.focus();
    setSelected(status);
    router.push(`/orders?status=${status}`);
  };

  return <main className="member-subpage order-center-page">
    <SubpageHeader title={t('orders.title')} fallback="/me" />
    {previewMode && <span>DEMO / PREVIEW</span>}
    <nav className="order-tabs" role="tablist" aria-label={t('orders.title')}>
      {orderStatusItems.map((item, index) => <Link
        role="tab"
        aria-selected={selected === item}
        tabIndex={selected === item ? 0 : -1}
        className={selected === item ? 'active' : ''}
        href={`/orders?status=${item}`}
        onClick={() => setSelected(item)}
        key={item}
        ref={(node) => { tabRefs.current[index] = node; }}
        onKeyDown={(event) => moveTab(event, index)}
      >{t(labels[item])}</Link>)}
    </nav>
    {state === 'loading'
      ? <section className="member-empty order-empty" aria-live="polite"><p>{t('orders.loading')}</p></section>
      : state === 'error'
        ? <section className="member-empty order-empty" role="alert"><p>{t('orders.error')}</p><button type="button" onClick={() => location.reload()}>{t('orders.retry')}</button></section>
        : orders.length
          ? <section className="order-list">{orders.map((order) => <article key={order.id}><b>{order.orderNumber}</b><span>{order.status}</span>{order.items?.map(item=><div key={item.id}>{item.imageUrl?<img src={item.imageUrl} alt={item.productName} width="80" height="60" style={{objectFit:'contain'}}/>:<span>ไม่มีรูปสินค้า</span>} {item.productName}</div>)}<strong>{new Intl.NumberFormat(locale === 'th' ? 'th-TH' : 'en-US', { style: 'currency', currency: order.currency }).format(Number(order.total))}</strong></article>)}</section>
          : <section className="member-empty order-empty" aria-live="polite"><h2>{t(labels[selected])}</h2><p>{t('orders.empty')}</p>{previewMode && <small>DEMO / PREVIEW</small>}</section>}
  </main>;
}
