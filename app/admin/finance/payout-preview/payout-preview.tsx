'use client';

import { useState, type FormEvent } from 'react';
import { previewPayout } from './preview-calculation';

export function PayoutPreview() {
  const [result, setResult] = useState<ReturnType<typeof previewPayout> | null>(null);
  const [error, setError] = useState('');

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setResult(null);
    const gross = new FormData(event.currentTarget).get('gross');
    try {
      if (typeof gross !== 'string' || gross.length > 20) throw new Error('Invalid net');
      setResult(previewPayout(gross));
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      setError(code === 'FRACTIONAL_DEDUCTION' ? 'ยอดหัก 5% มีเศษต่ำกว่าหนึ่งสตางค์ ยังไม่มีวิธีปัดเศษที่ยืนยันสำหรับกรณีนี้' : code === 'INSUFFICIENT_GROSS' ? 'ยอดโบนัสไม่พอหักรายการค่าใช้จ่าย' : 'กรอกยอดโบนัสเป็นบาท โดยใช้ทศนิยมไม่เกิน 2 ตำแหน่ง');
    }
  }

  return <main className="panel">
    <h1>ตรวจตัวอย่างยอดจ่ายโบนัส</h1>
    <p>กรอกยอดรวมโบนัสรายสมาชิกก่อนหัก 5% และค่าโอน 15 บาท ผลลัพธ์เป็นตัวอย่างสำหรับตรวจสอบ</p>
    <form onSubmit={calculate} onInput={() => { setResult(null); setError(''); }}>
      <label htmlFor="payout-net">ยอดรวมโบนัส (บาท)</label>
      <input id="payout-net" name="gross" inputMode="decimal" maxLength={20} required placeholder="1068.00" />
      <button type="submit">คำนวณตัวอย่าง</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {result && <dl aria-live="polite">
      <dt>ยอดรวมโบนัส</dt><dd>{result.grossAmount} บาท</dd>
      <dt>รายการหัก 5%</dt><dd>{result.deduction} บาท</dd>
      <dt>ค่าโอน</dt><dd>{result.transferFee} บาท</dd>
      <dt>ยอดสุทธิหลังหัก</dt><dd>{result.netAmount} บาท</dd>
      <dt>ยอดสมาชิก</dt><dd>{result.memberAmount} บาท</dd>
      <dt>เศษเข้าบริษัท</dt><dd>{result.companyRemainder} บาท</dd>
    </dl>}
  </main>;
}
