import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPair,SignJWT} from 'jose'
import {identity} from '../api/account.js'
const {privateKey,publicKey}=await generateKeyPair('RS256')
const now=Math.floor(Date.now()/1000)
const sign=p=>new SignJWT({iss:'https://securetoken.google.com/app',sub:'example',email:'example@college.edu',email_verified:true,auth_time:now,aud:'app',exp:now+300,firebase:{sign_in_provider:'password'},...p}).setProtectedHeader({alg:'RS256'}).setIssuedAt().sign(privateKey)
for(const email of ['student@college.edu','user@gmail.com','name@outlook.com'])test('accept verified '+email,async()=>assert.equal((await identity(await sign({email}),'app',publicKey)).email,email))
for(const change of [{email_verified:false},{aud:'other'},{exp:1},{firebase:{sign_in_provider:'anonymous'}},{iss:'other'},{sub:''}])test('reject '+Object.keys(change)[0],async()=>assert.rejects(identity(await sign(change),'app',publicKey)))
