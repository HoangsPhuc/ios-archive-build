const fs=require('node:fs'), c=require('node:crypto');
const key=Buffer.from(process.env.ARCHIVE_KEY,'hex');
if(key.length!==32) throw Error('Missing key');
function seal(data,label){
 const iv=c.randomBytes(12),cipher=c.createCipheriv('aes-256-gcm',key,iv);
 cipher.setAAD(Buffer.from(label));
 return Buffer.concat([iv,cipher.update(data),cipher.final(),cipher.getAuthTag()]);
}
function open(data,label){
 const d=c.createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
 d.setAAD(Buffer.from(label));
 d.setAuthTag(data.subarray(-16));
 return Buffer.concat([d.update(data.subarray(12,-16)),d.final()]);
}
function unpack(){
 const raw=open(Buffer.concat(fs.readdirSync('source').sort().map(n=>fs.readFileSync('source/'+n))),'source');
 const len=raw.readUInt32BE();
 fs.writeFileSync('compile.sh',raw.subarray(4,4+len));
 fs.writeFileSync('Xcode.zip',raw.subarray(4+len));
}
if(require.main===module){
 if(process.argv[2]==='unpack') unpack();
 else if(process.argv[2]==='pack'){
   const success=process.argv[3]==='success';
   const data=fs.readFileSync(success?'app.ipa':'build.log');
   fs.writeFileSync('result.bin',seal(data,success?'ipa':'log'));
 }else throw Error('Unknown operation');
}
module.exports={seal,open};
