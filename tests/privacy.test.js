import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('Yanıt işleyen modüllerde ağ, depolama ve log çağrıları yok',()=>{
  for(const file of ['src/app.js','src/engine.js']) {
    const s=fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
    assert.doesNotMatch(s,/\b(localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|WebSocket)\b|\bfetch\s*\(|document\.cookie|console\.(log|warn|error)|location\.(search|hash)|history\.(pushState|replaceState)/);
  }
});
test('Ana giriş final kataloğuna yönlendiriyor ve katalog yalnızca yerel uygulama kodu yüklüyor',()=>{
  const entry=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const catalog=fs.readFileSync(new URL('../AI_Compass/index.html',import.meta.url),'utf8');
  assert.match(entry,/url=AI_Compass\/index\.html/);
  assert.match(catalog,/<script src="app\.js" defer>/);
  assert.doesNotMatch(catalog,/<script[^>]+src="https?:/);
});
