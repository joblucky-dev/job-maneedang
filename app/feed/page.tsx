'use client';

import {useLocalePreference} from '../_i18n/locale-preference';

export default function Page(){
  const {locale}=useLocalePreference();
  const th=locale==='th';
  return <main className="social-shell feed-shell">
    <div className="social-title">
      <div>
        <h1>{th?'ฟีด':'Feed'}</h1>
        <p className="social-muted">Social Commerce</p>
      </div>
    </div>
    <section className="empty-social" role="status">
      <h2>{th?'เร็ว ๆ นี้':'Coming Soon'}</h2>
      <p>{th?'ฟีดชุมชนกำลังเตรียมเปิดให้บริการ':'The community feed is being prepared.'}</p>
    </section>
  </main>;
}
