export type LoginErrorKind='credentials'|'service';

export function classifyLoginFailure(status:number):LoginErrorKind{
  return status===401?'credentials':'service';
}

export const loginErrorMessage=(kind:LoginErrorKind)=>
  kind==='credentials'
    ? 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจข้อมูลอีกครั้ง'
    : 'ระบบเข้าสู่ระบบขัดข้องชั่วคราว กรุณาลองใหม่ภายหลัง';
