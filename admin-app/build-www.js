const esbuild=require('esbuild'),fs=require('fs');
fs.rmSync('www',{recursive:true,force:true});fs.cpSync('src-www','www',{recursive:true});
let h=fs.readFileSync('src-www/index.html','utf8');
h=h.replace(/<script>([\s\S]*?)<\/script>/g,(m,c)=>{try{return '<script>'+esbuild.transformSync(c,{target:'chrome60',minifyWhitespace:true,legalComments:'none'}).code+'</script>'}catch(e){console.error('skip',e.message.split('\n')[0]);return m}});
h=h.replace(/([;{ ])inset:0(?![\d.])/g,'$1top:0;right:0;bottom:0;left:0');
fs.writeFileSync('www/index.html',h);console.log('ok',fs.statSync('www/index.html').size);
