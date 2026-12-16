import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {CompanyStockForm} from './company-stock-form';
import './company-products.css';
function Fixture(){const[busy,setBusy]=useState(false),[balances,setBalances]=useState<{onHand:number;reserved:number;available:number}[]>([]);const load=async()=>setBalances([await(await fetch('/balance')).json()]);useEffect(()=>{void load()},[]);return <main className="company-products-ui" style={{maxWidth:900,margin:'auto',padding:16}}><h2>MDG02 — ข้อมูลทดสอบ</h2><CompanyStockForm productId="00000000-0000-4000-8000-000000000001" skuId="00000000-0000-4000-8000-000000000002" balances={balances} disabled={busy} onBusyChange={setBusy} onSaved={load}/></main>};createRoot(document.getElementById('root')!).render(<Fixture/>);
