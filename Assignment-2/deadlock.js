
const resources = [];
const allocations = new Map();
const waitingFor = new Map();
const terminatedProcesses = new Set();

function addResource() {
  const input = document.getElementById("resourceName");
  const name = input.value.trim();

  if (!name) {
    alert("Enter a resource name.");
    return;
  }

  if (resources.some(resource => resource.name === name)) {
    alert("Resource already exists.");
    return;
  }

  resources.push({
    name,
    owner: null
  });

  input.value = "";
  renderResources();
  updateDeadlockStats();
  logDeadlock(`Resource ${name} added.`);
}

function renderResources() {
  const list = document.getElementById("resourceList");
  if (!list) return;

  list.innerHTML = "";

  resources.forEach(resource => {
    const item = document.createElement("div");
    item.className = "resource-item";

    item.textContent =
      `${resource.name} — ${resource.owner || "Available"}`;

    list.appendChild(item);
  });

  updateResourceDropdowns();
}

function updateResourceDropdowns() {
  const select = document.getElementById("allocationResource");
  if (!select) return;

  const selected = select.value;

  select.innerHTML = `<option value="">Select Resource</option>`;

  resources.forEach(resource => {
    const option = document.createElement("option");
    option.value = resource.name;
    option.textContent = resource.name;
    select.appendChild(option);
  });

  if (resources.some(resource => resource.name === selected)) {
    select.value = selected;
  }
}

function updateProcessDropdown() {
  const select = document.getElementById("allocationProcess");
  if (!select) return;

  const selected = select.value;
  select.innerHTML = `<option value="">Select Process</option>`;

  processes.forEach(process => {
    if (terminatedProcesses.has(process.name)) return;

    const option = document.createElement("option");
    option.value = process.name;
    option.textContent = process.name;
    select.appendChild(option);
  });

  if ([...select.options].some(option => option.value === selected)) {
    select.value = selected;
  }
}

function allocateResource() {
  const processName =
    document.getElementById("allocationProcess").value;
  const resourceName =
    document.getElementById("allocationResource").value;

  if (!processName || !resourceName) {
    alert("Select a process and resource.");
    return;
  }

  const process = processes.find(p => p.name === processName);
  const resource = resources.find(r => r.name === resourceName);

  if (!process || !resource) return;

  if (resource.owner) {
    alert("Resource is already allocated. Use Request Resource.");
    return;
  }

  if (allocations.has(processName)) {
    alert("This simulator allows one resource per process.");
    return;
  }

  resource.owner = processName;
  allocations.set(processName, resourceName);
  waitingFor.delete(processName);

  process.status = "Using Resource";

  renderResources();
  renderDeadlockProcesses();
  updateDeadlockStats();

  logDeadlock(`${processName} allocated ${resourceName}.`);
}

function requestResource() {
  const processName =
    document.getElementById("allocationProcess").value;
  const resourceName =
    document.getElementById("allocationResource").value;

  if (!processName || !resourceName) {
    alert("Select a process and resource.");
    return;
  }

  const process = processes.find(p => p.name === processName);
  const resource = resources.find(r => r.name === resourceName);

  if (!process || !resource) return;

  if (allocations.get(processName) === resourceName) {
    alert("Process already owns this resource.");
    return;
  }

  if (waitingFor.has(processName)) {
    alert("This process is already waiting for a resource.");
    return;
  }

  if (!resource.owner) {
    if (allocations.has(processName)) {
      alert("This simulator allows one resource per process.");
      return;
    }

    resource.owner = processName;
    allocations.set(processName, resourceName);
    process.status = "Using Resource";

    logDeadlock(`${processName} received ${resourceName}.`);
  } else {
    waitingFor.set(processName, resourceName);
    process.status = "Waiting";

    logDeadlock(
      `${processName} is waiting for ${resourceName}, owned by ${resource.owner}.`
    );
  }

  renderResources();
  renderDeadlockProcesses();
  updateDeadlockStats();
  detectDeadlock();
}

function releaseResource() {
  const processName =
    document.getElementById("allocationProcess").value;

  if (!processName) {
    alert("Select a process.");
    return;
  }

  releaseProcessResource(processName);

  renderResources();
  renderDeadlockProcesses();
  updateDeadlockStats();
  detectDeadlock();
}

function releaseProcessResource(processName) {
  const resourceName = allocations.get(processName);

  if (resourceName) {
    const resource = resources.find(r => r.name === resourceName);

    if (resource) {
      resource.owner = null;
      logDeadlock(`${processName} released ${resourceName}.`);
      allocations.delete(processName);

      assignWaitingProcess(resource);
    }
  }

  waitingFor.delete(processName);

  const process = processes.find(p => p.name === processName);

  if (process && !terminatedProcesses.has(processName)) {
    process.status = "Ready";
  }
}

