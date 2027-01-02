// supabase/016, checked on a private database in memory.
// Run: npm i --no-save @electric-sql/pglite && node tests/db/guide.mjs
import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
const db=new PGlite(),q=async(s,p)=>(await db.query(s,p)).rows,sql=fs.readFileSync(new URL('../../supabase/016_the_guides_page.sql',import.meta.url),'utf8'),K=c=>c.repeat(32),OP='11111111-1111-4111-8111-111111111111';
await db.exec(`create role anon;create role authenticated;create schema auth;create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;grant usage on schema auth to authenticated,anon;
create table journey_interest(id int);alter table journey_interest enable row level security;create policy "operator reads interest" on journey_interest for select to authenticated using (auth.uid()='${OP}'::uuid);
create table bookings(id uuid primary key default gen_random_uuid(),token text unique,traveller_name text,contact text,party_note text,journey_title text,depart_date date,return_date date,lang text default 'es',status text default 'accepted',payments jsonb default '[]');
create table proposals(booking_id uuid references bookings(id) on delete cascade,state text,note text,days jsonb,people jsonb default '[]',guide text,who_answers text,price numeric);`);
await db.exec(sql);await db.exec(sql);
let bad=0;const ok=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)},role=async(r,u='')=>{await db.exec('reset role');await q(`select set_config('test.uid',$1,false)`,[u]);if(r)await db.exec('set role '+r);},get=async k=>(await q('select get_guide($1) r',[k]))[0].r,say=async(k,d,b)=>(await q('select guide_says($1,$2,$3) r',[k,d,b]))[0].r;
const days=JSON.stringify([{place:'moshi',title:'Aterrizáis',words:'Cena.',sleep:'A house',note:'SECRET word to Ana'},{place:'kilimanjaro',title:'Machame',words:'Camináis.',sleep:'Camp'}]),people=JSON.stringify([{name:'Ana',from:1,to:2,lines:[{what:'All',amount:4321}],pay:[1,2,3],notes:['SECRET discount']}]);
const mk=async(k,back,state='accepted')=>{const [b]=await q(`insert into bookings(token,traveller_name,contact,party_note,depart_date,return_date,payments) values($1,'Ana','SECRET@mail.com','two friends',current_date,$2,'[{"amount":4321}]') returning id`,[k,back]);await q(`insert into proposals values($1,$2,'SECRET letter',$3,$4,'Sadick','Enkiama',4321)`,[b.id,state,days,people]);return b.id;};
const day=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),a=await mk(K('a'),day(5)),old=await mk(K('b'),day(-20)),draft=await mk(K('c'),day(5),'draft');
await role('authenticated','22222222-2222-4222-8222-222222222222');let no=false;try{await q('insert into guide_pages(booking_id) values($1)',[a])}catch(_){no=true}ok('another account cannot make one',no);
await role('authenticated',OP);const key=async id=>(await q(`insert into guide_pages(booking_id,note,days) values($1,'Ana walks slowly','["","Start at 9"]') returning token`,[id]))[0].token;const ka=await key(a),kb=await key(old),kc=await key(draft);
ok('the key is its own',/^[0-9a-f]{32}$/.test(ka)&&ka!==K('a'));
await role('anon');ok('closed until the desk opens it',await get(ka)===null&&(await say(ka,1,'x')).why==='link');
await role('authenticated',OP);await q('update guide_pages set open=true');
await role('anon');const g=await get(ka);ok('then it opens',g?.days.length===2&&g.note==='Ana walks slowly'&&g.days[1].yours==='Start at 9'&&g.days[0].yours===''&&g.people[0].to===2);
ok('no price, contact, letter or private word in it',!/SECRET|4321|amount|contact|token/.test(JSON.stringify(g)));ok('the client’s key does not open it, nor a wrong one',await get(K('a'))===null&&await get('')===null&&await get(null)===null&&await get("x' or 1=1")===null);
ok('closed two weeks after they are home',await get(kb)===null);ok('and while the plan is a draft',await get(kc)===null);
ok('the guide writes an evening line',(await say(ka,1,'  All well. ')).ok&&(await get(ka)).notes['1']==='All well.');await say(ka,1,'Changed.');ok('and can change it',(await get(ka)).notes['1']==='Changed.');ok('but not for a day that is not there',(await say(ka,3,'x')).why==='words'&&(await say(ka,0,'x')).why==='words'&&(await say(ka,1,'x'.repeat(2001))).why==='words');
await say(ka,2,'x');await say(ka,2,' ');ok('an empty line takes it away',Object.keys((await get(ka)).notes).length===1);
for(const t of ['select * from guide_pages','select * from guide_notes',`select guided('${ka}')`,`insert into guide_notes values('${a}',2,'x')`]){let n=false;try{await q(t)}catch(_){n=true}ok('closed from outside: '+t.slice(0,30),n);}
await role('authenticated','22222222-2222-4222-8222-222222222222');ok('another account reads nothing',(await q('select * from guide_pages')).length===0&&(await q('select * from guide_notes')).length===0);
await role('authenticated',OP);ok('the desk reads the line',(await q('select body from guide_notes'))[0].body==='Changed.');await q(`update guide_pages set token=$1 where booking_id=$2`,[K('d'),a]);await role('anon');ok('a new link closes the old one',await get(ka)===null&&(await get(K('d')))?.name==='Ana');
await role();await q('delete from bookings where id=$1',[a]);ok('a deleted journey takes its guide page and lines',(await q('select 1 from guide_notes')).length===0&&(await q('select 1 from guide_pages where booking_id=$1',[a])).length===0);
console.log(bad?bad+' wrong':'all right');process.exit(bad?1:0);
