'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {sensitivePath,scanText} = require('../scripts/check-public-source.cjs');
test('blocks common private import and credential paths',()=>{
  for(const file of ['.env.local','private/donor.json','crm-exports/contacts.json','db.sqlite','donors.csv','credentials.json','key.pem','a/service-account-example.json']) assert.ok(sensitivePath(file),file);
  for(const file of ['.env.example','homepage-v3.css','tests/fixtures/chai.html','deployment/chabadone-header.html','pnpm-lock.yaml']) assert.equal(sensitivePath(file),false,file);
});
test('detects synthetic credential signatures without printing values',()=>{
  assert.ok(scanText('gh'+'p_'+'a'.repeat(36)).includes('provider token'));
  assert.ok(scanText('-----BEGIN '+'PRIVATE KEY-----').includes('private key'));
  assert.ok(scanText('password = "'+'a'.repeat(17)+'"').includes('literal credential'));
  assert.deepEqual(scanText('const example = "hello";'),[]);
});
