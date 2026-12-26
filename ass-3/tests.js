
/* ==========================================
   OS ASSIGNMENT 3
   TESTING MODULE
   ========================================== */

function runAllTests() {

    const results = [];

    function test(name, condition) {
        results.push({
            name: name,
            passed: Boolean(condition)
        });
    }

    // Test 1: Memory initialization
    if (typeof memoryBlocks !== "undefined") {

        const totalMemory = memoryBlocks.reduce(
            (total, block) => total + block.size,
            0
        );

        test(
            "Initial memory equals 1024 KB",
            totalMemory === 1024
        );

    } else {
        test("Memory initialization", false);
    }


    // Test 2: Memory allocation functions
    test(
        "Memory allocation function exists",
        typeof allocateMemory === "function"
    );

    test(
        "Memory release function exists",
        typeof releaseMemory === "function"
    );


    // Test 3: Paging function
    test(
        "Paging translation function exists",
        typeof translateAddress === "function"
    );


    // Test 4: Page replacement function
    test(
        "Page replacement function exists",
        typeof runPageReplacement === "function"
    );


    // Test 5: Simulation output function
    test(
        "Simulation output function exists",
        typeof updateSimulationOutput === "function"
    );


    // Display test results
    const passed = results.filter(
        result => result.passed
    ).length;

    const failed = results.length - passed;

    console.table(results);

    let report = `
        <h3>System Test Results</h3>

        <p><strong>Total Tests:</strong> ${results.length}</p>

        <p style="color:green">
            <strong>Passed:</strong> ${passed}
        </p>

        <p style="color:red">
            <strong>Failed:</strong> ${failed}
        </p>

        <hr>
    `;

    results.forEach((result, index) => {

        report += `
            <p>
                ${index + 1}.
                ${result.name}
                <strong style="color:${
                    result.passed ? "green" : "red"
                }">
                    ${result.passed ? "PASS" : "FAIL"}
                </strong>
            </p>
        `;
    });

    const output = document.getElementById("simulationOutput");

    if (output) {
        output.innerHTML = report;
    }

    return {
        total: results.length,
        passed: passed,
        failed: failed
    };
}


// Run tests when called from browser console
console.log("OS Assignment 3 Testing Module Loaded.");
