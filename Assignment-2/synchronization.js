
const processes = [];

let mutexLocked = false;
let mutexOwner = null;
const mutexQueue = [];

let semaphoreCapacity = 1;
let semaphoreAvailable = 1;

const semaphoreOwners = new Set();
const semaphoreQueue = [];

// ------------------------------
// PROCESS MANAGEMENT
// ------------------------------

function addProcess() {
    const input = document.getElementById("processName");
    const name = input.value.trim();

    if (!name) {
        alert("Enter a process name.");
        return;
    }

    if (processes.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        alert("Process already exists.");
        return;
    }

    processes.push({
        name,
        status: "Ready"
    });

    input.value = "";

    renderProcesses();
    updateStats();
    logSync(`${name} created.`);
}

function renderProcesses() {
    const list = document.getElementById("processList");

    if (list) {
        list.innerHTML = "";

        processes.forEach(process => {
            const item = document.createElement("div");
            item.className = "process-item";
            item.textContent = `${process.name} — ${process.status}`;
            list.appendChild(item);
        });
    }

    updateProcessSelectors();
}

function updateProcessSelectors() {
    const selectorIds = [
        "mutexProcess",
        "semaphoreProcess"
    ];

    selectorIds.forEach(id => {
        const select = document.getElementById(id);
        if (!select) return;

        const selected = select.value;

        select.innerHTML = `<option value="">Select Process</option>`;

        processes.forEach(process => {
            if (process.status === "Terminated") return;

            const option = document.createElement("option");
            option.value = process.name;
            option.textContent = process.name;
            select.appendChild(option);
        });

        if ([...select.options].some(o => o.value === selected)) {
            select.value = selected;
        }
    });
}

// ------------------------------
// DASHBOARD STATISTICS
// ------------------------------

function updateStats() {
    const total = document.getElementById("totalProcesses");

    if (total) {
        total.textContent = processes.length;
    }

    updateMutexDisplay();
    updateSemaphoreDisplay();
}

// ------------------------------
// MUTEX OPERATIONS
// ------------------------------

function acquireMutex() {
    const name = document.getElementById("mutexProcess")?.value;

    if (!name) {
        alert("Select a process.");
        return;
    }

    const process = processes.find(p => p.name === name);

    if (!process || process.status === "Terminated") return;

    if (mutexOwner === name || mutexQueue.includes(name)) {
        alert("This process already owns or is waiting for the Mutex.");
        return;
    }

    if (!mutexLocked) {
        mutexLocked = true;
        mutexOwner = name;
        process.status = "Inside Critical Section";

        logSync(`${name} acquired the Mutex and entered the Critical Section.`);
    } else {
        mutexQueue.push(name);
        process.status = "Waiting for Mutex";

        logSync(`${name} is waiting for the Mutex.`);
    }

    renderProcesses();
    updateMutexDisplay();
}

function releaseMutex() {
    if (!mutexLocked || !mutexOwner) {
        alert("Mutex is already unlocked.");
        return;
    }

    const oldOwner = mutexOwner;

    const owner = processes.find(p => p.name === oldOwner);

    if (owner) {
        owner.status = "Ready";
    }

    mutexLocked = false;
    mutexOwner = null;

    logSync(`${oldOwner} released the Mutex.`);

    // Give Mutex to the next waiting process.
    while (mutexQueue.length > 0) {
        const nextName = mutexQueue.shift();
        const next = processes.find(p => p.name === nextName);

        if (next && next.status !== "Terminated") {
            mutexLocked = true;
            mutexOwner = nextName;
            next.status = "Inside Critical Section";

            logSync(`${nextName} acquired the Mutex.`);
            break;
        }
    }

    renderProcesses();
    updateMutexDisplay();
}

function updateMutexDisplay() {
    const status = document.getElementById("mutexStatus");

    if (status) {
        status.textContent = mutexLocked
            ? `Mutex: Locked by ${mutexOwner}`
            : "Mutex: Unlocked";
    }
}

// ------------------------------
// SEMAPHORE CONFIGURATION
// ------------------------------

