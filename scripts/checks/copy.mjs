// node copy.mjs up | down      The finished build once more on port 3055, connected to a pretend RSVP sheet (hook.mjs, port 3056). Run `npx next build` first. Your own .env is not touched.
import fs from "node:fs"; import os from "node:os"; import {spawn,execSync} from "node:child_process"; import path from "node:path"; import {fileURLToPath} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url)),P=path.resolve(here,"../.."),F=os.tmpdir()+"/wedding-checks",pids=F+"/copy.pids"; fs.mkdirSync(F,{recursive:true});
if(fs.existsSync(pids)){for(const p of fs.readFileSync(pids,"utf8").split(" ").filter(Boolean))try{process.platform==="win32"?execSync(`taskkill /PID ${p} /T /F`,{stdio:"ignore"}):process.kill(-p)}catch{} fs.rmSync(pids)}
if(process.argv[2]==="down"){console.log("stopped");process.exit()}
const log=fs.openSync(F+"/site.log","w"),o={detached:true,stdio:["ignore",log,log],windowsHide:true},h=spawn(process.execPath,[here+"/hook.mjs"],{...o,cwd:F});
const s=spawn(process.execPath,[P+"/node_modules/next/dist/bin/next","start","-p","3055"],{...o,cwd:P,env:{...process.env,RSVP_WEBHOOK_URL:"http://127.0.0.1:3056/exec",RSVP_WEBHOOK_SECRET:"test-phrase",NEXT_TELEMETRY_DISABLED:"1"}}); h.unref();s.unref(); fs.writeFileSync(pids,`${h.pid} ${s.pid}`);
let up=false; for(let i=0;i<40&&!up;i++){try{up=(await fetch("http://localhost:3055/api/rsvp")).status===405}catch{} if(!up)await new Promise(r=>setTimeout(r,500))} console.log(up?"ready on 3055":"did not start, see "+F+"/site.log"); process.exit(up?0:1);
