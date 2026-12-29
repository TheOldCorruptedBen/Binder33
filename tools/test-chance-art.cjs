'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
for(let i=0;i<8;i++)for(const period of ['day','night'])for(const mirror of ['', '-mirror']){
 const name=`sentier-${i}-${period}${mirror}.webp`,data=fs.readFileSync(path.join(__dirname,'..','mastery-art',name));
 assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');let at=12,lossless=false;
 while(at+8<=data.length){const type=data.toString('ascii',at,at+4),size=data.readUInt32LE(at+4);if(type==='VP8L'){assert.equal(data[at+8],0x2f);const bits=data.readUInt32LE(at+9),w=1+(bits&0x3fff),h=1+((bits>>>14)&0x3fff);assert(w>=1200&&h>=1200,name+' resolution');assert.equal(w,h);lossless=true;}assert.notEqual(type,'VP8 ',name+' lossy encoding');at+=8+size+(size%2);}
 assert(lossless,name+' lossless image data');
}
console.log('PASS 32 lossless square scenes, at least 1200px, no lossy image chunks');
