'use client';
import {useCallback, useEffect, useRef, useState, type FormEvent} from 'react';
import {AdminShell} from '../admin-shell';
import {companyProductsRequest as request} from '../company-products/company-products-api';
import './upgrade-packages.css';

type Tier = 'MC' | 'MD' | 'ST' | 'SST';
type Package = {targetTier: Tier; name: string; price: string | null; pv: string | null; activeDays: number | null; imageMediaId: string | null; imageUrl: string | null};
type Sku = {id: string; skuCode: string; productName: string; retailPrice: string; productPv: string | null; activeDays: number | null;
  stock: number; imageUrl: string | null; enabled: boolean; canEnable: boolean; availableTiers: Tier[]; revision: string; packages: Package[];
  images: {id: string; name: string; imageUrl: string}[]; reasons: {message: string; href: string; action: string}[]};
type Catalog = {policyApproved: boolean; items: Sku[]};
type Approval = {fingerprint: string; mappingCount: number; targets: Record<Tier, {price: string; pv: string; activeDays: number}>};
const base = '/api/v1/admin/company-upgrade-packages';
const tiers: Tier[] = ['MC', 'MD', 'ST', 'SST'];
const number = (value: string | number | null) => value === null ? '—' : Number(value).toLocaleString('th-TH', {maximumFractionDigits: 2});
const failure = (e: unknown) => e instanceof Error ? e.message : 'บันทึกไม่สำเร็จ กรุณาลองใหม่';