function assignWaitingProcess(resource) {
  const entry = [...waitingFor.entries()].find(
    ([, requestedResource]) => requestedResource === resource.name
  );

  if (!entry) return;

  const [processName] = entry;

  if (allocations.has(processName)) return;

  waitingFor.delete(processName);
  resource.owner = processName;
  allocations.set(processName, resource.name);

  const process = processes.find(p => p.name === processName);

  if (process) {
    process.status = "Using Resource";
  }

  logDeadlock(`${resource.name} assigned to waiting process ${processName}.`);
}

function buildWaitForGraph() {
  const graph = new Map();

  for (const [processName, resourceName] of waitingFor.entries()) {
    const resource = resources.find(r => r.name === resourceName);

    if (resource && resource.owner) {
      if (!graph.has(processName)) {
        graph.set(processName, []);
      }

      graph.get(processName).push(resource.owner);
    }
  }

  return graph;
}

function findDeadlockCycle(graph) {
  const visited = new Set();
  const active = new Set();
  const path = [];

  function dfs(node) {
    if (active.has(node)) {
      return path.slice(path.indexOf(node));
    }

    if (visited.has(node)) return null;

    visited.add(node);
    active.add(node);
    path.push(node);

    for (const neighbor of graph.get(node) || []) {
      const cycle = dfs(neighbor);
      if (cycle) return cycle;
    }

    path.pop();
    active.delete(node);

    return null;
  }

  for (const node of graph.keys()) {
    const cycle = dfs(node);
    if (cycle) return cycle;
  }

  return null;
}

function detectDeadlock() {
  const graph = buildWaitForGraph();
  const cycle = findDeadlockCycle(graph);

  const result = document.getElementById("deadlockResult");
  const status = document.getElementById("deadlockStatus");

  if (cycle) {
    result.textContent =
      `Deadlock detected! Cycle: ${cycle.join(" → ")} → ${cycle[0]}`;

    result.style.color = "#c0392b";

    if (status) status.textContent = "Detected";

    showRecoveryOptions(cycle);
    logDeadlock(`Deadlock detected involving ${cycle.join(", ")}.`);
  } else {
    result.textContent = "No deadlock detected. System is safe.";
    result.style.color = "#16834a";

    if (status) status.textContent = "Safe";

    hideRecoveryOptions();
  }

  updateDeadlockStats();
  return cycle;
}

function showRecoveryOptions(cycle) {
  let area = document.getElementById("recoveryArea");

  if (!area) {
    area = document.createElement("div");
    area.id = "recoveryArea";
    area.className = "recovery-area";

    document.getElementById("deadlockResult").after(area);
  }

  const options = cycle.map(name =>
    `<option value="${name}">${name}</option>`
  ).join("");

  area.innerHTML = `
    <h3>Deadlock Recovery</h3>
    <p>Select a process to terminate and release its resources.</p>

    <select id="recoveryProcess">
      ${options}
    </select>

    <button type="button" id="recoverDeadlock">
      Terminate Process & Recover
    </button>
  `;

  document.getElementById("recoverDeadlock")
    .addEventListener("click", recoverDeadlock);
}

function hideRecoveryOptions() {
  const area = document.getElementById("recoveryArea");

  if (area) area.innerHTML = "";
}

function recoverDeadlock() {
  const select = document.getElementById("recoveryProcess");

  if (!select || !select.value) return;

  const processName = select.value;
  const process = processes.find(p => p.name === processName);

  if (!process) return;

  releaseProcessResource(processName);
  terminatedProcesses.add(processName);

  process.status = "Terminated";

  logDeadlock(
    `${processName} terminated. Its resources have been released.`
  );

  updateProcessDropdown();
  renderResources();
  renderDeadlockProcesses();
  updateDeadlockStats();

  detectDeadlock();
}

function renderDeadlockProcesses() {
  const list = document.getElementById("deadlockProcessList");
  if (!list) return;

  list.innerHTML = "";

  processes.forEach(process => {
    const item = document.createElement("div");
    item.className = "process-item";

    item.textContent =
      `${process.name} — ${process.status}`;

    list.appendChild(item);
  });

  updateProcessDropdown();
}

function updateDeadlockStats() {
  const activeResources =
    document.getElementById("activeResources");

  const waitingProcesses =
    document.getElementById("waitingProcesses");

  if (activeResources) {
    activeResources.textContent =
      resources.filter(r => r.owner !== null).length;
  }

  if (waitingProcesses) {
    waitingProcesses.textContent = waitingFor.size;
  }
}

function logDeadlock(message) {
  const log = document.getElementById("deadlockLog");

  if (log) {
    const entry = document.createElement("div");
    entry.textContent =
      `${new Date().toLocaleTimeString()} — ${message}`;

    log.prepend(entry);
  }

  console.log(message);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("addResource")
    ?.addEventListener("click", addResource);

  document.getElementById("allocateResource")
    ?.addEventListener("click", allocateResource);

  document.getElementById("requestResource")
    ?.addEventListener("click", requestResource);

  document.getElementById("releaseResource")
    ?.addEventListener("click", releaseResource);

  document.getElementById("detectDeadlock")
    ?.addEventListener("click", detectDeadlock);

  renderResources();
  renderDeadlockProcesses();
});