function setSemaphore() {
    const oldInput = document.getElementById("semaphoreValue");
    const newInput = document.getElementById("semaphoreCapacity");

    // Read the configuration input.
    const value = Number(
        newInput?.value || oldInput?.value
    );

    if (!Number.isInteger(value) || value < 1) {
        alert("Semaphore capacity must be at least 1.");
        return;
    }

    const currentlyUsed = semaphoreOwners.size;

    if (value < currentlyUsed) {
        alert("Capacity cannot be less than currently used permits.");
        return;
    }

    semaphoreCapacity = value;
    semaphoreAvailable = value - currentlyUsed;

    if (oldInput) oldInput.value = value;
    if (newInput) newInput.value = value;

    updateSemaphoreDisplay();
    logSync(`Semaphore capacity set to ${value}.`);
}

// ------------------------------
// SEMAPHORE WAIT (P)
// ------------------------------

function semaphoreWait() {
    const name = document.getElementById("semaphoreProcess")?.value;

    if (!name) {
        alert("Select a process.");
        return;
    }

    const process = processes.find(p => p.name === name);

    if (!process || process.status === "Terminated") return;

    if (semaphoreOwners.has(name) || semaphoreQueue.includes(name)) {
        alert("This process already holds a permit or is waiting.");
        return;
    }

    if (semaphoreAvailable > 0) {
        semaphoreAvailable--;
        semaphoreOwners.add(name);
        process.status = "Using Semaphore";

        logSync(`${name} acquired a semaphore permit.`);
    } else {
        semaphoreQueue.push(name);
        process.status = "Waiting for Semaphore";

        logSync(`${name} is waiting for a semaphore permit.`);
    }

    renderProcesses();
    updateSemaphoreDisplay();
}

// ------------------------------
// SEMAPHORE SIGNAL (V)
// ------------------------------

function semaphoreSignal() {
    const name = document.getElementById("semaphoreProcess")?.value;

    if (!name || !semaphoreOwners.has(name)) {
        alert("Select a process that currently holds a semaphore permit.");
        return;
    }

    semaphoreOwners.delete(name);

    const owner = processes.find(p => p.name === name);

    if (owner) {
        owner.status = "Ready";
    }

    logSync(`${name} released a semaphore permit.`);

    // Transfer the released permit to the next waiting process.
    while (semaphoreQueue.length > 0) {
        const nextName = semaphoreQueue.shift();
        const next = processes.find(p => p.name === nextName);

        if (next && next.status !== "Terminated") {
            semaphoreOwners.add(nextName);
            next.status = "Using Semaphore";

            logSync(`${nextName} received the semaphore permit.`);
            break;
        }
    }

    semaphoreAvailable = semaphoreCapacity - semaphoreOwners.size;

    renderProcesses();
    updateSemaphoreDisplay();
}

// ------------------------------
// SEMAPHORE DISPLAY
// ------------------------------

function updateSemaphoreDisplay() {
    const available = document.getElementById("semaphoreAvailable");
    const status = document.getElementById("semaphoreStatus");

    if (available) {
        available.textContent = semaphoreAvailable;
    }

    if (status) {
        status.textContent = `Available permits: ${semaphoreAvailable}`;
    }
}

// ------------------------------
// ACTIVITY LOG
// ------------------------------

function logSync(message) {
    const log = document.getElementById("syncLog");

    if (log) {
        const entry = document.createElement("div");

        entry.textContent =
            `${new Date().toLocaleTimeString()} — ${message}`;

        log.prepend(entry);
    }

    console.log(message);
}

// ------------------------------
// INITIALIZATION
// ------------------------------

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("addProcess")
        ?.addEventListener("click", addProcess);

    document.getElementById("acquireMutex")
        ?.addEventListener("click", acquireMutex);

    document.getElementById("releaseMutex")
        ?.addEventListener("click", releaseMutex);

    document.getElementById("setSemaphore")
        ?.addEventListener("click", setSemaphore);

    document.getElementById("semaphoreWaitButton")
        ?.addEventListener("click", semaphoreWait);

    document.getElementById("semaphoreSignalButton")
        ?.addEventListener("click", semaphoreSignal);

    renderProcesses();
    updateStats();
});
