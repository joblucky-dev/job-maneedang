'use client';

import Link from 'next/link';
import {usePathname, useRouter} from 'next/navigation';
import {useState, type FormEvent} from 'react';
import {useLocalePreference} from '../_i18n/locale-preference';
import {classifyLoginFailure, type LoginErrorKind} from '../login/login-response';
import {PasswordField} from './password-field';
import {safeReturnTo} from './return-to';
import {CtaArrow} from '../_social/cta-arrow';
import {clearCurrentSessionLogoutMarker} from './current-session-logout';

type Props = {
  returnTo?: string | null;
  surface?: 'page' | 'me';
};

const copy = {
  th: {
    welcomeKicker: 'MANEEDANG',
    welcomeTitleBefore: 'ยินดีต้อนรับสู่',
    welcomeTitleBrand: 'มณีแดง',
    welcomeDescription: 'เข้าสู่ระบบเพื่อดูข้อมูลสมาชิก คำสั่งซื้อ กระเป๋า รายได้ ทีม และสิทธิ์ของคุณ',
    title: 'เข้าสู่ระบบ',
    hint: 'ใช้บัญชีสมาชิก MDG ของคุณ',
    memberCode: 'รหัสสมาชิก',
    memberCodePlaceholder: 'กรอกรหัสสมาชิก',
    password: 'รหัสผ่าน',
    passwordPlaceholder: 'กรอกรหัสผ่าน',
    showPassword: 'แสดงรหัสผ่าน',
    hidePassword: 'ซ่อนรหัสผ่าน',
    forgotPassword: 'ลืมรหัสผ่าน?',
    submit: 'เข้าสู่ระบบ',
    submitting: 'กำลังเข้าสู่ระบบ…',
    separator: 'หรือ',
    register: 'สมัครสมาชิก',
    credentialsError: 'รหัสสมาชิกหรือรหัสผ่านไม่ถูกต้อง',
    serviceError: 'ระบบเข้าสู่ระบบขัดข้องชั่วคราว กรุณาลองใหม่ภายหลัง',
  },
  en: {
    welcomeKicker: 'MANEEDANG',
    welcomeTitleBefore: 'Welcome to',
    welcomeTitleBrand: 'Maneedang',
    welcomeDescription: 'Sign in to view your member information, orders, wallets, earnings, team, and benefits.',
    title: 'Sign In',
    hint: 'Use your MDG member account',
    memberCode: 'Member Code',
    memberCodePlaceholder: 'Enter member code',
    password: 'Password',
    passwordPlaceholder: 'Enter password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    forgotPassword: 'Forgot password?',
    submit: 'Sign In',
    submitting: 'Signing in…',
    separator: 'or',
    register: 'Register',
    credentialsError: 'Incorrect member code or password',
    serviceError: 'Sign-in service is temporarily unavailable. Please try again later.',
  },
} as const;

export function MemberLoginForm({returnTo, surface = 'page'}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const {locale} = useLocalePreference();
  const text = copy[locale];
  const [state, setState] = useState<'idle' | 'loading' | LoginErrorKind>('idle');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'loading') return;
    setState('loading');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({
          memberCode: String(form.get('memberCode') ?? '').trim().toUpperCase(),
          password: String(form.get('password') ?? ''),
        }),
      });
      if (!response.ok) {
        setState(classifyLoginFailure(response.status));
        return;
      }
      clearCurrentSessionLogoutMarker(window.sessionStorage);
      const queryReturnTo = typeof window === 'undefined'
        ? null
        : new URLSearchParams(window.location.search).get('returnTo');
      const destination = safeReturnTo(returnTo ?? queryReturnTo);
      const destinationPath = destination.split(/[?#]/, 1)[0] ?? '/me';
      if (pathname === destinationPath) {
        window.location.replace(destination);
        return;
      }
      router.replace(destination);
    } catch {
      setState('service');
    }
  };

  const error = state === 'credentials'
    ? text.credentialsError
    : state === 'service'
      ? text.serviceError
      : null;

  return <div className={`member-direct-login member-direct-login--${surface}`} data-locale={locale}>
    {surface === 'me' && <header className="member-direct-welcome">
      <span>{text.welcomeKicker}</span>
      <h1>{text.welcomeTitleBefore} <strong>{text.welcomeTitleBrand}</strong></h1>
      <p>{text.welcomeDescription}</p>
    </header>}
    <section className="member-direct-login-card" aria-labelledby={`member-login-title-${surface}`}>
      <header>
        <i aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>
        </i>
        <span><h2 id={`member-login-title-${surface}`}>{text.title}</h2><p>{text.hint}</p></span>
      </header>
      <form onSubmit={submit} noValidate={false}>
        <label>{text.memberCode}
          <input name="memberCode" type="text" autoComplete="username" autoCapitalize="characters" placeholder={text.memberCodePlaceholder} minLength={2} maxLength={64} required/>
        </label>
        <label htmlFor={`member-login-password-${surface}`}>{text.password}</label>
        <PasswordField id={`member-login-password-${surface}`} autoComplete="current-password" placeholder={text.passwordPlaceholder} showLabel={text.showPassword} hideLabel={text.hidePassword}/>
        <Link className="member-forgot-password" href="/forgot-password">{text.forgotPassword}</Link>
        {error && <p className="member-login-error-message" role="alert">{error}</p>}
        <button className="button member-direct-login-submit" disabled={state === 'loading'} aria-busy={state === 'loading'}>{state === 'loading' ? text.submitting : text.submit}<CtaArrow/></button>
      </form>
      <div className="member-login-separator"><span>{text.separator}</span></div>
      <Link className="member-direct-register" href="/register"><span aria-hidden="true">＋</span>{text.register}<CtaArrow/></Link>
    </section>
  </div>;
}
