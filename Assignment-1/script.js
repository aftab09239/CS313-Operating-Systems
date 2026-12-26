
"use strict";

/* ==========================================
   CS313 Assignment 1 - User Interface
   Student: Aftab Ahmad
   ========================================== */

const processTable = document.getElementById("processTable");
const algorithmSelect = document.getElementById("algorithm");
const quantumInput = document.getElementById("quantum");
const priorityModeSelect = document.getElementById("priorityMode");

const runBtn = document.getElementById("runBtn");
const addBtn = document.getElementById("addProcessBtn");
const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");
const compareBtn = document.getElementById("compareBtn");
const analyzeFilesBtn = document.getElementById("analyzeFilesBtn");

const message = document.getElementById("message");
const ganttChart = document.getElementById("ganttChart");
const ganttScale = document.getElementById("ganttScale");
const resultsTable = document.getElementById("resultsTable");
const summary = document.getElementById("summary");
const comparisonTable = document.getElementById("comparisonTable");
const fileResults = document.getElementById("fileResults");

const metricElements = {
  waiting: document.getElementById("avgWaiting"),
  turnaround: document.getElementById("avgTurnaround"),
  response: document.getElementById("avgResponse"),
  throughput: document.getElementById("throughput")
};

const quantumField = document.getElementById("quantumField");
const priorityModeField = document.getElementById("priorityModeField");

let lastSimulation = null;

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function readProcesses() {
  return [...processTable.querySelectorAll("tr")].map(row => ({
    id: row.querySelector(".process-id").value.trim(),
    arrival: Number(row.querySelector(".arrival-time").value),
    burst: Number(row.querySelector(".burst-time").value),
    priority: Number(row.querySelector(".priority-value").value),
    file: row.querySelector(".file-name").value.trim(),
    operation: row.querySelector(".file-operation").value,
    secondFile: row.querySelector(".second-file").value.trim()
  }));
}

function validateInput(processes) {
  if (processes.length === 0) {
    return "Please add at least one process.";
  }

  const ids = processes.map(p => p.id);

  if (ids.some(id => !id)) {
    return "Process IDs cannot be empty.";
  }

  if (new Set(ids).size !== ids.length) {
    return "Process IDs must be unique.";
  }

  for (const p of processes) {
    if (!Number.isInteger(p.arrival) || p.arrival < 0) {
      return `${p.id}: Arrival time must be a non-negative integer.`;
    }

    if (!Number.isInteger(p.burst) || p.burst <= 0) {
      return `${p.id}: Burst time must be a positive integer.`;
    }

    if (!Number.isInteger(p.priority)) {
      return `${p.id}: Priority must be an integer.`;
    }
  }

  if (algorithmSelect.value === "rr") {
    const quantum = Number(quantumInput.value);

    if (!Number.isInteger(quantum) || quantum <= 0) {
      return "Round Robin time quantum must be a positive integer.";
    }
  }

  return "";
}

function getAlgorithmName(algorithm) {
  const names = {
    fcfs: "FCFS",
    sjn: "SJN",
    rr: "Round Robin",
    priority: "Priority Scheduling"
  };

  if (algorithm === "priority") {
    return `Priority (${priorityModeSelect.value === "preemptive"
      ? "Preemptive"
      : "Non-preemptive"})`;
  }

  return names[algorithm] || algorithm;
}

function calculateSelectedAlgorithm(processes, algorithm) {
  if (typeof calculateFCFS !== "function" ||
      typeof calculateSJN !== "function" ||
      typeof calculateRR !== "function" ||
      typeof calculatePriority !== "function") {
    throw new Error(
      "A scheduling function is missing. Check scheduler.js and save it."
    );
  }

  switch (algorithm) {
    case "fcfs":
      return calculateFCFS(processes);

    case "sjn":
      return calculateSJN(processes);

    case "rr":
      return calculateRR(processes, Number(quantumInput.value));

    case "priority":
      return calculatePriority(processes, priorityModeSelect.value);

    default:
      throw new Error("Please select a valid scheduling algorithm.");
  }
}

function makeCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  return cell;
}

