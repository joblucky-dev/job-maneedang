/** Compare two-decimal values exactly, without rounding the baht/PV ratio. */
export function requestedPvAllowed(memberBasePrice:string,requestedPv:string|null|undefined):boolean{
  const cents=(value:string)=>{if(!/^\d+(?:\.\d{1,2})?$/.test(value))return null;const [whole,fraction='']=value.split('.');return BigInt(whole)*BigInt(100)+BigInt(fraction.padEnd(2,'0'))};
  const base=cents(memberBasePrice);const pv=cents(requestedPv||'0');
  return base!==null&&pv!==null&&pv*BigInt(5)<=base;
}
