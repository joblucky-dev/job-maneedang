import Link from 'next/link';
import {Icon} from '../_social/icons';
import {OfficialMdgLogo} from '../_brand/official-mdg-logo';
import {BackButton} from '../_social/subpage-header';
import {CtaArrow} from '../_social/cta-arrow';

export default function RegistrationChoicePage(){
 return <main className="registration-flow registration-choice-page">
  <BackButton title="สมัครสมาชิก" className="registration-choice-back"/>
  <header className="registration-brand"><OfficialMdgLogo className="registration-logo"/><span><b>มณีแดง</b><small>โอกาสดีๆ เพื่อทุกคน</small></span></header>
  <section className="registration-choice-intro"><p>สมัครสมาชิก</p><h1>เลือกประเภทการสมัคร</h1><span>เลือกให้ตรงกับสถานะของคุณ</span></section>
  <nav className="registration-choice-list" aria-label="ประเภทการสมัครสมาชิก">
   <Link href="/register/new" className="registration-choice-card"><span className="registration-choice-icon"><Icon name="userPlus"/></span><span><b>สมัครสมาชิกใหม่</b><small>สำหรับผู้ที่ไม่เคยเป็นสมาชิกมณีแดงมาก่อน</small></span><CtaArrow/></Link>
   <Link href="/register/legacy" className="registration-choice-card legacy"><span className="registration-choice-icon"><Icon name="send"/></span><span><b>สมาชิกเดิม ย้ายเข้าระบบ</b><small>สำหรับผู้ที่เคยเป็นสมาชิกและมีรหัสสมาชิกเดิม</small></span><CtaArrow/></Link>
  </nav>
  <aside className="registration-care"><Icon name="personCare"/><div><b>มณีแดงดูแลสมาชิกทุกคน</b><p>ไม่ว่าคุณจะเป็นสมาชิกใหม่หรือสมาชิกเดิม เราพร้อมดูแลและสนับสนุนคุณให้เติบโตไปด้วยกัน</p></div></aside>
 </main>
}
