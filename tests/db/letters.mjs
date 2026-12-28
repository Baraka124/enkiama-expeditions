// The door in supabase/009 and 010, checked on a private database in memory.
// Run: npm i --no-save @electric-sql/pglite && node tests/db/letters.mjs
import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
const db=new PGlite();const q=async(s,p)=>(await db.query(s,p)).rows;let bad=0;
await db.exec(`create role anon;create role authenticated;grant usage on schema public to anon,authenticated;
create table enquiries(id uuid primary key default gen_random_uuid(),created_at timestamptz not null default now(),name text,contact text,message text not null,composed_journey text,source_page text,status text not null default 'new',notes text);
create table companions(id uuid primary key default gen_random_uuid(),created_at timestamptz not null default now(),name text,contact text,journey text not null,status text not null default 'pending',notes text);
create table journey_interest(id uuid primary key default gen_random_uuid(),created_at timestamptz not null default now(),name text,contact text not null,words text,weeks_impossible text,program text not null default 'open',journey_id uuid,status text not null default 'new',notes text);
create table letters(id uuid primary key default gen_random_uuid(),created_at timestamptz not null default now(),name text,letter text not null,place text,journey text,lat numeric,lng numeric,consent_to_publish boolean not null default false,published_excerpt text,status text not null default 'private',notes text);
grant insert on enquiries,companions,journey_interest,letters to anon;insert into companions(contact,journey) values('+34 600','from before the rule');`);
for(const f of ['009_room_for_an_email','010_no_letter_without_an_email']){const s=fs.readFileSync(new URL('../../supabase/'+f+'.sql',import.meta.url),'utf8');await db.exec(s);await db.exec(s);}
const ok=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)};
const no=async(n,s,p,re)=>{try{await q(s,p);ok(n,false)}catch(e){ok(n+' ('+e.message.slice(0,60)+')',re.test(e.message))}};
await db.exec('set role anon');
const E='insert into enquiries(contact,message,answer_by,phone) values($1,$2,$3,$4)',W='We are two people, thinking of September.';
for(const m of [null,'','+34 600 111 222','ana','ana@','ana@home','a b@gmail.com','ana@gmail..com','ana@.com']) await no('refused: '+m,E,[m,W,'email',null],/email address/);
await no('throwaway address',E,['x@mailinator.com',W,'email',null],/cannot receive/);
await no('no words',E,['ana@gmail.com','Hi','email',null],/few words/);
await no('links',E,['ana@gmail.com','http://a.b http://c.d https://e.f buy','email',null],/links/);
await no('WhatsApp without a number',E,['ana@gmail.com',W,'whatsapp',null],/country code/);await no('number without its country',E,['ana@gmail.com',W,'message','600111222'],/country code/);
await no('a call is not a way',E,['ana@gmail.com',W,'call','+34600111222'],/WhatsApp or text/);
await no('a stranger cannot set the date','insert into enquiries(contact,message,created_at) values($1,$2,now()-interval \'9 day\')',['ana@gmail.com',W],/permission denied/);
await no('nor the status','insert into enquiries(contact,message,status) values($1,$2,$3)',['ana@gmail.com',W,'archived'],/permission denied/);
await no('nor publish a letter','insert into letters(contact,letter,published_excerpt) values($1,$2,$3)',['ana@gmail.com',W,'x'],/permission denied/);
await q(E,[' Ana.Gil+tz@Gmail.com ',W,'whatsapp','+34 600 111 222']);await q(E,['ana.gil+tz@gmail.com',W,'whatsapp','+34 600 111 222']);
await q('insert into companions(contact,journey) values($1,$2)',['ana.gil+tz@gmail.com','Slowly, in February.']);await q('insert into journey_interest(contact,words) values($1,$2)',['ana.gil+tz@gmail.com','A question about it']);await q('insert into letters(contact,letter) values($1,$2)',['ana.gil+tz@gmail.com','The morning nobody spoke.']);
await q(E,['ana.gil+tz@gmail.com',W+' And the sea.','email','+34 600 111 222']);await no('the sixth in a day',E,['ana.gil+tz@gmail.com',W+' Again.','email',null],/Many letters/);
await db.exec('reset role');const r=await q('select * from enquiries order by created_at');
ok('saved once, tidy',r.length===2&&r[0].contact==='ana.gil+tz@gmail.com'&&r[0].phone==='+34 600 111 222'&&r[0].answer_by==='whatsapp');ok('no number kept when email is enough',r[1].phone===null&&r[1].answer_by==='email');
ok('older rows are untouched',(await q('select count(*)::int n from companions'))[0].n===2);
console.log(bad?bad+' wrong':'all right');process.exit(bad?1:0);
