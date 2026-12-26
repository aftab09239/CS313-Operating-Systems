
"use strict";

/* ==========================================
   CS313 Assignment 1
   CPU Scheduling Simulation Engine
   Student: Aftab Ahmad
   ========================================== */

function validateProcesses(processes) {
  if (!Array.isArray(processes) || processes.length === 0) {
    throw new Error("Enter at least one process.");
  }

  const ids = new Set();

  processes.forEach((p) => {
    if (!p.id || !String(p.id).trim()) {
      throw new Error("Every process must have an ID.");
    }

    if (ids.has(String(p.id))) {
      throw new Error(`Duplicate process ID: ${p.id}`);
    }
    ids.add(String(p.id));

    if (!Number.isInteger(p.arrival) || p.arrival < 0) {
      throw new Error(`${p.id}: Arrival time must be a non-negative integer.`);
    }

    if (!Number.isInteger(p.burst) || p.burst <= 0) {
      throw new Error(`${p.id}: Burst time must be a positive integer.`);
    }

    if (!Number.isInteger(p.priority)) {
      throw new Error(`${p.id}: Priority must be an integer.`);
    }
  });
}

function prepareProcesses(processes) {
  validateProcesses(processes);

  return processes.map((p, index) => ({
    ...p,
    id: String(p.id).trim(),
    index,
    remaining: p.burst,
    firstStart: null
  }));
}

function createResult(p, completion) {
  const turnaround = completion - p.arrival;

  return {
    id: p.id,
    arrival: p.arrival,
    burst: p.burst,
    priority: p.priority,
    start: p.firstStart,
    completion,
    turnaround,
    waiting: turnaround - p.burst,
    response: p.firstStart - p.arrival
  };
}

function finishSimulation(processes, results, gantt) {
  const firstArrival = Math.min(...processes.map(p => p.arrival));
  const lastCompletion = Math.max(...results.map(p => p.completion));
  const elapsed = lastCompletion - firstArrival;

  // Display process results in original input order.
  const inputOrder = new Map(
    processes.map((p, index) => [p.id, index])
  );

  results.sort(
    (a, b) => inputOrder.get(a.id) - inputOrder.get(b.id)
  );

  const count = results.length;

  return {
    results,
    gantt,
    throughput: elapsed > 0 ? count / elapsed : 0,
    averageWaiting: results.reduce((s, p) => s + p.waiting, 0) / count,
    averageTurnaround: results.reduce((s, p) => s + p.turnaround, 0) / count,
    averageResponse: results.reduce((s, p) => s + p.response, 0) / count,
    totalTime: elapsed
  };
}

/* 1. First-Come, First-Served: non-preemptive */

function calculateFCFS(processes) {
  validateProcesses(processes);

  const queue = prepareProcesses(processes).sort(
    (a, b) => a.arrival - b.arrival || a.index - b.index
  );

  const results = [];
  const gantt = [];
  let time = 0;

  for (const p of queue) {
    if (time < p.arrival) {
      gantt.push({ process: "IDLE", start: time, end: p.arrival });
      time = p.arrival;
    }

    p.firstStart = time;
    const start = time;
    time += p.burst;

    gantt.push({ process: p.id, start, end: time });
    results.push(createResult(p, time));
  }

  return finishSimulation(processes, results, gantt);
}

/* 2. Shortest Job Next: non-preemptive */

function calculateSJN(processes) {
  const pending = prepareProcesses(processes);
  const results = [];
  const gantt = [];
  let time = 0;

  while (pending.length > 0) {
    const available = pending.filter(p => p.arrival <= time);

    if (available.length === 0) {
      const nextArrival = Math.min(...pending.map(p => p.arrival));
      gantt.push({ process: "IDLE", start: time, end: nextArrival });
      time = nextArrival;
      continue;
    }

    available.sort(
      (a, b) =>
        a.burst - b.burst ||
        a.arrival - b.arrival ||
        a.index - b.index
    );

    const p = available[0];
    pending.splice(pending.indexOf(p), 1);

    p.firstStart = time;
    const start = time;
    time += p.burst;

    gantt.push({ process: p.id, start, end: time });
    results.push(createResult(p, time));
  }

  return finishSimulation(processes, results, gantt);
}

/* 3. Round Robin: preemptive */

function calculateRR(processes, quantum = 2) {
  if (!Number.isInteger(quantum) || quantum <= 0) {
    throw new Error("Round Robin quantum must be a positive integer.");
  }

  const pending = prepareProcesses(processes).sort(
    (a, b) => a.arrival - b.arrival || a.index - b.index
  );

  const results = [];
  const gantt = [];
  const ready = [];
  let time = 0;
  let next = 0;

  while (results.length < pending.length) {
    if (ready.length === 0 && next < pending.length &&
        time < pending[next].arrival) {
      gantt.push({
        process: "IDLE",
        start: time,
        end: pending[next].arrival
      });
      time = pending[next].arrival;
    }

    while (next < pending.length && pending[next].arrival <= time) {
      ready.push(pending[next++]);
    }

    if (ready.length === 0) continue;

    const p = ready.shift();

    if (p.firstStart === null) p.firstStart = time;

    const start = time;
    const runTime = Math.min(quantum, p.remaining);

    time += runTime;
    p.remaining -= runTime;

    gantt.push({ process: p.id, start, end: time });

    // Arrivals during this quantum enter before the unfinished process.
    while (next < pending.length && pending[next].arrival <= time) {
      ready.push(pending[next++]);
    }

    if (p.remaining > 0) {
      ready.push(p);
    } else {
      results.push(createResult(p, time));
    }
  }

  return finishSimulation(processes, results, gantt);
}

