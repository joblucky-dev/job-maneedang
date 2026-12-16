export function corporateLoginError(status:number):string{
  if(status===400)return 'คำขอเข้าสู่ระบบถูกปฏิเสธ กรุณาตรวจ URL และการตั้งค่า Origin ของ Preview';
  if(status===429)return 'ลองใหม่อีกครั้งในภายหลัง';
  if(status>=500)return 'เชื่อมต่อระบบยืนยันตัวตนไม่ได้ กรุณาตรวจสถานะ API';
  return 'เข้าสู่ระบบไม่ได้ กรุณาตรวจสอบบัญชีและสิทธิ์เจ้าของบริษัท';
}