function drawResults(data) {
  resultsTable.innerHTML = "";

  data.results.forEach(p => {
    const row = document.createElement("tr");

    [
      p.id,
      p.arrival,
      p.burst,
      p.start,
      p.completion,
      p.turnaround,
      p.waiting,
      p.response
    ].forEach(value => row.appendChild(makeCell(value)));

    resultsTable.appendChild(row);
  });

  ganttChart.innerHTML = "";
  ganttScale.innerHTML = "";

  if (!data.gantt.length) {
    ganttChart.textContent = "No execution segments to display.";
    return;
  }

  const totalDuration = Math.max(
    1,
    ...data.gantt.map(segment => segment.end)
  );

  data.gantt.forEach(segment => {
    const block = document.createElement("div");
    block.className = "gantt-block";

    if (segment.process === "IDLE") {
      block.classList.add("idle");
    }

    block.textContent =
      `${segment.process}\n${segment.start}–${segment.end}`;

    const duration = segment.end - segment.start;
    block.style.width = `${Math.max(76, duration * 38)}px`;
    block.title =
      `${segment.process}: ${segment.start} to ${segment.end}`;

    ganttChart.appendChild(block);
  });

  const scaleText = document.createElement("span");
  scaleText.textContent = `Timeline ends at time ${totalDuration}.`;
  ganttScale.appendChild(scaleText);

  const count = data.results.length;

  const average = key =>
    count
      ? data.results.reduce((sum, p) => sum + p[key], 0) / count
      : 0;

  const avgWaiting = data.averageWaiting ?? average("waiting");
  const avgTurnaround = data.averageTurnaround ?? average("turnaround");
  const avgResponse = data.averageResponse ?? average("response");

  metricElements.waiting.textContent = avgWaiting.toFixed(2);
  metricElements.turnaround.textContent = avgTurnaround.toFixed(2);
  metricElements.response.textContent = avgResponse.toFixed(2);
  metricElements.throughput.textContent = data.throughput.toFixed(4);

  summary.textContent =
    `Average waiting time: ${avgWaiting.toFixed(2)} | ` +
    `Average turnaround time: ${avgTurnaround.toFixed(2)} | ` +
    `Average response time: ${avgResponse.toFixed(2)} | ` +
    `Throughput: ${data.throughput.toFixed(4)} processes per time unit.`;
}