/* 4. Priority Scheduling: preemptive or non-preemptive
   Lower numerical priority = higher priority. */

function calculatePriority(processes, mode = "nonpreemptive") {
  if (!["preemptive", "nonpreemptive"].includes(mode)) {
    throw new Error("Select a valid priority scheduling mode.");
  }

  const pending = prepareProcesses(processes);
  const results = [];
  const gantt = [];
  let time = 0;

  if (mode === "nonpreemptive") {
    while (pending.length > 0) {
      const available = pending.filter(p => p.arrival <= time);

      if (available.length === 0) {
        const nextArrival = Math.min(...pending.map(p => p.arrival));
        gantt.push({ process: "IDLE", start: time, end: nextArrival });
        time = nextArrival;
        continue;
      }

      available.sort(
        (a, b) =>
          a.priority - b.priority ||
          a.arrival - b.arrival ||
          a.index - b.index
      );

      const p = available[0];
      pending.splice(pending.indexOf(p), 1);

      p.firstStart = time;
      const start = time;
      time += p.burst;

      gantt.push({ process: p.id, start, end: time });
      results.push(createResult(p, time));
    }

    return finishSimulation(processes, results, gantt);
  }

  // Preemptive priority: run one time unit at a time.
  let completed = 0;
  let previousProcess = null;
  let segmentStart = 0;

  while (completed < pending.length) {
    const available = pending.filter(
      p => p.arrival <= time && p.remaining > 0
    );

    if (available.length === 0) {
      if (previousProcess !== "IDLE") {
        if (previousProcess !== null && time > segmentStart) {
          gantt.push({
            process: previousProcess,
            start: segmentStart,
            end: time
          });
        }

        previousProcess = "IDLE";
        segmentStart = time;
      }

      const future = pending
        .filter(p => p.remaining > 0 && p.arrival > time)
        .sort((a, b) => a.arrival - b.arrival || a.index - b.index)[0];

      if (!future) break;

      time = future.arrival;
      continue;
    }

    available.sort(
      (a, b) =>
        a.priority - b.priority ||
        a.arrival - b.arrival ||
        a.index - b.index
    );

    const p = available[0];

    if (previousProcess !== p.id) {
      if (previousProcess !== null && time > segmentStart) {
        gantt.push({
          process: previousProcess,
          start: segmentStart,
          end: time
        });
      }

      previousProcess = p.id;
      segmentStart = time;
    }

    if (p.firstStart === null) p.firstStart = time;

    p.remaining--;
    time++;

    if (p.remaining === 0) {
      results.push(createResult(p, time));
      completed++;
    }
  }

  if (previousProcess !== null && time > segmentStart) {
    gantt.push({
      process: previousProcess,
      start: segmentStart,
      end: time
    });
  }

  return finishSimulation(processes, results, gantt);
}

/* Shared-file analysis: conceptual conflict and circular-wait demo */

function analyzeSharedFiles(processes) {
  const holders = [];
  const conflicts = [];
  const waits = [];

  processes.forEach(p => {
    const firstFile = (p.file || "").trim();
    const secondFile = (p.secondFile || "").trim();
    const operation = p.operation || "none";

    if (firstFile && operation !== "none") {
      holders.push({
        process: p.id,
        file: firstFile,
        operation
      });
    }

    if (secondFile && secondFile !== firstFile) {
      holders.push({
        process: p.id,
        file: secondFile,
        operation: "write"
      });
    }
  });

  for (let i = 0; i < holders.length; i++) {
    for (let j = i + 1; j < holders.length; j++) {
      const a = holders[i];
      const b = holders[j];

      if (a.process === b.process || a.file !== b.file) continue;

      if (a.operation === "write" || b.operation === "write") {
        conflicts.push({
          file: a.file,
          processA: a.process,
          processB: b.process
        });
      }
    }
  }

  // A process's second file is modeled as a requested resource.
  processes.forEach(p => {
    const requested = (p.secondFile || "").trim();
    const held = (p.file || "").trim();

    if (!requested || !held || requested === held) return;

    processes.forEach(other => {
      if (other.id === p.id) return;

      if ((other.file || "").trim() === requested &&
          (other.operation || "none") !== "none") {
        waits.push({
          from: p.id,
          to: other.id,
          requestedFile: requested,
          heldFile: held
        });
      }
    });
  });

  const circularWaits = [];
  waits.forEach(edge => {
    const reverse = waits.find(
      other => other.from === edge.to && other.to === edge.from
    );

    if (reverse && edge.from < edge.to) {
      circularWaits.push([edge.from, edge.to]);
    }
  });

  return { conflicts, waits, circularWaits };
}
