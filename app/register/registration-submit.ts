export type RegistrationState = 'idle' | 'submitting' | 'success' | 'error';
export type RegistrationInput = {
  displayName: string;
  phone: string;
  email?: string;
  password: string;
  sponsorChoice: 'NONE' | 'CODE';
  sponsorCode?: string;
};
export type RegistrationUpdate = (state: RegistrationState, message?: string) => void;
export type RegistrationResult={status:'created';memberCode:string}|{status:'error'|'ignored'};

export function registrationValidationError(input: RegistrationInput): string | null {
  if (input.displayName.trim().length < 2 || input.displayName.trim().length > 100) return 'กรุณากรอกชื่อ 2–100 ตัวอักษร';
  if (!/^(?:0[689]\d{8}|(?:\+?66)[689]\d{8})$/.test(input.phone.replace(/[\s().-]/g, ''))) return 'กรุณากรอกเบอร์มือถือให้ถูกต้อง';
  if (input.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return 'กรุณากรอกอีเมลให้ถูกต้อง';
  if (input.password.length < 6 || input.password.length > 128) return 'รหัสผ่านต้องยาว 6–128 ตัวอักษร';
  if (input.sponsorChoice === 'CODE' && !/^MDG[A-Z0-9-]{4,24}$/.test(input.sponsorCode?.trim().toUpperCase() ?? '')) {
    return 'กรุณาตรวจรหัสผู้แนะนำ';
  }
  return null;
}

export function createRegistrationSubmission(fetcher: typeof fetch, apiOrigin: string) {
  let pending = false;
  return async (input: RegistrationInput, update: RegistrationUpdate): Promise<RegistrationResult> => {
    if (pending) return {status:'ignored'};
    pending = true;
    update('submitting');
    try {
      const validation = registrationValidationError(input);
      if (validation) { update('error', validation); return {status:'error'}; }
      const body = {
        displayName: input.displayName.trim(),
        phone: input.phone.trim(),
        ...(input.email?.trim() ? {email: input.email.trim().toLowerCase()} : {}),
        password: input.password,
        sponsorChoice: input.sponsorChoice,
        ...(input.sponsorChoice === 'CODE' ? {sponsorCode: input.sponsorCode!.trim().toUpperCase()} : {}),
      };
      const response = await fetcher(apiOrigin + '/api/auth/register', {
        method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body),
      });
      if (!response.ok) {
        const message = response.status === 429 ? 'ส่งคำขอถี่เกินไป กรุณารอสักครู่'
          : response.status === 400 || response.status === 409 ? 'ข้อมูลสมัครไม่ถูกต้องหรือเบอร์โทรศัพท์นี้ถูกใช้แล้ว กรุณาตรวจข้อมูล'
          : 'ระบบสมัครสมาชิกขัดข้องชั่วคราว กรุณาลองใหม่ภายหลัง';
        update('error', message);
        return {status:'error'};
      }
      const registration=await response.json() as {member?:{memberCode?:string}};
      const memberCode=registration.member?.memberCode?.trim().toUpperCase();
      if(!memberCode||!/^MDG[A-Z0-9]{4,32}$/.test(memberCode)){
        update('error','ระบบสร้างบัญชีแล้วแต่ไม่สามารถยืนยันรหัสสมาชิกได้ กรุณาติดต่อผู้ดูแล');
        return {status:'error'};
      }
      update('success','สร้างบัญชีสำเร็จ');
      return {status:'created',memberCode};
    } catch {
      update('error', 'เชื่อมต่อระบบสมัครสมาชิกไม่ได้ กรุณาลองใหม่ภายหลัง');
      return {status:'error'};
    } finally {
      pending = false;
    }
  };
}
