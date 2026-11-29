// Builds www/ from src-www/: transpiles inline JS for old WebViews (Chrome 55+), minifies whitespace.
const esbuild=require('esbuild'),fs=require('fs');
let h=fs.readFileSync('src-www/index.html','utf8');
let n=0;
h=h.replace(/<script>([\s\S]*?)<\/script>/g,(m,code)=>{
  try{const r=esbuild.transformSync(code,{target:'chrome55',minifyWhitespace:true,minifySyntax:false,legalComments:'none'});n++;return '<script>'+r.code+'</script>';}
  catch(e){console.error('script skipped:',e.message.split('\n')[0]);return m;}
});
h=h.replace(/<style>([\s\S]*?)<\/style>/g,(m,css)=>{try{return '<style>'+esbuild.transformSync(css,{loader:'css',target:'chrome55',minify:true}).code+'</style>';}catch(e){console.error('css skipped',e.message.split('\n')[0]);return m;}});
h=h.replace(/([;{ ])inset:0(?![\d.])/g,'$1top:0;right:0;bottom:0;left:0');
fs.writeFileSync('www/index.html',h);
for(const f of ['native.js','eg-settings.js','firebase-messaging-sw.js']){
  const c=fs.readFileSync('src-www/'+f,'utf8');
  fs.writeFileSync('www/'+f,esbuild.transformSync(c,{target:'chrome55',minify:true}).code);
}
console.log('inline scripts transpiled:',n,'size',fs.statSync('src-www/index.html').size,'->',fs.statSync('www/index.html').size);
