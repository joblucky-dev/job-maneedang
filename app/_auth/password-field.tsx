'use client';

import {useState} from 'react';

type Props = {
  id: string;
  name?: string;
  autoComplete: 'new-password' | 'current-password';
  minLength?: number;
  placeholder?: string;
  showLabel?: string;
  hideLabel?: string;
};

export function PasswordField({id, name = 'password', autoComplete, minLength = 6, placeholder, showLabel = 'แสดงรหัสผ่าน', hideLabel = 'ซ่อนรหัสผ่าน'}: Props) {
  const [visible, setVisible] = useState(false);
  return <span className="auth-password">
    <input id={id} name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete} placeholder={placeholder} required minLength={minLength} maxLength={128}/>
    <button type="button" className="auth-password-toggle" aria-label={visible ? hideLabel : showLabel} aria-pressed={visible} onClick={() => setVisible(value => !value)}>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/>
        {visible ? <circle cx="12" cy="12" r="3"/> : <path d="m4 20 16-16"/>}
      </svg>
    </button>
  </span>;
}
