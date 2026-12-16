/** Preserve persisted satang without converting large monetary strings to floating point. */
export function commissionCurrency(value:string){
 const match=/^(-?)(\d+)\.(\d{2})$/.exec(value);if(!match)return 'NOT AVAILABLE';
 return `${match[1]}฿${match[2].replace(/\B(?=(\d{3})+(?!\d))/g,',')}.${match[3]}`;
}
