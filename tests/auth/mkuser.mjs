// Same hashing as setup-user.html, for the test officer
export async function entry(pw,name){const enc=new TextEncoder(),salt=crypto.getRandomValues(new Uint8Array(16)),i=210000;
 const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);const h=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:i},k,256);
 const b=a=>Buffer.from(a).toString('base64');return{n:name,s:b(salt),h:b(h),i}}
