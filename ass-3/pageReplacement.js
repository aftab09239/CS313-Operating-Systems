
/* ==========================================
   OS ASSIGNMENT 3
   PAGE REPLACEMENT ALGORITHMS
   FIFO, LRU, OPT
   ========================================== */

function runPageReplacement() {

    const referenceInput =
        document.getElementById("referenceString").value.trim();

    const frameCount =
        Number(document.getElementById("frameCount").value);

    const algorithm =
        document.getElementById("replacementAlgorithm").value;

    const result =
        document.getElementById("pageReplacementResult");

    // Validate reference string
    if (!referenceInput) {
        showPageReplacementError(
            "Please enter a page reference string."
        );
        return;
    }

    const pages = referenceInput
        .split(/[,\s]+/)
        .filter(value => value !== "")
        .map(Number);

    if (
        pages.length === 0 ||
        pages.some(page => !Number.isInteger(page) || page < 0)
    ) {
        showPageReplacementError(
            "Enter valid non-negative page numbers."
        );
        return;
    }

    // Validate frame count
    if (
        !Number.isInteger(frameCount) ||
        frameCount <= 0
    ) {
        showPageReplacementError(
            "Please enter a valid positive frame count."
        );
        return;
    }

    let frames = [];
    let pageFaultsCount = 0;
    let pageHits = 0;
    const history = [];

    // Process every page reference
    for (let i = 0; i < pages.length; i++) {

        const currentPage = pages[i];
        let status = "HIT";

        if (!frames.includes(currentPage)) {

            status = "FAULT";
            pageFaultsCount++;

            if (frames.length < frameCount) {

                frames.push(currentPage);

            } else {

                let replaceIndex = 0;

                // FIFO: Replace the oldest loaded page
                if (algorithm === "FIFO") {
                    replaceIndex = 0;
                }

                // LRU: Replace the least recently used page
                else if (algorithm === "LRU") {

                    let oldestUse = Infinity;

                    for (let j = 0; j < frames.length; j++) {

                        const lastUsed = pages
                            .slice(0, i)
                            .lastIndexOf(frames[j]);

                        if (lastUsed < oldestUse) {
                            oldestUse = lastUsed;
                            replaceIndex = j;
                        }
                    }
                }

                // OPT: Replace the page used farthest in the future
                else if (algorithm === "OPT") {

                    let farthestUse = -1;

                    for (let j = 0; j < frames.length; j++) {

                        const nextUse = pages.indexOf(
                            frames[j],
                            i + 1
                        );

                        if (nextUse === -1) {
                            replaceIndex = j;
                            farthestUse = Infinity;
                            break;
                        }

                        if (nextUse > farthestUse) {
                            farthestUse = nextUse;
                            replaceIndex = j;
                        }
                    }
                }

                else {
                    showPageReplacementError(
                        "Please select FIFO, LRU, or OPT."
                    );
                    return;
                }

                frames[replaceIndex] = currentPage;
            }

        } else {
            pageHits++;
        }

        history.push({
            page: currentPage,
            frames: [...frames],
            status: status
        });
    }

    // Calculate hit ratio
    const hitRatio =
        ((pageHits / pages.length) * 100).toFixed(2);

    // Generate result table
    let tableHTML = `
        <h3>${algorithm} Simulation Results</h3>

        <p><strong>Reference String:</strong> ${pages.join(", ")}</p>
        <p><strong>Number of Frames:</strong> ${frameCount}</p>

        <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>Page</th>
                    <th>Frames</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
    `;

    history.forEach(item => {

        const frameDisplay = item.frames
            .map(frame => frame === undefined ? "-" : frame)
            .join(" | ");

        tableHTML += `
            <tr>
                <td>${item.page}</td>
                <td>${frameDisplay}</td>
                <td>
                    <strong style="color: ${
                        item.status === "FAULT"
                            ? "#e45b68"
                            : "#16a36a"
                    }">
                        ${item.status}
                    </strong>
                </td>
            </tr>
        `;
    });

    tableHTML += `
            </tbody>
        </table>
        </div>

        <h4>Final Results</h4>

        <p><strong>Page Faults:</strong> ${pageFaultsCount}</p>
        <p><strong>Page Hits:</strong> ${pageHits}</p>
        <p><strong>Hit Ratio:</strong> ${hitRatio}%</p>
        <p><strong>Final Frames:</strong> ${frames.join(" | ")}</p>
    `;

    result.innerHTML = tableHTML;

    // Update dashboard page fault counter
    const faultElement = document.getElementById("pageFaults");

    if (faultElement) {
        faultElement.textContent = pageFaultsCount;
    }

    // Update simulation output if available
    if (typeof updateSimulationOutput === "function") {
        updateSimulationOutput(
            "Page Replacement",
            `${algorithm}: ${pageFaultsCount} page faults and ${pageHits} page hits.`
        );
    }
}


/* ==========================================
   ERROR DISPLAY
   ========================================== */

function showPageReplacementError(message) {

    const result =
        document.getElementById("pageReplacementResult");

    result.textContent = message;
    result.style.color = "#e45b68";
    result.style.borderColor = "#e45b68";
}