function addProcessRow(values = null) {
  const row = document.createElement("tr");
  const processNumber = processTable.querySelectorAll("tr").length + 1;

  const process = values || [
    `P${processNumber}`, 0, 1, 1, "", "none", ""
  ];

  const fields = [
    { className: "process-id", value: process[0], type: "text", label: "Process ID" },
    { className: "arrival-time", value: process[1], type: "number", label: "Arrival time", min: "0" },
    { className: "burst-time", value: process[2], type: "number", label: "Burst time", min: "1" },
    { className: "priority-value", value: process[3], type: "number", label: "Priority" },
    { className: "file-name", value: process[4] || "", type: "text", label: "File name" }
  ];

  fields.forEach(field => {
    const cell = document.createElement("td");
    const input = document.createElement("input");

    input.className = field.className;
    input.type = field.type;
    input.value = field.value;
    input.setAttribute("aria-label", `${process[0]} ${field.label}`);

    if (field.min !== undefined) input.min = field.min;

    cell.appendChild(input);
    row.appendChild(cell);
  });

  const operationCell = document.createElement("td");
  const operation = document.createElement("select");
  operation.className = "file-operation";
  operation.setAttribute("aria-label", `${process[0]} file operation`);

  [
    ["none", "None"],
    ["read", "Read"],
    ["write", "Write"]
  ].forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    operation.appendChild(option);
  });

  operation.value = process[5] || "none";
  operationCell.appendChild(operation);
  row.appendChild(operationCell);

  const secondFileCell = document.createElement("td");
  const secondFile = document.createElement("input");
  secondFile.className = "second-file";
  secondFile.value = process[6] || "";
  secondFile.placeholder = "Optional";
  secondFile.setAttribute("aria-label", `${process[0]} second file`);
  secondFileCell.appendChild(secondFile);
  row.appendChild(secondFileCell);

  const actionCell = document.createElement("td");
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-process secondary";
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${process[0]}`);
  actionCell.appendChild(removeButton);
  row.appendChild(actionCell);

  processTable.appendChild(row);
}

function loadSampleData() {
  processTable.innerHTML = "";

  const sample = [
    ["P1", 0, 5, 3, "FileA", "write", "FileB"],
    ["P2", 1, 3, 1, "FileB", "write", "FileA"],
    ["P3", 2, 8, 4, "FileA", "read", ""],
    ["P4", 3, 2, 2, "FileC", "read", ""]
  ];

  sample.forEach(addProcessRow);
  setMessage("Sample data loaded. Choose an algorithm and run the simulation.");
}

function clearProcesses() {
  processTable.innerHTML = "";
  lastSimulation = null;

  ganttChart.innerHTML =
    '<p class="empty-state">Run a simulation to display the Gantt chart.</p>';

  ganttScale.innerHTML = "";
  resultsTable.innerHTML =
    '<tr><td colspan="8" class="empty-state">No results yet.</td></tr>';

  comparisonTable.innerHTML =
    '<tr><td colspan="5" class="empty-state">No comparison yet.</td></tr>';

  fileResults.innerHTML =
    '<p class="empty-state">Enter file operations and analyze them to see potential conflicts.</p>';

  summary.textContent = "Run a simulation to calculate performance metrics.";

  Object.values(metricElements).forEach(element => {
    element.textContent = "—";
  });

  setMessage("All processes cleared.");
}

function runSimulation() {
  const processes = readProcesses();
  const error = validateInput(processes);

  if (error) {
    setMessage(error, true);
    return;
  }

  try {
    const algorithm = algorithmSelect.value;
    const data = calculateSelectedAlgorithm(processes, algorithm);

    drawResults(data);

    lastSimulation = {
      processes,
      algorithm,
      data
    };

    setMessage(`${getAlgorithmName(algorithm)} simulation completed successfully.`);
  } catch (error) {
    setMessage(error.message || "Simulation failed.", true);
  }
}

function compareAlgorithms() {
  const processes = readProcesses();
  const error = validateInput(processes);

  if (error) {
    setMessage(error, true);
    return;
  }

  const configurations = [
    ["FCFS", () => calculateFCFS(processes)],
    ["SJN", () => calculateSJN(processes)],
    ["Round Robin", () => calculateRR(processes, Number(quantumInput.value))],
    ["Priority (Non-preemptive)", () => calculatePriority(processes, "nonpreemptive")],
    ["Priority (Preemptive)", () => calculatePriority(processes, "preemptive")]
  ];

  try {
    comparisonTable.innerHTML = "";

    configurations.forEach(([name, calculate]) => {
      const data = calculate();
      const row = document.createElement("tr");

      const avg = key =>
        data.results.reduce((sum, p) => sum + p[key], 0) /
        data.results.length;

      [
        name,
        avg("waiting").toFixed(2),
        avg("turnaround").toFixed(2),
        avg("response").toFixed(2),
        data.throughput.toFixed(4)
      ].forEach(value => row.appendChild(makeCell(value)));

      comparisonTable.appendChild(row);
    });

    setMessage("Algorithm comparison completed successfully.");
  } catch (error) {
    setMessage(error.message || "Comparison failed.", true);
  }
}

function analyzeFiles() {
  const processes = readProcesses();

  if (processes.length === 0) {
    fileResults.textContent = "Add processes before analyzing shared files.";
    return;
  }

  if (typeof analyzeSharedFiles !== "function") {
    fileResults.textContent = "Shared-file analysis function is missing.";
    return;
  }

  const analysis = analyzeSharedFiles(processes);
  fileResults.innerHTML = "";

  if (analysis.conflicts.length === 0 &&
      analysis.circularWaits.length === 0) {
    const item = document.createElement("div");
    item.className = "file-result success";
    item.textContent =
      "No shared-file write conflicts or pairwise circular waits were detected in the current input.";
    fileResults.appendChild(item);
    return;
  }

  analysis.conflicts.forEach(conflict => {
    const item = document.createElement("div");
    item.className = "file-result warning";
    item.textContent =
      `Potential read/write conflict: ${conflict.processA} and ` +
      `${conflict.processB} access ${conflict.file}, and at least one operation writes.`;
    fileResults.appendChild(item);
  });

  analysis.circularWaits.forEach(([a, b]) => {
    const item = document.createElement("div");
    item.className = "file-result warning";
    item.textContent =
      `Potential circular wait: ${a} and ${b} request files held by one another.`;
    fileResults.appendChild(item);
  });

  if (analysis.waits.length > 0) {
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent =
      "This is a conceptual demonstration based on the entered file names; " +
      "it does not implement actual file locks or prove a real operating-system deadlock.";
    fileResults.appendChild(note);
  }
}

/* Update visibility of algorithm-specific controls. */
function updateAlgorithmControls() {
  quantumField.hidden = algorithmSelect.value !== "rr";
  priorityModeField.hidden = algorithmSelect.value !== "priority";
}

runBtn.addEventListener("click", runSimulation);
addBtn.addEventListener("click", () => addProcessRow());
sampleBtn.addEventListener("click", loadSampleData);
clearBtn.addEventListener("click", clearProcesses);
compareBtn.addEventListener("click", compareAlgorithms);
analyzeFilesBtn.addEventListener("click", analyzeFiles);

algorithmSelect.addEventListener("change", updateAlgorithmControls);

processTable.addEventListener("click", event => {
  const button = event.target.closest(".remove-process");
  if (!button) return;

  button.closest("tr").remove();
  setMessage("Process removed.");
});

updateAlgorithmControls();
