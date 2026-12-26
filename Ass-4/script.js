// CS313 Assignment 4 — File System Simulation
const TOTAL_BLOCKS = 50, BLOCK_SIZE = 20;
let files = [], activity = [], locks = {}, waiting = [], accessEvents = 0, selectedId = null, nextId = 1;
const $ = id => document.getElementById(id);
const now = () => new Date().toLocaleString();
const bytesFor = content => new Blob([content || ""]).size;
const blocksFor = size => Math.max(1, Math.ceil(size / BLOCK_SIZE));
const usedBlocks = () => files.reduce((n,f)=>n+f.blocks.length,0);
const freeBlocks = () => TOTAL_BLOCKS-usedBlocks();
const methods = {
 contiguous: {name:"Contiguous Allocation",desc:"Each file occupies a consecutive run of disk blocks. This makes sequential and direct access simple and fast, but a file may fail to grow if adjacent free blocks are unavailable.",pros:"Fast access; simple address calculation.",cons:"External fragmentation; file growth can be difficult."},
 linked: {name:"Linked Allocation",desc:"A file is stored as a linked chain of blocks that may be located anywhere on disk. Each block points to the next block.",pros:"No need for consecutive free blocks; easy file growth.",cons:"Sequential access is slower; pointer space is required."},
 indexed: {name:"Indexed Allocation",desc:"Each file has an index block containing pointers to all of its data blocks. The index block is shown separately in the disk map.",pros:"Supports direct access; no external fragmentation of data blocks.",cons:"Index block overhead; small files still need an index block."}
};
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2400)}
function log(action,detail){activity.unshift({action,detail,time:now()});activity=activity.slice(0,30);renderActivity();updateStats()}
function go(view){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active-view",v.id===view));document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("pageTitle").textContent=({dashboard:"File System Overview",files:"File Manager",disk:"Disk Allocation",access:"Process File Access"})[view];if(view==="disk")renderDisk();if(view==="access")renderAccess()}
function allocate(method,count){
 if(count>freeBlocks())return null;
 let occupied=new Set(files.flatMap(f=>f.blocks));let blocks=[];
 if(method==="contiguous"){
  let start=-1,run=0;for(let i=0;i<TOTAL_BLOCKS;i++){if(!occupied.has(i)){if(start<0)start=i;run++;if(run===count){blocks=Array.from({length:count},(_,k)=>start+k);break}}else{start=-1;run=0}}
  if(!blocks.length)return null;
 }else{
  for(let i=0;i<TOTAL_BLOCKS&&blocks.length<count;i++)if(!occupied.has(i))blocks.push(i);
 }
 return blocks;
}
function createFile(name,content,method){
 name=name.trim();if(!name)return toast("Please enter a file name.");if(files.some(f=>f.name.toLowerCase()===name.toLowerCase()))return toast("A file with this name already exists.");
 let size=bytesFor(content),count=blocksFor(size),indexExtra=method==="indexed"?1:0;
 if(count+indexExtra>freeBlocks())return toast("Not enough disk space for this file.");
 let dataBlocks=allocate(method,count);if(!dataBlocks)return toast("No suitable disk space. Try another allocation method.");
 let indexBlock=null;if(method==="indexed"){let occupied=new Set(files.flatMap(f=>[...f.blocks,...(f.indexBlock===null?[]:[f.indexBlock])]));indexBlock=Array.from({length:TOTAL_BLOCKS},(_,i)=>i).find(i=>!occupied.has(i)&&!dataBlocks.includes(i));}
 const f={id:nextId++,name,content,size,method,blocks:dataBlocks,indexBlock,created:now(),modified:now(),accessCount:0};files.push(f);selectedId=f.id;log("File created",`${name} · ${method} · ${count} data block(s)`);renderAll();toast("File created successfully.");return f;
}
function deleteFile(id){const f=files.find(x=>x.id===id);if(!f)return;if(locks[f.name]){delete locks[f.name]}files=files.filter(x=>x.id!==id);if(selectedId===id)selectedId=null;waiting=waiting.filter(w=>w.file!==f.name);log("File deleted",`${f.name} · ${f.blocks.length+(f.indexBlock===null?0:1)} block(s) released`);renderAll();toast("File deleted and disk blocks released.")}
function renderFiles(){
 const q=$("fileSearch").value.toLowerCase();const rows=files.filter(f=>f.name.toLowerCase().includes(q));$("fileCountLabel").textContent=`${files.length} item(s)`;
 $("fileTable").innerHTML=rows.length?rows.map(f=>`<tr><td><span class="file-name"><i class="file-glyph">▤</i>${escapeHtml(f.name)}</span></td><td>${f.size} B</td><td>${methods[f.method].name.split(" ")[0]}</td><td>${f.modified}</td><td><button class="table-action" data-open="${f.id}">Open</button><button class="table-action delete" data-delete="${f.id}">Delete</button></td></tr>`).join(""):`<tr><td colspan="5" class="empty">No matching files found.</td></tr>`;
 document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>selectFile(+b.dataset.open));document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteFile(+b.dataset.delete));
 renderFileOptions();
}
function selectFile(id){let f=files.find(x=>x.id===id);if(!f)return;selectedId=id;$("editorName").disabled=false;$("editorContent").disabled=false;$("editorName").value=f.name;$("editorContent").value=f.content;$("editorSubtitle").textContent="Editing selected file";$("editorInfo").textContent=`${f.size} bytes · ${f.blocks.length} block(s)`;$("saveFileBtn").disabled=false;renderFiles()}
function saveSelected(){let f=files.find(x=>x.id===selectedId);if(!f)return;let content=$("editorContent").value,size=bytesFor(content),count=blocksFor(size),extra=f.method==="indexed"?1:0;let others=files.filter(x=>x.id!==f.id);let available=TOTAL_BLOCKS-others.reduce((n,x)=>n+x.blocks.length+(x.indexBlock===null?0:1),0);if(count+extra>available)return toast("Not enough disk space to save these changes.");
 let old={...f};files=others;let blocks=allocate(f.method,count);if(!blocks){files.push(old);return toast("No suitable contiguous space. Try a different allocation method.");}
 f.content=content;f.size=size;f.blocks=blocks;f.indexBlock=null;if(f.method==="indexed"){let occupied=new Set(files.flatMap(x=>[...x.blocks,...(x.indexBlock===null?[]:[x.indexBlock])]));f.indexBlock=Array.from({length:TOTAL_BLOCKS},(_,i)=>i).find(i=>!occupied.has(i)&&!blocks.includes(i));}f.modified=now();files.push(f);log("File written",`${f.name} · ${size} bytes`);renderAll();selectFile(f.id);toast("Changes saved to disk.");}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderDisk(){let method=$("allocationSelect").value;let cells=Array.from({length:TOTAL_BLOCKS},(_,i)=>({i,kind:"free",owner:""}));files.forEach(f=>{f.blocks.forEach(b=>cells[b]={i:b,kind:"used",owner:f.name});if(f.indexBlock!==null)cells[f.indexBlock]={i:f.indexBlock,kind:"index",owner:f.name}});
 $("diskGrid").innerHTML=cells.map(c=>`<div class="disk-block ${c.kind}" title="${c.owner?escapeHtml(c.owner):"Free"} · Block ${c.i+1}">${String(c.i+1).padStart(2,"0")}${c.kind!=="free"?`<small>${c.kind==="index"?"IDX":"DATA"}</small>`:""}</div>`).join("");
 let used=usedBlocks(),frag=calculateFragmentation();$("allocationDetails").innerHTML=[["Total capacity",`${TOTAL_BLOCKS*BLOCK_SIZE} KB`],["Used blocks",`${used} / ${TOTAL_BLOCKS}`],["Free blocks",freeBlocks()],["Files stored",files.length],["Fragmentation indicator",`${frag} free run(s)`]].map(([a,b])=>`<div class="detail-row"><span>${a}</span><b>${b}</b></div>`).join("");
 let m=methods[method];$("methodExplanation").innerHTML=`<strong>${m.name}</strong><p>${m.desc}</p><p><strong>Advantages:</strong> ${m.pros}</p><p><strong>Limitations:</strong> ${m.cons}</p><p>Change the allocation method when creating a new file to compare how its blocks are placed on the disk.</p>`;
}
function calculateFragmentation(){let occupied=new Set(files.flatMap(f=>f.blocks));let runs=0,inside=false;for(let i=0;i<TOTAL_BLOCKS;i++){if(!occupied.has(i)&&!inside){runs++;inside=true}else if(occupied.has(i))inside=false}return runs}
function renderActivity(){$("activityList").innerHTML=activity.length?activity.map(a=>`<div class="activity-item"><i class="activity-mark">✓</i><div><strong>${escapeHtml(a.action)}</strong><small>${escapeHtml(a.detail)} · ${a.time}</small></div></div>`).join(""):`<div class="empty">No activity yet. Create a file to get started.</div>`}
function updateStats(){let used=usedBlocks(),total=TOTAL_BLOCKS*BLOCK_SIZE,free=TOTAL_BLOCKS-used;$("statFiles").textContent=files.length;$("statUsed").textContent=`${used*BLOCK_SIZE} KB`;$("statFree").textContent=`${free*BLOCK_SIZE} KB available`;$("statBlocks").textContent=free;$("statEvents").textContent=accessEvents;$("usagePercent").textContent=`${Math.round(used/TOTAL_BLOCKS*100)}%`;$("usageDonut").style.background=`conic-gradient(#6c5fe8 ${used/TOTAL_BLOCKS*360}deg,#edf0f6 0deg)`;$("legendUsed").textContent=`${used*BLOCK_SIZE} KB`;$("legendFree").textContent=`${free*BLOCK_SIZE} KB`;$("legendFrag").textContent=calculateFragmentation()}
function renderFileOptions(){let val=$("accessFileSelect").value;$("accessFileSelect").innerHTML=files.length?files.map(f=>`<option value="${escapeHtml(f.name)}">${escapeHtml(f.name)}</option>`).join(""):`<option value="">No files available</option>`;if(files.some(f=>f.name===val))$("accessFileSelect").value=val}
function renderAccess(){let names=Object.keys(locks);$("lockList").innerHTML=names.length?names.map(name=>{let l=locks[name];return `<div class="lock-row"><div><strong>${escapeHtml(name)}</strong><small>${l.readers.length?`Readers: ${l.readers.join(", ")}`:"No readers"}${l.writer?` · Writer: ${l.writer}`:""}</small></div><span class="lock-badge ${l.writer?"write":""}">${l.writer?"WRITE LOCK":"READ LOCK"}</span></div>`}).join(""):`<div class="empty">No active locks.</div>`;
 $("queueList").innerHTML=waiting.length?waiting.map((w,i)=>`<div class="queue-row"><div><strong>${escapeHtml(w.process)} → ${escapeHtml(w.file)}</strong><small>${w.operation.toUpperCase()} request · Position ${i+1}</small></div><button data-cancel="${i}">Cancel</button></div>`).join(""):`<div class="empty">No waiting requests.</div>`;
 document.querySelectorAll("[data-cancel]").forEach(b=>b.onclick=()=>{waiting.splice(+b.dataset.cancel,1);renderAccess();toast("Waiting request cancelled.")});renderFileOptions()}
