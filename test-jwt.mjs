const crypto = require('crypto');
const sec = process.env.NEXTAUTH_SECRET || 'kaliva185-default-secret-change-in-production';
const key = new TextEncoder().encode(sec);

function b64url(s) {
  return Buffer.from(s,'utf-8').toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

const h=b64url(JSON.stringify({alg:'HS256',typ:'JWT'}));
const p=b64url(JSON.stringify({sub:'test',iat:100,exp:200}));
const inp=h+'.'+p;
const s=crypto.createHmac('sha256',key).update(inp,'utf-8').digest('base64url');
const e=crypto.createHmac('sha256',key).update(inp,'utf-8').digest('base64url');
console.log('Match:',s===e?'YES':'NO');
console.log('Sig:',s);
console.log('Exp:',e);
console.log('Same String:',JSON.stringify(s)===JSON.stringify(e)?'YES':'NO');
