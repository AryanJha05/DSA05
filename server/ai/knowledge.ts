import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Entry, Index } from './knowledge-types.js'

let cached: Index | undefined
export function knowledge(): Index {
  if (cached) return cached
  const data = JSON.parse(readFileSync(resolve(process.cwd(), 'server/ai/generated/knowledge.json'), 'utf8')) as Index
  if (data.version !== 1 || !Array.isArray(data.entries) || !data.entries.length) throw Error('Knowledge unavailable')
  return (cached = data)
}
const stop = new Set('a an the what is are can you me my i please how does do to of in on for and or with about find show open take where learn explain again why code java implementation question questions problem problems lesson lessons visualization visualizer algorithm algorithms dsa dsa05 practice give five three two one beginner beginners medium easy hard'.split(' '))
export function normalize(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/\bdp\b/g, 'dynamic programming').replace(/\bbreadth first search\b/g, 'bfs')
    .replace(/\bdepth first search\b/g, 'dfs').replace(/\bhashmap\b/g, 'hashing')
    .replace(/\bgraphs\b/g, 'graph').replace(/\btrees\b/g, 'tree').replace(/\barrays\b/g, 'array')
    .replace(/\bleet code\b|\blc\b/g, 'leetcode')
}
function tokens(s: string) { return normalize(s).split(' ').filter(x => x.length > 1 && !stop.has(x)) }
function near(a: string, b: string) {
  if (a === b) return true
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false
  let i=0,j=0,edits=0
  while(i<a.length && j<b.length) {
    if(a[i]===b[j]) {i++;j++;continue}
    if(++edits>1)return false
    if(a.length>=b.length)i++
    if(b.length>=a.length)j++
  }
  return edits+a.length-i+b.length-j<=1
}
export function search(index: Index, query: string, kind?: Entry['kind'], limit=5): Entry[] {
  const q=normalize(query), words=[...new Set(tokens(query))]
  const number=/\b(leetcode|codeforces|codechef|hackerrank|geeksforgeeks|cses|atcoder)\s*(?:question |problem )?(\d+[a-z]?)\b/.exec(q)
  if(number) return index.entries.filter(e=>e.kind==='problem' && normalize(e.platform||'')===number[1] && normalize(e.number||'')===number[2]).slice(0,limit)
  const level=/\b(easy|medium|hard|beginners?)\b/.exec(q)?.[1]
  const band=level?.startsWith('beginner')?'easy':level
  const platform=['leetcode','codeforces','codechef','hackerrank','geeksforgeeks','cses','atcoder'].find(p=>q.includes(p))
  const records=index.entries.filter(e=>(!kind||e.kind===kind)&&(!band||e.kind!=='problem'||e.level?.toLowerCase()===band)&&(!platform||e.kind!=='problem'||normalize(e.platform||'')===platform))
  const dfs=new Map(words.map(w=>[w,records.filter(e=>tokens(e.keywords).includes(w)).length]))
  return records.map(e=>{
    const title=normalize(e.title), key=normalize(e.keywords), ts=tokens(e.title), ks=tokens(e.keywords)
    let score=0, matched=0
    for(const w of words){
      const weight=1+Math.log((records.length+1)/((dfs.get(w)||0)+1))
      if(ts.includes(w)){score+=5*weight;matched++}
      else if(ks.includes(w)){score+=2*weight;matched++}
      else if(ts.some(t=>near(w,t))){score+=2*weight;matched++}
    }
    if(title && (q===title || (' '+q+' ').includes(' '+title+' ')))score+=30
    if(key===q)score+=25
    if(e.kind==='lesson')score+=matched?2:0
    if(!matched && score===0 && kind==='problem' && (band||platform) && words.every(w=>w===platform))score=1
    return {e,score,matched}
  }).filter(x=>x.score>0 && (words.length<3||x.matched>=Math.ceil(words.length/3)||x.score>=30))
    .sort((a,b)=>b.score-a.score||a.e.id.localeCompare(b.e.id)).slice(0,limit).map(x=>x.e)
}
export function references(index: Index, selected: Entry[]) {
  const ids = new Set<string>()
  const result: {id:string;title:string;route:string;detail:string}[]=[]
  for(const e of selected) {
    if(ids.has(e.id)||result.length>=6)continue
    ids.add(e.id)
    result.push({id:e.id,title:e.title+(e.kind==='visualization'?' · Visualization':e.kind==='lesson'?' · Lesson':''),route:e.route,
      detail:[e.platform,e.number,e.level,e.kind==='problem'?e.tags?.slice(0,3).join(', '):undefined].filter(Boolean).join(' · ')})
  }
  // Resolve only IDs from the authoritative index; no model URLs are accepted.
  return result.filter(r=>index.entries.some(e=>e.id===r.id&&e.route===r.route))
}
export function direct(index:Index, message:string) {
  const q=normalize(message)
  if(/^(hi|hello|hey|thanks|thank you|good morning|good evening)$/.test(q))
    return {text:'Hi! I am Aryan, your DSA05 AI assistant. How can I help with DSA?',entries:[] as Entry[]}
  if(/^(who are you|what is your name|are you aryan|are you aryan jha)$/.test(q))
    return {text:'I am Aryan, the AI learning assistant of DSA05, created by Aryan Jha. I am not the human creator.',entries:[] as Entry[]}
  const nav=/^(?:please )?(?:open|take me to|where (?:is|can i (?:find|change|practice|learn))|show me|find|go to)\s+(.+)$/.exec(q)
  if(!nav)return
  const target=nav[1].replace(/^the /,'').replace(/\bpage$/,'').trim()
  const pages:Record<string,string>={
    playground:'/playground', revision:'/revision', 'interview preparation':'/interview','interview prep':'/interview',
    'my profile':'/profiles', profile:'/profiles', profiles:'/profiles', settings:'/settings', dashboard:'/dashboard',
    roadmap:'/roadmap', bookmarks:'/bookmarks', 'problem library':'/problems', visualizers:'/visualizers'
  }
  const page=pages[target]
  if(page)return {text:'Open this DSA05 resource:',entries:index.entries.filter(e=>e.id==='page:'+page)}
  const exact=index.entries.filter(e=>normalize(e.title)===target && (e.kind==='lesson'||e.kind==='problem'||e.kind==='visualization'))
  const id=/^(leetcode|codeforces|codechef|hackerrank|geeksforgeeks|cses|atcoder) (?:question |problem )?\d+[a-z]?$/.test(target)
  if(id)return {text:'Matching DSA05 practice records:',entries:search(index,target,'problem',5)}
  if(exact.length){
    const chosen=nav[0].startsWith('find')?exact.filter(e=>e.kind==='problem'):exact.filter(e=>e.kind==='lesson'||e.kind==='visualization')
    return {text:'Matching DSA05 resources:',entries:(chosen.length?chosen:exact).slice(0,6)}
  }
  const vis=/^(.+) visualization$/.exec(target)
  if(vis){
    const hits=search(index,vis[1],'visualization',3).filter(e=>normalize(e.title).includes(vis[1])||normalize(e.keywords).split(' ').includes(vis[1]))
    if(hits.length)return {text:'Matching DSA05 visualizations:',entries:hits}
  }
}
