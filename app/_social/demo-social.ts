export type DemoProfile={handle:string;name:string;initials:string;rank:'MB'|'MC'|'MD'|'ST';bio:string;relation:'self'|'friend'|'pending'|'none'};
export type DemoProduct={slug:string;brand:string;name:string;price:string;member:string;sold:string};

export const demoProfiles:DemoProfile[]=[
 {handle:'demo-member',name:'มณีแดง ใจดี',initials:'มณี',rank:'MB',bio:'แชร์เรื่องราวสุขภาพและสินค้าที่เลือกใช้ในชีวิตประจำวัน · DEMO',relation:'self'},
 {handle:'praew-preview',name:'แพรว พรีวิว',initials:'พพ',rank:'MC',bio:'ความงามแบบเรียบง่ายและดูแลตัวเองอย่างพอดี',relation:'friend'},
 {handle:'narin-demo',name:'นรินทร์ เดโม',initials:'นด',rank:'MD',bio:'ชอบทดลอง routine ใหม่ ๆ และแบ่งปันสิ่งที่ได้ผล',relation:'pending'},
 {handle:'fah-sample',name:'ฟ้าใส แซมเปิล',initials:'ฟส',rank:'MB',bio:'พื้นที่เล็ก ๆ สำหรับสุขภาพและความสุข',relation:'none'},
 {handle:'pim-review',name:'พิม รีวิว',initials:'พร',rank:'MC',bio:'รีวิวจากประสบการณ์ DEMO อย่างตรงไปตรงมา',relation:'friend'},
 {handle:'ton-preview',name:'ต้น พรีวิว',initials:'ตพ',rank:'ST',bio:'ไลฟ์สไตล์แอคทีฟและสมดุล',relation:'friend'},
 {handle:'may-demo',name:'เมย์ เดโม',initials:'มด',rank:'MB',bio:'ชวนกันดูแลผิวและพักผ่อนให้เพียงพอ',relation:'none'},
 {handle:'kan-sample',name:'กานต์ แซมเปิล',initials:'กส',rank:'MD',bio:'แบ่งปันไอเดียดี ๆ ให้ชุมชน MDG',relation:'friend'}
];

export const demoProducts:DemoProduct[]=[
 {slug:'demo-product',brand:'MDG SELECT',name:'Gentle Balance Cleanser',price:'฿1,200',member:'ราคาสมาชิกตามสิทธิ์',sold:'ขายแล้ว 1.2K · DEMO'},
 {slug:'demo-serum',brand:'LUMIÈRE LAB',name:'Radiance Daily Serum',price:'฿1,590',member:'ราคาสมาชิกตามสิทธิ์',sold:'ขายแล้ว 860 · DEMO'},
 {slug:'demo-wellness',brand:'MDG WELLNESS',name:'Daily Balance Plus',price:'฿890',member:'ราคาสมาชิกตามสิทธิ์',sold:'ขายแล้ว 540 · DEMO'},
 {slug:'demo-sunscreen',brand:'SOLARIS',name:'Daily Shield SPF50',price:'฿750',member:'ราคาสมาชิกตามสิทธิ์',sold:'ขายแล้ว 2.1K · DEMO'}
];

const captions=[
 'วันนี้มาแชร์วิธีดูแลผิวแบบเรียบง่าย พร้อมผลิตภัณฑ์ที่ปักไว้ให้ดูรายละเอียดค่ะ',
 'เริ่มต้นวันใหม่ด้วย routine ที่ทำได้จริง ไม่ต้องมีหลายขั้นตอน',
 'สิ่งเล็ก ๆ ที่ทำสม่ำเสมอ ช่วยให้วันธรรมดารู้สึกดีขึ้น',
 'เพิ่งลองจัดโต๊ะและมุมดูแลตัวเองใหม่ แชร์ไว้เป็นไอเดียค่ะ',
 'ชวนเพื่อนมาดูของที่ใช้อยู่ช่วงนี้ เลือกแบบที่เหมาะกับตัวเองนะคะ',
 'เช้านี้อากาศดี เลยอยากแบ่งปัน routine สั้น ๆ ก่อนเริ่มงาน',
 'การพักให้พอสำคัญไม่แพ้สิ่งที่เราเลือกใช้ในแต่ละวัน',
 'รีวิวแบบ DEMO: เนื้อสัมผัสเบา ใช้ง่ายในวันที่เร่งรีบ',
 'รวมไอเดียของขวัญเล็ก ๆ ที่ดูพรีเมียมและใช้ได้จริง',
 'วันหยุดนี้ลองกลับมาดูแลตัวเองแบบไม่เร่งรีบกันค่ะ'
];
export const demoPosts=captions.map((body,index)=>({id:`post-demo-${index+1}`,author:demoProfiles[index%demoProfiles.length],time:index<2?`${8+index*12} นาที`:`${index} ชม.`,body:`${body} · DEMO / PREVIEW`,product:demoProducts[index%demoProducts.length],likes:14+index*7,comments:2+(index%5),visibility:index%4===0?'FRIENDS':'PUBLIC'}));

export const demoConversations=demoProfiles.slice(1,6).map((profile,index)=>({id:index===0?'demo':`demo-${index+1}`,profile,preview:index%2===0?'ส่งสินค้าให้คุณ':'ขอบคุณสำหรับคำแนะนำค่ะ',time:index===0?'5 นาที':`${index+1} ชม.`,unread:index<2?index+1:0}));
export const demoNotifications=[
 {id:'n1',actor:'แพรว พรีวิว',text:'ส่งคำขอเป็นเพื่อน',time:'2 นาที',group:'today',read:false,target:'/friends'},
 {id:'n2',actor:'พิม รีวิว',text:'ถูกใจโพสต์ของคุณ',time:'10 นาที',group:'today',read:false,target:'/feed'},
 {id:'n3',actor:'นรินทร์ เดโม',text:'แสดงความคิดเห็นในโพสต์ของคุณ',time:'20 นาที',group:'today',read:false,target:'/feed'},
 {id:'n4',actor:'ต้น พรีวิว',text:'ส่งข้อความใหม่',time:'1 ชม.',group:'today',read:true,target:'/chat/demo-4'},
 {id:'n5',actor:'กานต์ แซมเปิล',text:'ตอบรับคำขอเป็นเพื่อน',time:'เมื่อวาน',group:'earlier',read:true,target:'/u/kan-sample'},
 {id:'n6',actor:'เมย์ เดโม',text:'ถูกใจโพสต์ของคุณ',time:'2 วันที่แล้ว',group:'earlier',read:true,target:'/feed'}
] as const;
