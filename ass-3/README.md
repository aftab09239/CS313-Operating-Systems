
# Operating System Assignment 3
## Memory Management Simulation

**Course:** Operating Systems (CS313)  
**Assignment:** Assignment 3  
**Project Type:** Web-Based Simulation  
**Student:** AFtab ahmad  
**Registration Number:** 9808

---

## 1. Project Overview

The Memory Management Simulation is a web-based application developed to demonstrate important memory management concepts used in operating systems.

It provides an interactive interface where users can explore memory allocation, paging, and page replacement algorithms.

## 2. Project Objectives

- Understand memory allocation techniques.
- Simulate First Fit, Best Fit, and Worst Fit.
- Understand logical address translation in paging.
- Explore FIFO, LRU, and Optimal page replacement.
- Observe memory usage and fragmentation.
- Display simulation results through a dashboard.

## 3. Technologies Used

- HTML5
- CSS3
- JavaScript
- Visual Studio Code
- Web Browser

## 4. Project Structure

```text
ass-3/
│
├── index.html
├── style.css
├── script.js
├── memory.js
├── paging.js
├── pageReplacement.js
├── tests.js
├── README.md
│
└── screenshots/
```

## 5. Main Features

### Memory Allocation

The application demonstrates three memory allocation strategies:

1. First Fit
2. Best Fit
3. Worst Fit

Users can allocate and release memory for processes.

### Paging

The paging module calculates:

- Page Number
- Page Offset

It uses a logical address and page size to demonstrate address decomposition.

### Page Replacement

The application includes three page replacement algorithms:

- FIFO (First In, First Out)
- LRU (Least Recently Used)
- OPT (Optimal Page Replacement)

It displays page faults, page hits, hit ratio, and final frames.

### Dashboard

The dashboard provides a visual overview of memory usage and simulation results.

## 6. How to Run the Project

1. Download or clone the project.
2. Open the `ass-3` folder.
3. Open `index.html` in a web browser.
4. Navigate through the dashboard.
5. Enter values and run the simulations.

No database or server is required for the current browser-based version.

## 7. Testing

The project includes a `tests.js` file for basic system checks.

Practical testing should also be performed for:

- Memory allocation and release.
- First Fit, Best Fit, and Worst Fit.
- Paging calculations.
- FIFO, LRU, and OPT page replacement.

## 8. Expected Learning Outcomes

After using this application, students should be able to understand:

- How operating systems manage memory.
- How memory allocation strategies work.
- How paging divides logical addresses.
- How page replacement algorithms handle page faults.
- How memory fragmentation affects memory utilization.

## 9. Student Information

**Name:** AFtab ahmad     
**Registration Number:** 9808  
**Course:** Operating Systems  
**Assignment:** Assignment 3 — Memory Management Simulation
