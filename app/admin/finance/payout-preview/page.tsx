import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { AdminShell } from '../../admin-shell';
import { loadCommissionPreview } from './owner-access';
import { PayoutPreview } from './payout-preview';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const session = (await cookies()).get('mdg_session')?.value;
  const preview = await loadCommissionPreview(session, process.env.NEXT_PUBLIC_API_ORIGIN);
  if (preview === 'OWNER_REQUIRED') redirect('/corporate-owner/login');
  if (!preview) notFound();

  return <AdminShell>
    <section className="panel">
      <h1>ทดสอบคอมมิชชัน {preview.contractVersion}</h1>
      <p>ข้อมูลจำลองสำหรับตรวจสูตร ผลลัพธ์ไม่ใช่ยอดพร้อมจ่าย</p>
      <table>
        <thead><tr><th>ประเภท</th><th>ข้อมูลทดสอบ</th><th>ผลคำนวณ</th></tr></thead>
        <tbody>{preview.cases.map(item => <tr key={item.name}>
          <th scope="row">{item.name}</th><td>{item.basis}</td>
          <td><pre>{JSON.stringify(item.decision.value ?? item.decision.code, null, 2)}</pre></td>
        </tr>)}</tbody>
      </table>
    </section>
    <PayoutPreview />
  </AdminShell>;
}
