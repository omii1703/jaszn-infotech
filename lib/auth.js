import {SignJWT,jwtVerify} from 'jose';
export const COOKIE='jsi_session';
const key=()=>new TextEncoder().encode(process.env.JWT_SECRET||'');
export const sign=()=>new SignJWT({r:'admin'}).setProtectedHeader({alg:'HS256'}).setExpirationTime('8h').sign(key());
export async function valid(t){try{if(!t||!process.env.JWT_SECRET)return false;await jwtVerify(t,key());return true}catch{return false}}
