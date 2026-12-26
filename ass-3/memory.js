
/* ==========================================
   OS ASSIGNMENT 3
   MEMORY MANAGEMENT SIMULATION
   ========================================== */

// Total system memory in KB
const TOTAL_MEMORY = 1024;

// Initial memory blocks
let memoryBlocks = [
    { id: 1, size: 100, process: null },
    { id: 2, size: 200, process: null },
    { id: 3, size: 300, process: null },
    { id: 4, size: 150, process: null },
    { id: 5, size: 274, process: null }
];

// Stores allocated processes
let allocatedProcesses = [];


/* ==========================================
   FIRST FIT ALGORITHM
   Selects the first available block
   large enough for the process.
   ========================================== */

function firstFit(size) {
    for (let i = 0; i < memoryBlocks.length; i++) {
        if (memoryBlocks[i].process === null &&
            memoryBlocks[i].size >= size) {
            return i;
        }
    }

    return -1;
}


/* ==========================================
   BEST FIT ALGORITHM
   Selects the smallest available block
   that can accommodate the process.
   ========================================== */

function bestFit(size) {
    let bestIndex = -1;
    let smallestSize = Infinity;

    for (let i = 0; i < memoryBlocks.length; i++) {
        const block = memoryBlocks[i];

        if (block.process === null &&
            block.size >= size &&
            block.size < smallestSize) {

            smallestSize = block.size;
            bestIndex = i;
        }
    }

    return bestIndex;
}


/* ==========================================
   WORST FIT ALGORITHM
   Selects the largest available block.
   ========================================== */

function worstFit(size) {
    let worstIndex = -1;
    let largestSize = -1;

    for (let i = 0; i < memoryBlocks.length; i++) {
        const block = memoryBlocks[i];

        if (block.process === null &&
            block.size >= size &&
            block.size > largestSize) {

            largestSize = block.size;
            worstIndex = i;
        }
    }

    return worstIndex;
}


/* ==========================================
   MEMORY ALLOCATION
   ========================================== */

function allocateMemory() {

    const processId = document
        .getElementById("processId")
        .value.trim();

    const memorySize = Number(
        document.getElementById("memorySize").value
    );

    const algorithm = document
        .getElementById("allocationAlgorithm")
        .value;

    const message = document.getElementById("allocationMessage");

    if (!processId) {
        showAllocationMessage(
            "Please enter a Process ID.",
            "error"
        );
        return;
    }

    if (!Number.isInteger(memorySize) || memorySize <= 0) {
        showAllocationMessage(
            "Please enter a valid positive memory size.",
            "error"
        );
        return;
    }

    const duplicate = allocatedProcesses.some(
        process => process.id.toLowerCase() === processId.toLowerCase()
    );

    if (duplicate) {
        showAllocationMessage(
            "This Process ID is already allocated.",
            "error"
        );
        return;
    }

    if (memorySize > getFreeMemory()) {
        showAllocationMessage(
            "Not enough free memory available.",
            "error"
        );
        return;
    }

    let selectedBlock = -1;

    switch (algorithm) {

        case "first":
            selectedBlock = firstFit(memorySize);
            break;

        case "best":
            selectedBlock = bestFit(memorySize);
            break;

        case "worst":
            selectedBlock = worstFit(memorySize);
            break;

        default:
            showAllocationMessage(
                "Invalid allocation algorithm.",
                "error"
            );
            return;
    }

    if (selectedBlock === -1) {
        showAllocationMessage(
            "Allocation failed. No single free block is large enough. External fragmentation may be present.",
            "error"
        );
        return;
    }

    const block = memoryBlocks[selectedBlock];
    const remainingSize = block.size - memorySize;

    // Allocate the requested memory
    block.size = memorySize;
    block.process = processId;

    // Keep any unused part as a separate free block
    if (remainingSize > 0) {
        const newBlock = {
            id: Math.max(...memoryBlocks.map(b => b.id)) + 1,
            size: remainingSize,
            process: null
        };

        memoryBlocks.splice(selectedBlock + 1, 0, newBlock);
    }

    allocatedProcesses.push({
        id: processId,
        size: memorySize,
        blockId: block.id
    });

    showAllocationMessage(
        `${processId} successfully allocated ${memorySize} KB using ${getAlgorithmName(algorithm)}.`,
        "success"
    );

    document.getElementById("processId").value = "";
    document.getElementById("memorySize").value = "";

    updateMemoryDisplay();
    updateSimulationOutput(
        "Memory Allocation",
        `${processId} allocated ${memorySize} KB using ${getAlgorithmName(algorithm)}.`
    );
}


/* ==========================================
   RELEASE PROCESS MEMORY
   ========================================== */

function releaseMemory() {

    const processId = document
        .getElementById("processId")
        .value.trim();

    if (!processId) {
        showAllocationMessage(
            "Enter the Process ID you want to release.",
            "error"
        );
        return;
    }

    const processIndex = allocatedProcesses.findIndex(
        process => process.id.toLowerCase() === processId.toLowerCase()
    );

    if (processIndex === -1) {
        showAllocationMessage(
            "Process not found in allocated memory.",
            "error"
        );
        return;
    }

    const process = allocatedProcesses[processIndex];

    const block = memoryBlocks.find(
        b => b.id === process.blockId
    );

    if (!block) {
        showAllocationMessage(
            "Memory block not found.",
            "error"
        );
        return;
    }

    block.process = null;

    allocatedProcesses.splice(processIndex, 1);

    // Merge adjacent free blocks
    mergeFreeBlocks();

    showAllocationMessage(
        `${process.id} released ${process.size} KB successfully.`,
        "success"
    );

    document.getElementById("processId").value = "";

    updateMemoryDisplay();

    updateSimulationOutput(
        "Memory Released",
        `${process.id} released ${process.size} KB back to the system.`
    );
}


