// supabase/013, checked on a private database in memory. Run: node tests/db/steps.mjs
import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
const db=new PGlite();let bad=0;const ok=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)};
const no=async(n,s)=>{try{await db.query(s);ok(n,false)}catch(e){ok(n+' ('+e.message.slice(0,50)+')',true)}};
await db.exec(`create role anon;create role authenticated;grant usage on schema public to anon,authenticated;create schema auth;create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.u',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;
create table journey_interest(id int);alter table journey_interest enable row level security;create policy "operator reads interest" on journey_interest for select to authenticated using(auth.uid()='11111111-1111-4111-8111-111111111111'::uuid);`);
const s=fs.readFileSync(new URL('../../supabase/013_visit_steps.sql',import.meta.url),'utf8');await db.exec(s);await db.exec(s);
await db.exec('set role anon');const I="insert into visit_steps(session_key,step,detail,lang) values";
await db.query(I+"('abc123def','drew','1129100','en')");await db.query(I+"('abc123def','asked','great-rift:yes','es')");ok('a visitor leaves a step',true);
await no('no names',I+"('abc123def','drew','1129100~Ana & Luis','en')");await no('no addresses',I+"('abc123def','drew','ana@gmail.com','en')");await no('no unknown step',I+"('abc123def','hello',null,'en')");await no('a visitor cannot read','select * from visit_steps');await no('nor set the date',"insert into visit_steps(session_key,step,at) values('abc123def','drew',now())");
for(let i=0;i<80;i++)await db.query(I+`('abc123def','changed','x${i}','en')`);
await db.exec('reset role');ok('one visit cannot fill the table',(await db.query('select count(*)::int n from visit_steps')).rows[0].n===60);
await db.exec("set role authenticated;set app.u='22222222-2222-4222-8222-222222222222'");ok('another account sees nothing',(await db.query('select * from visit_steps')).rows.length===0);
await db.exec("set app.u='11111111-1111-4111-8111-111111111111'");ok('the desk sees all',(await db.query('select * from visit_steps')).rows.length===60);
process.exit(bad?1:0);
