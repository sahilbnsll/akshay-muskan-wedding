// pretend Google Sheet with wishes. GET /mode?m=ok|redirect|refuse|html|500|slow|hang  sets how it answers; /log returns what arrived; /fill?n=23 hangs made-up wishes; /clear empties it
import http from "node:http"; let mode="ok",log=[],rows=[],last=null;
const SAY=["Wishing you both a lifetime of laughter.","May your home always be full of music, good food and people you love.\n\nCongratulations!","आप दोनों को शादी की बहुत बहुत शुभकामनाएँ। ईश्वर आपकी जोड़ी सदा बनाए रखे।","A long marriage is made of small kindnesses: the last piece of barfi, the warm side of the blanket, the phone call just because. Be generous with all of them, and forgive quickly on the days when neither of you is. We have watched you both grow up and could not be happier to see you begin this together. May every year be sweeter than the last, and may you always find each other in a crowded room.","So happy for you two! 🎉💛","Test wish"],F=["marigold","sun","rose","blush","jasmine"];
const act=r=>{ if(r.action==="list")return {ok:true,wishes:rows}; if(r.action==="save"&&!rows.some(x=>x.id===r.id))rows.push({id:r.id,name:r.name,text:r.text,flower:r.flower,at:r.at}); return {ok:true}; };
http.createServer((q,r)=>{const u=new URL(q.url,"http://x"),json=o=>{r.setHeader("content-type","application/json");r.end(JSON.stringify(o))}; if(u.pathname==="/mode"){mode=u.searchParams.get("m");return r.end(mode)} if(u.pathname==="/log")return json(log); if(u.pathname==="/clear"){log=[];rows=[];return r.end("ok")}
 if(u.pathname==="/fill"){const n=+u.searchParams.get("n");rows=Array.from({length:n},(_,i)=>({id:"made-up-"+i,name:"Test Guest "+(i+1),text:SAY[(n-1-i)%SAY.length],flower:F[i%5],at:new Date(Date.UTC(2026,11,1)+i*36e5).toISOString()}));return r.end("ok")}
 if(u.pathname==="/echo")return json(last);
 let b="";q.on("data",d=>b+=d);q.on("end",()=>{const body=JSON.parse(b); log.push({mode,type:q.headers["content-type"],body});
  if(mode==="ok")return json(act(body));
  if(mode==="redirect"){last=act(body);r.statusCode=302;r.setHeader("location","/echo");return r.end()} // the way Google Apps Script answers
  if(mode==="refuse")return json({ok:false});
  if(mode==="html"){r.setHeader("content-type","text/html");return r.end("<html>Sign in</html>")}
  if(mode==="500"){r.statusCode=500;return r.end("oops")}
  if(mode==="slow"){const a=act(body);return setTimeout(()=>json(a),3000)}
  if(mode==="hang")return; })}).listen(3056,"127.0.0.1",()=>console.log("hook on 3056"));
