// Simple CPU Scheduling Simulator
// Supports FCFS, SJF (non-preemptive), Priority (non-preemptive), Round Robin

const $ = id => document.getElementById(id);

function createProcessRow(pid, arrival=0, burst=1, priority=0){
  const div = document.createElement('div');
  div.className = 'process-row';
  div.innerHTML = `
    <div class="pid">P${pid}</div>
    <input type="number" class="arrival" min="0" value="${arrival}" title="Arrival Time" placeholder="Arrival" />
    <input type="number" class="burst" min="1" value="${burst}" title="Burst Time" placeholder="Burst" />
    <input type="number" class="priority" min="0" value="${priority}" title="Priority (lower = higher)" placeholder="Priority" />
    <button class="delete-btn" title="Delete Process">✕</button>
  `;
  div.querySelector('.delete-btn').addEventListener('click', ()=>{
    div.remove();
    renumberProcesses();
  });
  return div;
}

function renumberProcesses(){
  const rows = Array.from(document.querySelectorAll('.process-row'));
  rows.forEach((row,i)=>{
    row.querySelector('.pid').textContent = `P${i+1}`;
  });
}

function randomInt(a,b){return Math.floor(Math.random()*(b-a+1))+a}

function gatherProcesses(){
  const nodes = Array.from(document.querySelectorAll('.process-row'));
  return nodes.map((n,i)=>({
    pid: i+1,
    arrival: Math.max(0,Number(n.querySelector('.arrival').value)||0),
    burst: Math.max(1,Number(n.querySelector('.burst').value)||1),
    priority: Math.max(0,Number(n.querySelector('.priority').value)||0),
  }));
}

function simulate(algorithm, processes, quantum=2){
  // Copy
  processes = processes.map(p=>({...p}));
  processes.sort((a,b)=>a.arrival-b.arrival || a.pid-b.pid);

  const timeline = [];
  const results = {};

  if(algorithm==='fcfs'){
    let time=0;
    for(const p of processes){
      time = Math.max(time, p.arrival);
      timeline.push({pid:p.pid,start:time,duration:p.burst});
      time += p.burst;
      results[p.pid] = {ct:time, tat: time - p.arrival, wt: time - p.arrival - p.burst};
    }
  } else if(algorithm==='sjf'){
    let time=0;
    const queue = [];
    const remaining = processes.slice();
    while(remaining.length||queue.length){
      while(remaining.length && remaining[0].arrival<=time) queue.push(remaining.shift());
      if(!queue.length){ time = remaining[0].arrival; continue; }
      queue.sort((a,b)=>a.burst - b.burst || a.arrival - b.arrival || a.pid - b.pid);
      const p = queue.shift();
      timeline.push({pid:p.pid,start:time,duration:p.burst});
      time += p.burst;
      results[p.pid] = {ct:time, tat: time - p.arrival, wt: time - p.arrival - p.burst};
    }
  } else if(algorithm==='priority'){
    let time=0;
    const queue = [];
    const remaining = processes.slice();
    while(remaining.length||queue.length){
      while(remaining.length && remaining[0].arrival<=time) queue.push(remaining.shift());
      if(!queue.length){ time = remaining[0].arrival; continue; }
      queue.sort((a,b)=>a.priority - b.priority || a.arrival - b.arrival || a.pid - b.pid);
      const p = queue.shift();
      timeline.push({pid:p.pid,start:time,duration:p.burst});
      time += p.burst;
      results[p.pid] = {ct:time, tat: time - p.arrival, wt: time - p.arrival - p.burst};
    }
  } else if(algorithm==='rr'){
    let time=0;
    const queue = [];
    const remaining = processes.map(p=>({...p, rem:p.burst}));
    while(remaining.some(r=>r.rem>0)){
      const available = remaining.filter(r=>r.arrival<=time && r.rem>0);
      if(!available.length){ time = Math.min(...remaining.filter(r=>r.rem>0).map(r=>r.arrival)); continue; }
      // simple round robin order by arrival then pid
      for(const p of available){
        const exec = Math.min(quantum, p.rem);
        timeline.push({pid:p.pid,start:time,duration:exec});
        time += exec;
        p.rem -= exec;
        if(p.rem===0){ results[p.pid] = {ct:time, tat: time - p.arrival, wt: time - p.arrival - p.burst}; }
      }
    }
  }

  return {timeline, results};
}

