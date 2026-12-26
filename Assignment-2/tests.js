
/*
 * CS313 - Operating Systems Simulation Tool
 * Assignment 2: Process Synchronization and Deadlock
 * Basic Project Validation Tests
 */

document.addEventListener("DOMContentLoaded", () => {
    const results = [];

    function test(name, condition) {
        results.push({
            test: name,
            status: condition ? "PASS" : "FAIL"
        });
    }

    // Check required HTML elements
    const requiredElements = [
        "processName",
        "addProcess",
        "processList",
        "mutexProcess",
        "acquireMutex",
        "releaseMutex",
        "semaphoreProcess",
        "semaphoreWaitButton",
        "semaphoreSignalButton",
        "syncLog",
        "resourceName",
        "addResource",
        "allocationProcess",
        "allocationResource",
        "allocateResource",
        "requestResource",
        "releaseResource",
        "detectDeadlock",
        "deadlockResult",
        "deadlockLog",
        "bankerInputArea",
        "runBanker",
        "bankerResult"
    ];

    requiredElements.forEach(id => {
        test(`HTML element: ${id}`, !!document.getElementById(id));
    });

    // Check required JavaScript functions
    const requiredFunctions = [
        "addProcess",
        "acquireMutex",
        "releaseMutex",
        "setSemaphore",
        "semaphoreWait",
        "semaphoreSignal",
        "addResource",
        "allocateResource",
        "requestResource",
        "releaseResource",
        "detectDeadlock",
        "runBanker"
    ];

    requiredFunctions.forEach(name => {
        test(`JavaScript function: ${name}`, typeof window[name] === "function");
    });

    // Check loaded application modules
    test("Process list initialized", typeof processes !== "undefined");
    test("Resource list initialized", typeof resources !== "undefined");

    const passed = results.filter(item => item.status === "PASS").length;
    const failed = results.length - passed;

    console.table(results);

    console.log("--------------------------------");
    console.log("CS313 PROJECT TEST SUMMARY");
    console.log(`Total Tests: ${results.length}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log("--------------------------------");

    if (failed === 0) {
        console.log("All basic validation tests passed!");
    } else {
        console.warn("Some validation tests failed. Check the table above.");
    }
});
