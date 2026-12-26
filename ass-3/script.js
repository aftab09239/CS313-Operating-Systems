
/* ==========================================
   OS ASSIGNMENT 3
   MAIN APPLICATION CONTROLLER
   ========================================== */


/* ==========================================
   DOM ELEMENT HELPER
   ========================================== */

function getElement(id) {
    return document.getElementById(id);
}


/* ==========================================
   DASHBOARD STATISTICS
   ========================================== */

function updateDashboardStats() {

    if (typeof getAllocatedMemory === "function") {
        getElement("allocatedMemory").textContent =
            getAllocatedMemory() + " KB";
    }

    if (typeof getFreeMemory === "function") {
        getElement("freeMemory").textContent =
            getFreeMemory() + " KB";
    }
}


/* ==========================================
   SIMULATION OUTPUT
   ========================================== */

function updateSimulationOutput(title, message) {

    const output = getElement("simulationOutput");

    if (!output) return;

    const entry = document.createElement("div");

    entry.className = "output-entry";

    const heading = document.createElement("h4");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    const time = document.createElement("small");
    time.textContent = new Date().toLocaleTimeString();

    entry.appendChild(heading);
    entry.appendChild(paragraph);
    entry.appendChild(time);

    output.prepend(entry);
}


/* ==========================================
   PAGE NAVIGATION
   ========================================== */

function showSection(sectionId) {

    const sections = document.querySelectorAll(".section");
    const navLinks = document.querySelectorAll(".nav-link");

    sections.forEach(section => {
        section.classList.remove("active");
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
    });

    const selectedSection = getElement(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active");
    }

    const selectedLink = document.querySelector(
        `.nav-link[data-section="${sectionId}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }
}


/* ==========================================
   RESET ALL SIMULATION RESULTS
   ========================================== */

function resetAllResults() {

    if (typeof resetMemory === "function") {
        resetMemory();
    }

    const pagingResult = getElement("pagingResult");

    if (pagingResult) {
        pagingResult.innerHTML = "";
    }

    const replacementResult =
        getElement("pageReplacementResult");

    if (replacementResult) {
        replacementResult.innerHTML = "";
    }

    const logicalAddress = getElement("logicalAddress");

    if (logicalAddress) {
        logicalAddress.value = "";
    }

    const referenceString = getElement("referenceString");

    if (referenceString) {
        referenceString.value = "";
    }

    const output = getElement("simulationOutput");

    if (output) {
        output.innerHTML = `
            <p class="empty-message">
                Simulation results will appear here.
            </p>
        `;
    }

    const faultElement = getElement("pageFaults");

    if (faultElement) {
        faultElement.textContent = "0";
    }

    updateDashboardStats();

    alert("Simulation results have been reset.");
}


/* ==========================================
   EVENT LISTENERS
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Navigation
    document.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", function (event) {

            event.preventDefault();

            const sectionId = this.dataset.section;

            if (sectionId) {
                showSection(sectionId);
            }
        });
    });


    // Memory allocation button
    const allocateButton = getElement("allocateBtn");

    if (allocateButton) {
        allocateButton.addEventListener("click", function () {

            if (typeof allocateMemory === "function") {
                allocateMemory();
                updateDashboardStats();
            }
        });
    }


    // Release memory button
    const releaseButton = getElement("releaseBtn");

    if (releaseButton) {
        releaseButton.addEventListener("click", function () {

            if (typeof releaseMemory === "function") {
                releaseMemory();
                updateDashboardStats();
            }
        });
    }


    // Reset memory button
    const resetButton = getElement("resetBtn");

    if (resetButton) {
        resetButton.addEventListener("click", function () {

            if (typeof resetMemory === "function") {
                resetMemory();
                updateDashboardStats();
            }
        });
    }


    // Paging button
    const pagingButton = getElement("translateBtn");

    if (pagingButton) {
        pagingButton.addEventListener("click", function () {

            if (typeof translateAddress === "function") {
                translateAddress();
            }
        });
    }


    // Page replacement button
    const replacementButton = getElement("runReplacementBtn");

    if (replacementButton) {
        replacementButton.addEventListener("click", function () {

            if (typeof runPageReplacement === "function") {
                runPageReplacement();
            }
        });
    }


    // Reset all button
    const resetAllButton = getElement("resetAllBtn");

    if (resetAllButton) {
        resetAllButton.addEventListener("click", resetAllResults);
    }


    // Initial dashboard update
    updateDashboardStats();

});

