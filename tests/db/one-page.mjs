// supabase/014, checked on a private database in memory.
// Run: npm i --no-save @electric-sql/pglite && node tests/db/one-page.mjs
import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
const db=new PGlite(),q=async(s,p)=>(await db.query(s,p)).rows,sql=f=>fs.readFileSync(new URL('../../supabase/'+f+'.sql',import.meta.url),'utf8'),K=c=>c.repeat(32);
await db.exec(`create role anon;create role authenticated;
create table enquiries(id uuid primary key default gen_random_uuid(),name text,message text,status text default 'new',room text unique,confirmed_at timestamptz,created_at timestamptz default now());
create table companions(name text,journey text,status text default 'pending',room text,confirmed_at timestamptz,created_at timestamptz default now());
create table journey_interest(name text,words text,status text default 'new',room text,confirmed_at timestamptz,created_at timestamptz default now());
create table messages(id uuid primary key default gen_random_uuid(),created_at timestamptz not null default clock_timestamp(),room text not null,author text not null,body text not null,seen_at timestamptz);alter table messages enable row level security;
create table bookings(id uuid primary key default gen_random_uuid(),token text unique,traveller_name text,status text default 'planning',enquiry_id uuid references enquiries(id) on delete set null,created_at timestamptz default now());alter table bookings enable row level security;
create table proposals(booking_id uuid references bookings(id) on delete cascade,state text);`);
await db.exec(sql('014_one_private_page'));await db.exec(sql('014_one_private_page'));
let bad=0;const ok=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)},role=r=>db.exec('reset role;'+(r?`set role ${r}`:'')),read=async k=>(await q('select read_room($1) r',[k]))[0].r,say=async(k,b)=>(await q('select write_room($1,$2) r',[k,b]))[0].r;
const [e]=await q(`insert into enquiries(name,message,room,confirmed_at) values('Ana','Four of us',$1,now()) returning id`,[K('a')]),[u]=await q(`insert into enquiries(name,message,room) values('Who','Not confirmed',$1) returning id`,[K('e')]);
const mk=async(t,n,en,st)=>{const [b]=await q('insert into bookings(token,traveller_name,enquiry_id) values($1,$2,$3) returning id',[t,n,en]);if(st)await q('insert into proposals values($1,$2)',[b.id,st]);return b.id;};
const one=await mk(K('1'),'Ana and Luis',e.id,'sent'),two=await mk(K('2'),'Direct',null,'accepted');await mk(K('3'),'Draft',null,'draft');await mk(K('4'),'Unsure',u.id,'sent');
await role('anon');
ok('a journey opens its conversation',(await read(K('2')))?.name==='Direct');ok('a plan still being written does not',await read(K('3'))===null&&(await say(K('3'),'Hello there')).ok===false);ok('a wrong key opens nothing',await read(K('9'))===null&&(await say(K('9'),'Hello there')).why==='link'&&await read("x' or 1=1")===null);
ok('they can write',(await say(K('2'),'Is July good?')).ok);ok('and only they read it',(await read(K('2'))).messages.length===1&&(await read(K('1'))).messages.length===0);
await say(K('a'),'From the letter page');await say(K('1'),'From the journey page');ok('a letter and its journey are one conversation',JSON.stringify((await read(K('a'))).messages.map(m=>m.body))===JSON.stringify((await read(K('1'))).messages.map(m=>m.body))&&(await read(K('1'))).messages.length===2);
await say(K('4'),'My own page');await role();ok('an address nobody confirmed lends no conversation',(await q('select room from messages where body=$1',['My own page']))[0].room===K('4'));
await role('anon');for(const t of ['select * from messages','select * from bookings',`select room_of('${K('1')}')`,`select * from room_owner('${K('1')}')`]){let no=false;try{await q(t)}catch(_){no=true}ok('closed from outside: '+t.slice(0,32),no);}
ok('three links are too many',(await say(K('2'),'http://a http://b http://c')).why==='links');for(let i=0;i<19;i++)await say(K('2'),'Message '+i);ok('twenty in a day is the limit',(await say(K('2'),'One more')).why==='many');
await role();await q(`insert into messages(room,author,body) values($1,'enkiama','July is good')`,[K('2')]);await role('anon');await read(K('2'));await role();ok('reading marks ours as read',(await q(`select seen_at from messages where author='enkiama'`))[0].seen_at!==null);
await q(`update bookings set status='archived' where id=$1`,[two]);ok('a closed journey closes its conversation',await read(K('2'))===null);
await q('delete from bookings where id=$1',[two]);ok('a deleted journey takes its own conversation',(await q('select 1 from messages where room=$1',[K('2')])).length===0);await q('delete from bookings where id=$1',[one]);ok('but never the one of a letter',(await q('select 1 from messages where room=$1',[K('a')])).length===2);
console.log(bad?bad+' wrong':'all right');process.exit(bad?1:0);