function requestAccess(){let process=$("processSelect").value,file=$("accessFileSelect").value,operation=$("accessOperation").value;if(!file)return toast("Create a file before requesting access.");let lock=locks[file]||(locks[file]={readers:[],writer:null});let allowed=operation==="read"?!lock.writer:(!lock.writer&&lock.readers.length===0);
 if(allowed){if(operation==="read")lock.readers.push(process);else lock.writer=process;accessEvents++;let f=files.find(x=>x.name===file);if(f)f.accessCount++;log(`${operation==="read"?"File read lock":"File write lock"}`,`${process} accessed ${file}`);renderAccess();toast("Access granted.");}
 else{waiting.push({process,file,operation});log("Access queued",`${process} is waiting to ${operation} ${file}`);renderAccess();toast("Conflict detected. Request added to waiting queue.");}}
function releaseLock(file,process){let l=locks[file];if(!l)return;l.readers=l.readers.filter(p=>p!==process);if(l.writer===process)l.writer=null;if(!l.writer&&!l.readers.length)delete locks[file]}
function resolveNext(){if(!waiting.length)return toast("Waiting queue is empty.");let w=waiting[0],l=locks[w.file]||(locks[w.file]={readers:[],writer:null});let allowed=w.operation==="read"?!l.writer:(!l.writer&&!l.readers.length);if(!allowed)return toast("The file is still locked. Release the active lock first.");waiting.shift();if(w.operation==="read")l.readers.push(w.process);else l.writer=w.process;accessEvents++;log("Queued access granted",`${w.process} granted ${w.operation} access to ${w.file}`);renderAccess();toast("Next waiting request granted.");}
function releaseAllLocks(){Object.keys(locks).forEach(name=>{let l=locks[name];[...l.readers,...(l.writer?[l.writer]:[])].forEach(p=>releaseLock(name,p))});renderAccess()}
function renderAll(){renderFiles();renderDisk();renderAccess();updateStats()}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("newFileBtn").onclick=()=>$("fileDialog").showModal();$("createForm").onsubmit=e=>{e.preventDefault();let f=createFile($("newName").value,$("newContent").value,$("newAllocation").value);if(f){$("fileDialog").close();$("createForm").reset();go("files");selectFile(f.id)}};
$("saveFileBtn").onclick=saveSelected;$("fileSearch").oninput=renderFiles;$("allocationSelect").onchange=renderDisk;$("requestAccessBtn").onclick=requestAccess;$("resolveQueueBtn").onclick=resolveNext;
$("clearLog").onclick=()=>{activity=[];renderActivity();toast("Activity history cleared.")};
$("editorName").addEventListener("change",()=>{let f=files.find(x=>x.id===selectedId);if(!f)return;let n=$("editorName").value.trim();if(!n||files.some(x=>x.id!==f.id&&x.name.toLowerCase()===n.toLowerCase())){$("editorName").value=f.name;return toast("File name is invalid or already in use.")}f.name=n;log("File renamed",n);renderAll()});
renderAll();
