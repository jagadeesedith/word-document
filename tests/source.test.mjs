import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('default formatting contract',()=>{const f=read('src/format.ts');assert.match(f,/h1:16,h2:14,h3:12,p:12/);assert.match(f,/line:360/);assert.match(f,/right:1080/);assert.match(f,/left:1440/)});
test('RLS declarations and restricted update columns',()=>{const s=read('supabase/schema.sql');assert.match(s,/documents enable row level security/);assert.match(s,/grant update\(name,html,layout\)/);assert.match(read('supabase/sharing.sql'),/revoke all on public.document_shares,public.document_members/)});
test('revision guard and sanitization are present',()=>{assert.match(read('src/cloud-panel.tsx'),/eq\('revision',active.revision\)/);assert.match(read('src/format.ts'),/DOMPurify.sanitize/);assert.match(read('src/export.ts'),/clean\(html\)/)});
