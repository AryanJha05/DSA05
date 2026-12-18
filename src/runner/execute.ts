import { newQuickJSWASMModuleFromVariant, shouldInterruptAfterDeadline } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-singlefile-cjs-release-sync'
import { instrument } from './instrument'
// This prelude runs entirely inside QuickJS. It has no browser capabilities.
const prelude = `
"use strict";
const __ykEvents=[], __ykLog=[];
let __ykCut=false, __ykLine=1, __ykBudget=0;
function __ykCell(v){
 if(typeof v==="string") return v.slice(0,80);
 if(v===null||typeof v==="boolean"||Number.isFinite(v))return v;
 return typeof v==="undefined"?"undefined":"…";
}
function __ykStep(line,op,pairs,manual,indices=[]){
 __ykLine=line;
 if(__ykEvents.length>=400||__ykBudget>=300000){__ykCut=true;return}
 const array=manual??pairs.find(p=>Array.isArray(p[1]))?.[1]??[];
 const snapshot=Array.isArray(array)?array.slice(0,32).map(__ykCell):[];
 const variables=pairs.filter(p=>!Array.isArray(p[1])&&typeof p[1]!=="function").slice(0,10).map(([k,v])=>[k.slice(0,40),__ykCell(v)]);
 const event={version:1,line,operation:String(op).slice(0,50)||"step",snapshot,variables,indices:indices.filter(i=>Number.isInteger(i)&&i>=0&&i<snapshot.length).slice(0,8)};
 __ykBudget+=JSON.stringify(event).length;
 __ykEvents.push(event)
}
function __ykManual(line,op,array,indices=[],vars={}){
 if(!Array.isArray(array)||!Array.isArray(indices))throw Error("Use trace(label, array, indices, variables)")
 __ykStep(line,op,Object.entries(vars),array,indices)
}
const console={log(...args){
 if(__ykLog.length>=20){__ykCut=true;return}
 __ykLog.push(args.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" ").slice(0,256))
}};
`
export async function execute(code: string, input: string, typed: boolean) {
  if (input.length > 8000) throw Error('Input too large')
  JSON.parse(input)
  const program = instrument(code, typed)
  const vm = await newQuickJSWASMModuleFromVariant(variant)
  const script =
    prelude +
    `
let __ykOutput="",__ykError="";
try{
 ${program}
 const __ykValue=solve(JSON.parse(${JSON.stringify(input)}));
 if(__ykValue&&typeof __ykValue.then==="function")throw Error("Use a synchronous solve function")
 const __ykText=JSON.stringify(__ykValue)??"undefined";
 if(__ykText.length>10000) throw Error("Result exceeds 10,000 characters");
 __ykOutput=__ykText;
 __ykStep(__ykLine,"result",[["result",__ykValue]],__ykValue);
}catch(e){
 __ykError=String(e?.message??e).slice(0,500)||"Program failed";
 __ykStep(__ykLine,"error",[["message",__ykError]])
}
JSON.stringify({version:1,output:__ykOutput,error:__ykError,events:__ykEvents,log:__ykLog,truncated:__ykCut})
`
  const output = vm.evalCode(script, {
    memoryLimitBytes: 16 * 1024 * 1024,
    maxStackSizeBytes: 512 * 1024,
    shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 1700),
  })
  if (typeof output !== 'string' || output.length > 500000) throw Error('Invalid output')
  return output
}
