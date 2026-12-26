
// ==========================================
// CS313 - Assignment 2
// Main Application Controller
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const tabs = document.querySelectorAll(".tab");
    const panels = document.querySelectorAll(".panel");

    // Tab navigation
    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            const target = tab.dataset.target;

            // Remove active classes
            tabs.forEach(item => item.classList.remove("active"));
            panels.forEach(panel => panel.classList.remove("active"));

            // Activate selected tab
            tab.classList.add("active");

            const selectedPanel = document.getElementById(target);

            if (selectedPanel) {
                selectedPanel.classList.add("active");
            }

        });

    });

    console.log("CS313 OS Simulation Tool initialized.");

});
