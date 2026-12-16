import {Icon} from '../_social/icons';

/** Decorative icons for upgrade cards only; no bonus entitlement or calculation. */
export function UpgradeBenefitIcon({benefit}:{benefit:string}) {
  // Reuse the repository's original three-person artwork for both group bonuses.
  if (benefit==='upgrade.referral'||benefit==='upgrade.uni') return <Icon name="groupThree" className="upgrade-benefit-icon upgrade-benefit-group"/>;
  return <svg className="upgrade-benefit-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {benefit==='income.personal'?<>
      <circle cx="11" cy="9" r="5" fill="#8653c7"/><path d="M2 28v-4a9 9 0 0 1 18 0v4Z" fill="#6833ad"/>
      <path d="m23 11 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z" fill="#ffc928" stroke="#dfa211"/>
    </>:benefit==='upgrade.pairing'?<>
      <path d="M11 18c3-3 7-3 10 0" stroke="#efb425" strokeWidth="2"/>
      <g fill="#e82950"><circle cx="8" cy="10" r="4.5"/><path d="M1 28v-4a7 7 0 0 1 14 0v4Z"/></g>
      <g fill="#7134b7"><circle cx="24" cy="10" r="4.5"/><path d="M17 28v-4a7 7 0 0 1 14 0v4Z"/></g>
    </>:benefit==='upgrade.matching'?<>
      <path d="m2 21 14-7 14 7-14 8Z" fill="#008c57"/><path d="m2 16 14-8 14 8-14 8Z" fill="#0bb177"/>
      <path d="m2 10 14-7 14 7-14 8Z" fill="#16c282"/><path d="m8 10 8-4 8 4-8 4Z" fill="#dcffe8"/>
    </>:benefit==='upgrade.allSale'?<>
      <path d="M4 14h24v16H4Z" fill="#f04469"/><path d="M2 10h28v7H2Z" fill="#ff6782"/><path d="M14 10h4v20h-4Z" fill="#ffc933"/>
      <path d="M16 10C2 11 4-4 16 10Zm0 0C30 11 28-4 16 10Z" stroke="#edb124" strokeWidth="2.5"/>
    </>:benefit==='upgrade.dailyIncome'?<>
      <path d="M15 8h15v15c0 6-15 6-15 0Z" fill="#e9aa00"/><ellipse cx="22.5" cy="8" rx="7.5" ry="4" fill="#ffe26b" stroke="#e9aa00"/>
      <path d="M2 18h16v9c0 5-16 5-16 0Z" fill="#f3bc13"/><ellipse cx="10" cy="18" rx="8" ry="4" fill="#ffe578" stroke="#e9aa00"/>
      <path d="M3 24c4 3 10 3 14 0M17 15c4 2 8 2 12 0M19 21c3 1 6 1 10-1" stroke="#cc9100" strokeWidth="1.5"/>
    </>:<>
      <circle cx="14" cy="18" r="11" fill="#fff" stroke="#d51b37" strokeWidth="3"/><circle cx="14" cy="18" r="6" stroke="#d51b37" strokeWidth="3"/>
      <path d="m14 18 13-13m-1-3v5h5" stroke="#159c92" strokeWidth="3"/>
    </>}
  </svg>;
}
