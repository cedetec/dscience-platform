// Node 20+. Static release bundle, snapshots captured by roundtrip.mjs, fresh Chrome profile.
import {rm} from "node:fs/promises";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";

const build = resolve(process.argv[2]);
const report = JSON.parse(readFileSync(process.argv[3]));
assert.equal(report.runs.length,6);
const server = createServer((req,res)=>{
  const path = req.url === "/admin" ? "index.html" : new URL(req.url,"http://localhost").pathname.slice(1);
  const file = resolve(build,path);
  if (!file.startsWith(build+sep)) return res.writeHead(403).end();
  try {
    const data = readFileSync(file);
    const mime = {".js":"text/javascript",".css":"text/css",".html":"text/html",".svg":"image/svg+xml"};
    res.setHeader("Content-Type",mime[extname(file)] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
server.listen(0,"127.0.0.1");
await once(server,"listening");
const profile = mkdtempSync(tmpdir()+"/dsqa-");
const chrome = spawn(process.env.CHROME || "google-chrome",["--headless","--disable-gpu",
  "--no-first-run","--disable-background-networking","--user-data-dir="+profile,"--remote-debugging-pipe"],
  {stdio:["ignore","ignore","ignore","pipe","pipe"]});
let id=0,sessionId,buffer="";
const pending=new Map(), errors=[];
const call = (method,params={})=>new Promise((ok,fail)=>{
  const key=++id;
  const timer=setTimeout(()=>fail(Error(method+" timeout")),10000);
  pending.set(key,msg=>{clearTimeout(timer);pending.delete(key);msg.error ? fail(Error(msg.error.message)) : ok(msg.result);});
  chrome.stdio[3].write(JSON.stringify({id:key,method,params,sessionId})+"\0");
});
chrome.stdio[4].setEncoding("utf8");
chrome.stdio[4].on("data",chunk=>{
  const parts=(buffer+chunk).split("\0");
  buffer=parts.pop();
  for(const part of parts){
    const msg=JSON.parse(part);
    if(msg.method==="Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.text);
    pending.get(msg.id)?.(msg);
  }
});
async function run(expression){
  const res=await call("Runtime.evaluate",{expression,returnByValue:true});
  if(res.exceptionDetails) throw Error(res.exceptionDetails.exception?.description || expression);
  return res.result.value;
}
async function until(expression){
  for(let n=0;n<70;n++){if(await run(expression)) return; await wait(100);}
  throw Error(expression+" "+await run("document.body.innerText.slice(-280)"));
}
try {
  const {targetId}=await call("Target.createTarget",{url:"about:blank"});
  ({sessionId}=await call("Target.attachToTarget",{targetId,flatten:true}));
  await call("Runtime.enable");
  await call("Page.enable");
  await call("Page.addScriptToEvaluateOnNewDocument",{source:`
    localStorage.token="qa";
    localStorage.user=JSON.stringify({nombre:"QA",id:1,rol_id:1});
    localStorage.lastSelectedMenu="history";
    const report=${JSON.stringify(report)};
    window.fetch=async url=>{
      const path=new URL(url,location.href).pathname;
      const [,id,versions]=path.match(/training-runs\\/(\\d+)(\\/versions)?$/)||[];
      return Response.json(id ? (versions ? report.versions[id] : report.details[id]) :
        path.endsWith("training-runs") ? report.runs : []);
    };
  `});
  for(const width of [1560,390]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:950,deviceScaleFactor:1,mobile:false});
    await call("Page.navigate",{url:"http://127.0.0.1:"+server.address().port+"/admin"});
    await until('document.querySelectorAll(".history-table tbody tr").length===6');
    for(const [task,chart] of [["classification",".ev-matrix"],["prediction",".ev-plot svg"],["clustering",".ev-plot svg"]]){
      const index=report.runs.findIndex(row=>row.algoritmo===task);
      await run(`document.querySelectorAll(".history-table tbody tr button")[${index}].click()`);
      await until(`!!document.querySelector(".training-results ${chart}")`);
      assert.equal(await run('document.querySelectorAll(".training-results .ev-kpi strong").length'),4);
      assert.ok(await run("document.documentElement.scrollWidth<=innerWidth+1"),task+" history overflow");
      await run('[...document.querySelectorAll("button")].find(b=>b.innerText.includes("Comparar versiones")).click()');
      await until(`document.querySelectorAll("dialog[open] ${chart}").length>=2`);
      assert.equal(await run('document.querySelectorAll("dialog .ev-kpi strong").length'),8);
      assert.ok(await run('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth+1'),task+" dialog overflow");
      assert.ok(await run('document.querySelector(".vc-evaluations article").innerText.includes("v1")'));
      if(process.env.QA_PICS){
        const {data}=await call("Page.captureScreenshot",{format:"png"});
        writeFileSync(process.env.QA_PICS+"/"+task+"-"+width+".png",Buffer.from(data,"base64"));
      }
      if(task!=="clustering"){
        await run('document.querySelectorAll("dialog .ev-switch button")[1].click()');
        await until('document.querySelectorAll("dialog .ev-switch button")[1].getAttribute("aria-pressed")==="true"');
      }
      await run('document.querySelector("dialog .vc-pickers button").click()');
      await until('document.querySelector(".vc-evaluations article").innerText.includes("v2")');
      await call("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
      await until('!document.querySelector("dialog[open]")');
      console.log("OK",task,width);
    }
  }
  assert.deepEqual(errors,[]);
} finally {
  const stopped=once(chrome,"exit");
  chrome.kill();
  server.close();
  await stopped;
  await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:150});
}
