/** Only a local absolute path may be used after login. */
export function safeReturnTo(value:string|null):string{
  if(!value || !value.startsWith('/') || value.startsWith('//') ||
     /[\\\u0000-\u001f\u007f]/.test(value) || /%(?:2f|5c|0[0-9a-f]|7f)/i.test(value))return '/me';
  return value;
}
