// supabase/017, checked on a private database in memory.
// Run: npm i --no-save @electric-sql/pglite && node tests/db/free-place.mjs
import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
const db=new PGlite(),q=async(s,p)=>(await db.query(s,p)).rows,sql=fs.readFileSync(new URL('../../supabase/017_a_free_place.sql',import.meta.url),'utf8');let bad=0;
const ok=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)},no=async(s,p)=>{try{await q(s,p);return false}catch(_){return true}};
await db.exec(`create role anon;create table open_journeys(id uuid primary key default gen_random_uuid(),season text not null,name text not null,slug text,status text default 'draft',travellers int,places int,starts_on date,consent_at timestamptz);alter table open_journeys enable row level security;create policy a on open_journeys for select to anon using(status='open');grant select on open_journeys to anon;insert into open_journeys(season,name,status) values('August','An old one','open');`);
await db.exec(sql);await db.exec(sql);ok('safe to run twice, and the old ones stay',(await q('select page from open_journeys'))[0].page===null);
const P=o=>JSON.stringify({climb:'lemosho',photo:'porters-kibo',stops:[['moshi',1],['kilimanjaro',7]],en:{name:'Kilimanjaro',line:'They walk slowly.'},es:{},...o}),add=(page,more="'draft',2,4,'2027-08-07'")=>[`insert into open_journeys(season,name,slug,page,status,travellers,places,starts_on) values('August','K',$1,$2,${more})`,['k'+Math.random(),page]];
ok('a page is kept',!await no(...add(P())));for(const [n,o] of [['a price',{price:4000}],['a contact',{contact:'x'}],['a booking',{booking_id:'x'}],['a name inside the words',{en:{traveller:'Ana'}}],['stops that are not a list',{stops:'x'}],['a line too long',{es:{line:'x'.repeat(241)}}]])ok('refused: '+n,await no(...add(P(o))));
ok('refused: no stops',await no(...add('{"photo":"a"}')));ok('not open without its first day',await no(...add(P(),"'open',2,4,null")));ok('nor without who goes',await no(...add(P(),"'open',null,4,'2027-08-07'")));ok('open when it says everything',!await no(...add(P(),"'open',2,4,'2027-08-07'")));
await db.exec('set role anon');const r=await q('select * from open_journeys where page is not null');ok('the public reads only the open one',r.length===1&&r[0].page.climb==='lemosho');
console.log(bad?bad+' wrong':'all right');process.exit(bad?1:0);
