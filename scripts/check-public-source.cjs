#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const cp = require('node:child_process');
const path = require('node:path');

const deniedDir = /(?:^|\/)(?:secrets|private|private-backups|backups|crm-exports|donor-exports|contact-exports)(?:\/|$)/i;
const deniedExt = /\.(?:pem|key|p12|pfx|jks|keystore|csv|tsv|xlsx|xls|vcf|sql|sqlite3?|db|har)$/i;
const env = /^\.env(?:\.|$)/i;
const signatures = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/i],
  ['provider token', /\b(?:gh[pousr]_[a-z0-9]{30,}|github_pat_[a-z0-9_]{35,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|sk_(?:live|test)_[a-z0-9]{16,}|sk-(?:proj-)?[a-z0-9_-]{25,}|xox[baprs]-[a-z0-9-]{15,}|eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{12,})\b/i],
  ['literal credential', /(?:password|passwd|client[_-]?secret|api[_-]?key|access[_-]?token|refresh[_-]?token|authorization)\s*["']?\s*[:=]\s*["'][^"'\s<>]{12,}["']/i],
  ['credential-bearing URL', /https?:\/\/[^/\s@]+:[^/\s@]+@|[?&](?:access_token|api_key|password|auth_token|sessionid)=([^&\s"'<>]{8,})/i]
];
function sensitivePath(file) {
  const base = path.posix.basename(file);
  return deniedDir.test(file) || deniedExt.test(base) ||
    (env.test(base) && !/^\.env\.(?:example|template)$/i.test(base)) ||
    /^(?:credentials|service-account[^/]*)\.json$/i.test(base);
}
function scanText(text) {
  return signatures.filter(([, regex]) => regex.test(text)).map(([name]) => name);
}
function inspect(root, files) {
  const findings = [];
  for (const file of files) {
    if (sensitivePath(file)) { findings.push({file, rule:'prohibited sensitive-file path'}); continue; }
    const target = path.join(root, file);
    const stat = fs.lstatSync(target);
    if (stat.isSymbolicLink()) { findings.push({file, rule:'symlink requires manual review'}); continue; }
    if (!stat.isFile()) { findings.push({file,rule:'non-file entry requires review'}); continue; }
    const bytes = fs.readFileSync(target);
    if (bytes.includes(0)) continue; // binaries need separate metadata/PII review
    for (const rule of scanText(bytes.toString('utf8'))) findings.push({file, rule});
  }
  return findings;
}
function main() {
  const root = cp.execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
  const files = cp.execFileSync('git',['ls-files','-z','--cached'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
  const findings = inspect(root, files);
  for (const finding of findings) console.error(JSON.stringify(finding)); // never print matched values
  console.log('Public-source guard: '+files.length+' tracked files checked; '+findings.length+' findings.');
  if(findings.length) process.exitCode = 1;
}
if(require.main === module) main();
module.exports = {sensitivePath,scanText,inspect};