function renderGantt(timeline){
  const container = $('gantt');
  const timelineDiv = $('gantt-timeline');
  container.innerHTML = '';
  timelineDiv.innerHTML = '';
  
  if(!timeline.length){
    container.textContent = 'No timeline yet. Click Simulate to generate Gantt chart.';
    container.style.justifyContent = 'center';
    container.style.color = 'var(--muted)';
    return;
  }
  
  container.style.justifyContent = 'flex-start';
  container.style.color = 'inherit';
  
  const totalEnd = Math.max(...timeline.map(t=>t.start+t.duration));
  const pixelsPerUnit = Math.max(20, Math.min(50, 600/totalEnd));
  
  // Render bars
  for(const seg of timeline){
    const el = document.createElement('div');
    el.className = 'bar';
    const hue = (seg.pid*47) % 360;
    el.style.background = `linear-gradient(135deg,hsl(${hue} 70% 50%), hsl(${(hue+30)%360} 70% 40%))`;
    el.style.width = (seg.duration * pixelsPerUnit) + 'px';
    
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = `P${seg.pid} | Start: ${seg.start} | Duration: ${seg.duration}`;
    
    el.innerHTML = `
      <span>P${seg.pid}</span>
      <span class="time-label">${seg.start}-${seg.start+seg.duration}</span>
    `;
    el.appendChild(tooltip);
    container.appendChild(el);
  }
  
  // Render timeline axis
  for(const seg of timeline){
    const tick = document.createElement('div');
    tick.className = 'tick';
    tick.style.width = (seg.duration * pixelsPerUnit) + 'px';
    tick.textContent = seg.start;
    timelineDiv.appendChild(tick);
  }
  
  // Add final tick
  const finalTick = document.createElement('div');
  finalTick.className = 'tick';
  finalTick.style.width = '30px';
  finalTick.textContent = totalEnd;
  timelineDiv.appendChild(finalTick);
}

function renderMetrics(processes, results){
  const tbody = document.querySelector('#metrics tbody');
  tbody.innerHTML = '';
  let sumT=0,sumW=0,sumCT=0;
  for(const p of processes){
    const r = results[p.pid] || {ct:'-',tat:'-',wt:'-'};
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>P${p.pid}</td><td>${p.arrival}</td><td>${p.burst}</td><td>${p.priority}</td><td>${r.ct}</td><td>${r.tat}</td><td>${r.wt}</td>`;
    tbody.appendChild(tr);
    if(typeof r.tat==='number'){ sumT+=r.tat; sumW+=r.wt; sumCT+=r.ct; }
  }
  const n = processes.length;
  $('avg-ct').textContent = n? (sumCT/n).toFixed(2):'-';
  $('avg-tat').textContent = n? (sumT/n).toFixed(2):'-';
  $('avg-wt').textContent = n? (sumW/n).toFixed(2):'-';
}

// UI wiring
function generateProcesses(count){
  const area = $('processes-area'); area.innerHTML = '';
  for(let i=1;i<=count;i++) area.appendChild(createProcessRow(i, randomInt(0,4), randomInt(1,8), randomInt(0,4)));
}

function clearResults(){
  $('gantt').innerHTML = '<div style="text-align:center;color:var(--muted)">No timeline yet. Click Simulate to generate Gantt chart.</div>';
  $('gantt-timeline').innerHTML = '';
  const tbody = document.querySelector('#metrics tbody');
  tbody.innerHTML = '';
  $('avg-ct').textContent = '-';
  $('avg-tat').textContent = '-';
  $('avg-wt').textContent = '-';
}

document.addEventListener('DOMContentLoaded', ()=>{
  $('generate').addEventListener('click', ()=>{
    const c = Math.max(1, Math.min(12, Number($('process-count').value)||1));
    generateProcesses(c);
  });

  $('add-process').addEventListener('click', ()=>{
    const area = $('processes-area');
    const currentCount = area.querySelectorAll('.process-row').length;
    if(currentCount >= 12){
      alert('Maximum 12 processes allowed!');
      return;
    }
    area.appendChild(createProcessRow(currentCount+1, 0, 1, 0));
  });

  $('algorithm').addEventListener('change', (e)=>{
    const rr = e.target.value==='rr';
    $('quantum').classList.toggle('hidden', !rr);
    $('quantum-label').classList.toggle('hidden', !rr);
  });

  $('simulate').addEventListener('click', ()=>{
    const alg = $('algorithm').value;
    const q = Math.max(1, Number($('quantum').value)||2);
    const procs = gatherProcesses();
    if(!procs.length){
      alert('Please generate or add processes first!');
      return;
    }
    const {timeline, results} = simulate(alg, procs, q);
    renderGantt(timeline);
    renderMetrics(procs, results);
  });

  $('clear').addEventListener('click', clearResults);

  // initial
  generateProcesses(Number($('process-count').value)||4);
});
