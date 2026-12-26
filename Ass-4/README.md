# CS313 — Assignment 4: File System Simulation

**Student:** Aftab Ahmad  
**Registration No.:** 9808  
**Course:** CS313 — Operating System Concepts  
**Instructor:** Ms. Naveen Ahmed  
**Semester:** Fall 2026

## Overview
A browser-based educational simulation of basic file-system operations and disk allocation methods.

## Features
- Create, read, write, rename and delete text files.
- Simulated disk with 50 blocks of 20 KB each (1000 KB total).
- Contiguous, Linked and Indexed allocation demonstrations.
- Disk block map, used/free capacity and fragmentation indicator.
- Simulated multiple-process file access.
- Shared read locks and exclusive write locks.
- Waiting queue for conflicting access requests.
- Activity history and dashboard statistics.

## Technologies
- HTML5
- CSS3
- Vanilla JavaScript

## Run
1. Download or extract this folder.
2. Open `index.html` in a modern browser.
3. Use **File Manager** to create a file and select its allocation method.
4. Open **Disk Allocation** to inspect block placement.
5. Open **Process Access** to simulate read/write lock conflicts.

No server, database, package installation or internet connection is required for core functionality. Google Fonts are an optional external visual enhancement; system fallback fonts are provided.

## Disk Model
- Capacity: 50 blocks
- Block size: 20 KB
- Total capacity: 1000 KB
- File data size is estimated using the UTF-8 byte size of the content.
- A minimum of one data block is allocated per file.
- Indexed allocation reserves one additional index block.

## Allocation Methods
- **Contiguous:** data blocks must be adjacent.
- **Linked:** data blocks may be placed in any available blocks; the interface represents the linked allocation as a file-owned block chain.
- **Indexed:** data blocks may be placed anywhere and one separate index block is reserved.

## Synchronization Model
- Multiple readers may hold shared read locks on the same file.
- A writer receives an exclusive lock only when no reader or writer holds the file.
- Conflicting requests enter a waiting queue.
- Select **Resolve Next** after the active lock has been released in order to grant the next compatible request.

## Limitations
This is an in-browser educational simulation, not a real operating-system file system. Files exist in JavaScript memory for the current browser session and are not persisted after a page refresh. Access time is represented by operation history timestamps, not hardware disk latency. The waiting queue is manually advanced using Resolve Next; it does not model a complete OS scheduler or a formal deadlock detection algorithm.

## Project Structure
```text
Assignment-4-File-System-Simulation/
├── index.html
├── style.css
├── script.js
├── README.md
└── screenshots/
    ├── 01-dashboard.png
    ├── 02-file-manager.png
    ├── 03-disk-allocation.png
    └── 04-process-access.png
```
