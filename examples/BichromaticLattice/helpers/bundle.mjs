import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {build} from 'esbuild';
import {compile} from 'svelte/compiler';

const text = path => readFile(path,'utf8');
const notices = await Promise.all([
  join(process.argv[2],'license','NOTICE.txt'), join(process.argv[2],'license','LICENSE.txt'),
  'node_modules/svelte/LICENSE.md','node_modules/esm-env/LICENSE','node_modules/clsx/license'
].map(text));

await build({
  entryPoints:['Bichromatic.svelte'], outfile:'dist/bichromatic-lattice.js',
  bundle:true, minify:true, format:'iife', conditions:['browser','production'],
  footer:{js:'/* Bundled runtime notices\n'+notices.join('\n\n')+'\n*/'},
  plugins:[{
    name:'lattice-component',
    setup(builder) {
      builder.onLoad({filter:/\.svelte$/},async ({path})=>{
        const {js,warnings}=compile(await text(path),{filename:path,customElement:true,css:'injected'});
        for (const warning of warnings) console.warn(warning.message);
        return {contents:js.code,resolveDir:dirname(path)};
      });
      builder.onLoad({filter:/\.tex$/},async ({path})=>{
        const labels={};
        for (const line of (await text(path)).trim().split('\n')) {
          const [,name,tex]=line.match(/^(\w+) = (.+)$/);
          const html=execFileSync('pandoc',['--from=latex','--to=html5','--mathml','--wrap=none','--fail-if-warnings'],
            {input:tex,encoding:'utf8'}).trim();
          labels[name]=html.match(/^<p>(<math\b.*<\/math>)<\/p>$/s)[1];
        }
        return {contents:JSON.stringify(labels),loader:'json'};
      });
    }
  }]
});
