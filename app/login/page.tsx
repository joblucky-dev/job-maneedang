'use client';

import {demoMode} from '../_preview/data-mode';
import {MemberLoginForm} from '../_auth/member-login-form';
import {BackButton} from '../_social/subpage-header';
import {OfficialMdgLogo} from '../_brand/official-mdg-logo';

export default function Login() {
  if (demoMode) return <main className="auth auth-login"><BackButton title="MDG" fallback="/"/><div className="preview-chip">DEMO MODE</div><h1>เข้าสู่ระบบ</h1><p className="notice">Demo Mode ไม่เชื่อมบัญชีจริง</p><button className="button" disabled>เข้าสู่ระบบ (Demo)</button></main>;
  return <main className="auth-login-page">
    <BackButton title="เข้าสู่ระบบ" fallback="/"/>
    <header className="auth-official-brand"><OfficialMdgLogo/><span><b>มณีแดง</b><small>MDG Marketplace</small></span></header>
    <MemberLoginForm/>
  </main>;
}
