
/* ==========================================
   OS ASSIGNMENT 3
   PAGING SIMULATION
   ========================================== */

// Default physical memory size in KB
const PHYSICAL_MEMORY_SIZE = 1024;


/* ==========================================
   LOGICAL ADDRESS TRANSLATION
   ========================================== */

function translateAddress() {

    const logicalAddress = Number(
        document.getElementById("logicalAddress").value
    );

    const pageSize = Number(
        document.getElementById("pageSize").value
    );

    const result = document.getElementById("pagingResult");

    // Validate logical address
    if (
        document.getElementById("logicalAddress").value === "" ||
        !Number.isInteger(logicalAddress) ||
        logicalAddress < 0
    ) {
        showPagingResult(
            "Please enter a valid non-negative logical address.",
            "error"
        );
        return;
    }

    // Validate page size
    if (
        !Number.isInteger(pageSize) ||
        pageSize <= 0
    ) {
        showPagingResult(
            "Please enter a valid positive page size.",
            "error"
        );
        return;
    }

    // Calculate page number
    const pageNumber = Math.floor(
        logicalAddress / pageSize
    );

    // Calculate offset
    const offset = logicalAddress % pageSize;

    // Display translation result
    result.innerHTML = `
        <h3>Paging Translation Result</h3>

        <p>
            <strong>Logical Address:</strong>
            ${logicalAddress}
        </p>

        <p>
            <strong>Page Size:</strong>
            ${pageSize} KB
        </p>

        <p>
            <strong>Page Number:</strong>
            ${pageNumber}
        </p>

        <p>
            <strong>Page Offset:</strong>
            ${offset}
        </p>

        <p>
            <strong>Translation Formula:</strong>
            Page Number = Logical Address / Page Size
        </p>

        <p>
            <strong>Offset Formula:</strong>
            Logical Address % Page Size
        </p>
    `;

    result.style.borderColor = "#b8e8d1";

    updateSimulationOutput(
        "Paging Simulation",
        `Logical Address ${logicalAddress} translated into Page ${pageNumber} with Offset ${offset}.`
    );
}


/* ==========================================
   RESULT DISPLAY HELPER
   ========================================== */

function showPagingResult(message, type) {

    const result = document.getElementById("pagingResult");

    result.textContent = message;

    result.style.borderColor =
        type === "error" ? "#e45b68" : "#b8e8d1";

    result.style.color =
        type === "error" ? "#e45b68" : "#626980";
}