export default function UpgradePackages() {
  const [catalog, setCatalog] = useState<Catalog>({policyApproved: true, items: []});
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false);
  const [error, setError] = useState(''), [message, setMessage] = useState('');
  const [selected, setSelected] = useState<Sku | null>(null), [names, setNames] = useState<Record<string, string>>({});
  const [images, setImages] = useState<Record<string, string | null>>({});
  const [requestId, setRequestId] = useState(''), [approval, setApproval] = useState<Approval | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const load = useCallback(async () => setCatalog(await request<Catalog>(`${base}/sku-settings`)), []);
  useEffect(() => { void load().catch(e => setError(failure(e))).finally(() => setLoading(false)); }, [load]);
  useEffect(() => { if (selected) dialog.current?.showModal(); else dialog.current?.close(); }, [selected]);
  function edit(row: Sku) {
    setError(''); setMessage(''); setNames(Object.fromEntries(row.packages.map(pkg => [pkg.targetTier, pkg.name])));
    setImages(Object.fromEntries(row.packages.map(pkg => [pkg.targetTier, pkg.imageMediaId ?? null])));
    setRequestId(crypto.randomUUID()); setSelected(row);
  }
  async function persist(row: Sku, enabled: boolean, packageNames: Record<string, string>, id: string, packageImages = Object.fromEntries(row.packages.map(pkg => [pkg.targetTier, pkg.imageMediaId ?? null])), saveOnly = false) {
    const result = await request<{available: boolean}>(`${base}/skus/${row.id}/settings`, 'POST', {requestId: id, revision: row.revision, enabled, saveOnly,
      packages: tiers.map(targetTier => ({targetTier, name: packageNames[targetTier], imageMediaId: packageImages[targetTier]}))});
    await load();
    return result;
  }
  async function toggle(row: Sku) {
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try { await persist(row, !row.enabled, Object.fromEntries(row.packages.map(pkg => [pkg.targetTier, pkg.name])), crypto.randomUUID());
      setMessage(`${row.skuCode} · ${row.enabled ? 'ปิดการเสนอสินค้าอัปเกรดแล้ว' : 'เปิดใช้ครบทั้ง 4 ตำแหน่งแล้ว'}`);
    } catch (e) { setError(`${row.skuCode} · ${failure(e)}`); }
    finally { setBusy(false); }
  }
  async function save(event: FormEvent) {
    event.preventDefault(); if (!selected || busy) return;
    setBusy(true); setError(''); setMessage('');
    try { const result = await persist(selected, selected.enabled, names, requestId, images, true); setMessage(`บันทึกแพ็กเกจ ${selected.skuCode} แล้ว${result.available ? '' : ' · การเสนอขายยังรอให้สินค้าผ่านเงื่อนไขและเปิดใช้งาน'}`); setSelected(null); }
    catch (e) { setError(failure(e)); } finally { setBusy(false); }
  }
  async function policyApproval(confirm: boolean) {
    if (busy) return;
    setBusy(true); setError('');
    try {
      if (!confirm) { setApproval(await request<Approval>(`${base}/mapping-preview`)); setRequestId(crypto.randomUUID()); }
      else if (approval) { await request(`${base}/mapping-approval`, 'POST', {fingerprint: approval.fingerprint, requestId, confirm: true});
        await load(); setApproval(null); setMessage('อนุมัตินโยบายและเชื่อมสินค้าอัปเกรดแล้ว'); }
    } catch (e) { setError(failure(e)); } finally { setBusy(false); }
  }
  return <AdminShell><main className="upgrade-admin">
    <header className="upgrade-admin-heading"><div><h1>แพ็กเกจอัปเกรดตำแหน่ง</h1><p>จัดการสินค้าและแพ็กเกจ MC / MD / ST / SST จากที่เดียว</p></div>
      <button type="button" disabled={busy || loading} onClick={() => {setLoading(true); setError(''); void load().catch(e => setError(failure(e))).finally(() => setLoading(false));}}>โหลดใหม่</button></header>
    {error && !selected && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}
    {!catalog.policyApproved && !loading && <section className="panel" id="upgrade-policy"><h2>อนุมัตินโยบายแพ็กเกจบริษัท</h2><p>ตรวจราคา PV และวันสะสมก่อนเปิดสินค้าอัปเกรด</p>
      {!approval ? <button disabled={busy} onClick={() => void policyApproval(false)}>ตรวจนโยบาย</button> : <>
        <div>{tiers.map(tier => <p key={tier}><strong>{tier}</strong> · ฿{number(approval.targets[tier].price)} / {number(approval.targets[tier].pv)} PV / {approval.targets[tier].activeDays} วัน</p>)}</div>
        <p>ใช้นโยบายนี้กับสินค้าที่ผ่านเงื่อนไข และสินค้าใหม่ในหมวดอัปเกรดเมื่อได้รับอนุมัติเผยแพร่</p>
        <button className="button" disabled={busy} onClick={() => void policyApproval(true)}>ยืนยันอนุมัตินโยบาย</button><button disabled={busy} onClick={() => setApproval(null)}>ยกเลิก</button>
      </>}</section>}
    <section className="panel upgrade-admin-catalog" aria-labelledby="upgrade-catalog">
      <div className="upgrade-admin-heading"><h2 id="upgrade-catalog">สินค้าอัปเกรดตำแหน่ง</h2><span>{catalog.items.length} SKU</span></div>
      <p className="upgrade-admin-hint">สวิตช์เปิด/ปิดใช้กับการอัปเกรดตำแหน่งเท่านั้น</p>
      {loading ? <p role="status">กำลังโหลดสินค้า…</p> : !catalog.items.length ? <p>ยังไม่มีสินค้าในหมวดอัปเกรดตำแหน่ง</p> :
        <div className="upgrade-admin-table"><table aria-label="รายการสินค้าอัปเกรด"><thead><tr><th>รูป</th><th>สินค้า / SKU</th><th>ราคาทั่วไป</th><th>PV สินค้า</th><th>วันสะสม</th><th>สต๊อก</th><th>ตำแหน่งที่ใช้ได้</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
          <tbody>{catalog.items.map(row => <tr key={row.id} data-sku={row.skuCode}>
            <td className="upgrade-product-image">{row.imageUrl ? <img src={row.imageUrl} alt={row.productName} width={60} height={60} loading="lazy" /> : <span aria-label="ยังไม่มีรูป">—</span>}</td>
            <td className="upgrade-product-name"><strong>{row.productName}</strong><small>{row.skuCode}</small></td>
            <td data-label="ราคาทั่วไป">฿{number(row.retailPrice)}</td><td data-label="PV สินค้า">{number(row.productPv)}</td><td data-label="วันสะสม">{number(row.activeDays)}</td><td data-label="สต๊อก">{number(row.stock)}</td>
            <td data-label="ตำแหน่งที่ใช้ได้"><div className="upgrade-tier-badges">{tiers.map(tier => <span className={row.availableTiers.includes(tier) ? 'available' : ''} key={tier}>{tier}</span>)}</div></td>
            <td data-label="สถานะ"><span className={`upgrade-state ${row.reasons.length ? 'waiting' : row.enabled ? 'enabled' : ''}`}>{row.reasons.length ? 'รอตรวจข้อมูล' : row.enabled ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</span>
              {row.reasons.map(reason => <small className="upgrade-row-reason" key={reason.message}>{reason.message} · <a href={reason.href}>{reason.action}</a></small>)}</td>
            <td className="upgrade-row-actions"><button type="button" aria-label={`แก้ไข ${row.skuCode}`} disabled={busy} onClick={() => edit(row)}>แก้ไข</button>
              <button className="upgrade-switch" type="button" role="switch" aria-label={`เปิด/ปิดอัปเกรด ${row.skuCode}`} aria-checked={row.enabled} disabled={busy || (!row.enabled && !row.canEnable)} onClick={() => void toggle(row)}><span aria-hidden="true" />{row.enabled ? 'เปิด' : 'ปิด'}</button></td>
          </tr>)}</tbody></table></div>}
    </section>
    <dialog ref={dialog} className="upgrade-admin-dialog" aria-label={selected ? `แก้ไขแพ็กเกจ ${selected.skuCode}` : 'แก้ไขแพ็กเกจ'} onCancel={event => {if (busy) event.preventDefault(); else setSelected(null);}}>
      {selected && <form onSubmit={save}><header className="upgrade-admin-heading"><div><h2>{selected.productName}</h2><p>{selected.skuCode} · แพ็กเกจอัปเกรด</p></div><button type="button" disabled={busy} onClick={() => setSelected(null)}>ปิดฟอร์ม</button></header>
        <p>ราคา PV และวันสะสมตามนโยบายบริษัทที่อนุมัติแล้ว</p>
        {!selected.canEnable && <p className="upgrade-admin-hint">บันทึกรูปและชื่อแพ็กเกจได้ ระหว่างรอแก้ไข: {selected.reasons.map(reason => reason.message).join(' · ')} การบันทึกนี้ไม่อนุมัติหรือเผยแพร่สินค้า</p>}
        <p className="upgrade-admin-hint">เลือกรูปให้ตรงกับตำแหน่งและ PV ของแพ็กเกจ ข้อความที่อยู่ในไฟล์ภาพจะไม่เปลี่ยนตามค่าแพ็กเกจ</p>
        <p className="upgrade-admin-hint">รูปใหม่: <a href="/admin/product-list" target="_blank" rel="noopener noreferrer">เพิ่มและอนุมัติรูปในรายการสินค้า</a> แล้วปิดฟอร์มและกดโหลดใหม่ รูปที่ผ่านการอนุมัติจะปรากฏให้เลือก</p>{error && <p role="alert">{error}</p>}
        <fieldset disabled={busy} className="upgrade-package-fields">{selected.packages.map(pkg => {
          const imageId = images[pkg.targetTier];
          const preview = imageId ? selected.images.find(image => image.id === imageId)?.imageUrl : selected.imageUrl;
          return <section key={pkg.targetTier}>
          <label htmlFor={`package-${pkg.targetTier}`}>แพ็กเกจ {pkg.targetTier}</label><input id={`package-${pkg.targetTier}`} aria-label={`ชื่อแพ็กเกจ ${pkg.targetTier}`} value={names[pkg.targetTier] ?? ''} required minLength={2} maxLength={160} onChange={e => {setNames(previous => ({...previous, [pkg.targetTier]: e.target.value})); setRequestId(crypto.randomUUID());}} />
          <div className="upgrade-package-image">{preview ? <img src={preview} alt={`รูปแพ็กเกจ ${pkg.targetTier}`} width={120} height={120} /> : <span>รูปนี้ยังไม่พร้อมใช้งาน</span>}</div>
          <label htmlFor={`package-image-${pkg.targetTier}`}>รูปแพ็กเกจ {pkg.targetTier}</label>
          <select id={`package-image-${pkg.targetTier}`} value={imageId ?? ''} onChange={e => {setImages(previous => ({...previous, [pkg.targetTier]: e.target.value || null})); setRequestId(crypto.randomUUID());}}>
            <option value="">ใช้รูปหลักของสินค้า (ใช้ร่วมกัน)</option>
            {imageId && !selected.images.some(image => image.id === imageId) && <option value={imageId} disabled>รูปเดิมไม่พร้อมใช้งาน กรุณาเลือกใหม่</option>}
            {selected.images.map((image, index) => <option key={image.id} value={image.id}>{index + 1}. {image.name}</option>)}
          </select>
          <dl><div><dt>ราคาแพ็กเกจ</dt><dd>{pkg.price === null ? 'รออนุมัติ' : `฿${number(pkg.price)}`}</dd></div><div><dt>PV</dt><dd>{number(pkg.pv)}</dd></div><div><dt>วันสะสม</dt><dd>{number(pkg.activeDays)}</dd></div></dl>
        </section>})}</fieldset><div className="upgrade-form-footer"><p>ราคาขายทั่วไป ฿{number(selected.retailPrice)}</p><button className="button" disabled={busy || !requestId}>{busy ? 'กำลังบันทึก…' : 'บันทึก'}</button></div>
      </form>}
    </dialog>
  </main></AdminShell>;
}
