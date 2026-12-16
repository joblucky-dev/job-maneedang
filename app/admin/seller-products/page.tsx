'use client';
import {AdminShell} from '../admin-shell';
import {SellerProductReview} from './seller-product-review';
import '../company-products/company-products.css';
import '../product-list/product-list.css';
import './seller-products.css';

export default function SellerProductsPage(){return <AdminShell><SellerProductReview/></AdminShell>}