/* ==========================================
   MERGE ADJACENT FREE BLOCKS
   Helps reduce external fragmentation.
   ========================================== */

function mergeFreeBlocks() {

    for (let i = 0; i < memoryBlocks.length - 1;) {

        const current = memoryBlocks[i];
        const next = memoryBlocks[i + 1];

        if (current.process === null && next.process === null) {

            current.size += next.size;

            memoryBlocks.splice(i + 1, 1);

        } else {
            i++;
        }
    }
}


/* ==========================================
   RESET MEMORY
   ========================================== */

function resetMemory() {

    const confirmation = confirm(
        "Are you sure you want to reset all memory allocations?"
    );

    if (!confirmation) {
        return;
    }

    memoryBlocks = [
        { id: 1, size: 100, process: null },
        { id: 2, size: 200, process: null },
        { id: 3, size: 300, process: null },
        { id: 4, size: 150, process: null },
        { id: 5, size: 274, process: null }
    ];

    allocatedProcesses = [];

    document.getElementById("processId").value = "";
    document.getElementById("memorySize").value = "";

    showAllocationMessage(
        "Memory has been reset successfully.",
        "success"
    );

    updateMemoryDisplay();

    updateSimulationOutput(
        "Memory Reset",
        "All memory blocks are now free."
    );
}


/* ==========================================
   MEMORY CALCULATIONS
   ========================================== */

function getAllocatedMemory() {

    return allocatedProcesses.reduce(
        (total, process) => total + process.size,
        0
    );
}


function getFreeMemory() {

    return memoryBlocks.reduce(
        (total, block) => {
            if (block.process === null) {
                return total + block.size;
            }

            return total;
        },
        0
    );
}


function getLargestFreeBlock() {

    const freeBlocks = memoryBlocks.filter(
        block => block.process === null
    );

    if (freeBlocks.length === 0) {
        return 0;
    }

    return Math.max(...freeBlocks.map(block => block.size));
}


function getExternalFragmentation() {

    const freeMemory = getFreeMemory();
    const largestBlock = getLargestFreeBlock();

    return freeMemory - largestBlock;
}


/* ==========================================
   DISPLAY MEMORY BLOCKS
   ========================================== */

function renderMemoryBlocks() {

    const container = document.getElementById("memoryBlocks");

    container.innerHTML = "";

    memoryBlocks.forEach(block => {

        const element = document.createElement("div");

        element.className = block.process
            ? "memory-block allocated"
            : "memory-block";

        const title = document.createElement("strong");
        title.textContent = block.process || "Free Memory";

        const size = document.createElement("span");
        size.textContent = `${block.size} KB`;

        element.appendChild(title);
        element.appendChild(size);

        container.appendChild(element);
    });
}


/* ==========================================
   PROCESS TABLE
   ========================================== */

function renderProcessTable() {

    const table = document.getElementById("processTable");

    table.innerHTML = "";

    if (allocatedProcesses.length === 0) {

        const row = table.insertRow();

        const cell = row.insertCell();

        cell.colSpan = 4;
        cell.className = "empty-table";
        cell.textContent = "No processes allocated yet.";

        return;
    }

    allocatedProcesses.forEach(process => {

        const row = table.insertRow();

        row.insertCell().textContent = process.id;
        row.insertCell().textContent = `${process.size} KB`;
        row.insertCell().textContent = `Block ${process.blockId}`;

        const statusCell = row.insertCell();

        statusCell.textContent = "Allocated";
        statusCell.style.color = "#19a979";
    });
}


/* ==========================================
   UPDATE DASHBOARD STATISTICS
   ========================================== */

function updateMemoryStats() {

    const allocated = getAllocatedMemory();
    const free = getFreeMemory();

    document.getElementById("totalMemory").textContent =
        `${TOTAL_MEMORY} KB`;

    document.getElementById("allocatedMemory").textContent =
        `${allocated} KB`;

    document.getElementById("freeMemory").textContent =
        `${free} KB`;
}


/* ==========================================
   UPDATE ALL MEMORY DISPLAYS
   ========================================== */

function updateMemoryDisplay() {

    updateMemoryStats();

    renderMemoryBlocks();

    renderProcessTable();
}


/* ==========================================
   HELPER FUNCTIONS
   ========================================== */

function getAlgorithmName(algorithm) {

    const names = {
        first: "First Fit",
        best: "Best Fit",
        worst: "Worst Fit"
    };

    return names[algorithm] || algorithm;
}


function showAllocationMessage(text, type) {

    const message = document.getElementById("allocationMessage");

    message.textContent = text;
    message.className = `message ${type}`;
}


/* ==========================================
   INITIALIZE MEMORY DISPLAY
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    updateMemoryDisplay();

});
