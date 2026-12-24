// QA-only: Redis runs on an isolated CI service. Never point at production.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { reserveQuota, protectLocal, quotaConfig } from '../server/ai/quota'
import { handleChat } from '../server/ai/handler'
import { consumeChat } from '../src/ai/protocol'
const env={AI_ENABLED:'true',GROQ_API_KEY:'qa-fake',GROQ_MODEL:'openai/gpt-oss-20b',UPSTASH_REDIS_REST_URL:'https://test.upstash.io',UPSTASH_REDIS_REST_TOKEN:'qa-fake'}
const config=quotaConfig(env)!
const cli=(...args:string[])=>execFileSync('redis-cli',['-h','127.0.0.1','-p','6379','--raw',...args],{encoding:'utf8'}).trim()
const request=(message:string,ip='203.0.113.10')=>new Request('https://dsa05.vercel.app/api/ai/chat',{method:'POST',headers:{origin:'https://dsa05.vercel.app','content-type':'application/json','x-forwarded-for':ip},body:JSON.stringify({message})})
let providerCalls=0
const transport:typeof fetch=async(input,init)=>{
  if(String(input).includes('.upstash.io')){
    const command=JSON.parse(String(init?.body)) as (string|number)[]
    const output=cli(...command.map(String))
    const result=Number(output)
    assert(Number.isInteger(result),output)
    return Response.json({result})
  }
  providerCalls++
  throw Error('No provider traffic is permitted in isolated Redis QA')
}
const clear=()=>assert.equal(cli('FLUSHDB'),'OK')
const prefix='dsa05:{ai-v1}:'
const minute=()=>Math.floor(Date.now()/60000)
const day=()=>Math.floor(Date.now()/86400000)
async function verifyLocal(label:string){
  const keys=cli('KEYS',prefix+'*').split('\n').filter(Boolean).sort()
  const before=keys.map(k=>[k,cli('TYPE',k)==='zset'?cli('ZRANGE',k,'0','-1','WITHSCORES'):cli('GET',k)])
  const response=await handleChat(request('What is merge in merge sort?'),env,transport)
  let text=''
  const result=await consumeChat(response,t=>text+=t)
  assert.equal(response.status,200)
  assert.match(text,/two sorted halves/)
  assert(result.sources.some(s=>s.route==='/learn/merge'))
  const after=keys.map(k=>[k,cli('TYPE',k)==='zset'?cli('ZRANGE',k,'0','-1','WITHSCORES'):cli('GET',k)])
  assert.deepEqual(before,after)
  assert.equal(providerCalls,0)
  console.log('ARYAN_REDIS_PASS '+label)
}
for(const [field,value,reason] of [['rpm',4,'rpm'],['rpd',40,'rpd'],['tpm',7000,'tpm'],['tpd',80000,'tpd']] as const){
  clear()
  const suffix=field==='rpm'||field==='tpm'?minute():day()
  cli('SET',prefix+field+':'+suffix,String(value))
  const denied=await reserveQuota(request('x'),config,100,transport)
  assert.equal(denied.allowed,false);assert.equal(denied.reason,reason)
  await verifyLocal(reason+' exhaustion')
}
clear()
const a=await reserveQuota(request('x','203.0.113.11'),config,100,transport)
const b=await reserveQuota(request('x','203.0.113.12'),config,100,transport)
assert(a.allowed&&b.allowed)
const c=await reserveQuota(request('x','203.0.113.13'),config,100,transport)
assert.equal(c.reason,'concurrency')
await verifyLocal('concurrency exhaustion')
await a.release();await b.release()
assert.equal(cli('ZCARD',prefix+'active'),'0')
clear()
cli('SET',prefix+'rpm:'+minute(),'4')
const groq=await reserveQuota(request('x'),config,100,transport)
assert.equal(groq.reason,'rpm')
const secondary=await reserveQuota(request('x'),config,100,transport,1,true,'gemini')
assert(secondary.allowed)
await secondary.release()
assert.equal(cli('GET',prefix+'rpm:'+minute()),'4')
assert.equal(cli('GET',prefix+'gemini:rpm:'+minute()),'1')
console.log('ARYAN_REDIS_PASS provider-specific isolation')
clear()
for(let i=0;i<20;i++)assert((await protectLocal(request('x'),env,transport)).allowed)
assert.equal((await protectLocal(request('x'),env,transport)).allowed,false)
assert.equal(cli('KEYS',prefix+'*'),'')
console.log('ARYAN_REDIS_PASS local abuse budget')
clear()
console.log('ARYAN_REDIS_PASS all isolated checks; provider calls '+providerCalls)
