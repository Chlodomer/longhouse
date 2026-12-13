import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
const read = path => readFileSync(path, 'utf8');
const {outputFiles} = await build({entryPoints:['app.js'],bundle:true,minify:true,write:false});
const page = read('template')
  .replace('MESH_DATA', () => readFileSync('mesh.gz').toString('base64'))
  .replace('APP_JS', () => outputFiles[0].text.replaceAll('</script','<\\/script'));
writeFileSync('../docs/viewer.html',page+'\n<!-- '+read('node_modules/three/LICENSE')+' -->');
