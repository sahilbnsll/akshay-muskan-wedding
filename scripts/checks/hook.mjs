// pretend Google Sheet. GET /mode?m=ok|refuse|html|500|hang  sets how it answers; GET /log returns what arrived
import http from "node:http"; let mode="ok"; const log=[];
http.createServer((q,r)=>{const u=new URL(q.url,"http://x"); if(u.pathname==="/mode"){mode=u.searchParams.get("m");return r.end(mode)} if(u.pathname==="/log")return r.end(JSON.stringify(log)); if(u.pathname==="/clear"){log.length=0;return r.end("ok")}
 if(u.pathname==="/echo"){r.setHeader("content-type","application/json");return r.end(JSON.stringify({ok:true}))}
 let b="";q.on("data",d=>b+=d);q.on("end",()=>{log.push({mode,type:q.headers["content-type"],body:JSON.parse(b)});
  if(mode==="ok"){r.setHeader("content-type","application/json");return r.end('{"ok":true}')}
  if(mode==="redirect"){r.statusCode=302;r.setHeader("location","/echo");return r.end()} // the way Google Apps Script answers
  if(mode==="refuse"){r.setHeader("content-type","application/json");return r.end('{"ok":false}')}
  if(mode==="html"){r.setHeader("content-type","text/html");return r.end("<html>Sign in</html>")}
  if(mode==="500"){r.statusCode=500;return r.end("oops")}
  if(mode==="slow"){return setTimeout(()=>r.end('{"ok":true}'),3000)}
  if(mode==="hang")return; })}).listen(3056,"127.0.0.1",()=>console.log("hook on 3056"));
