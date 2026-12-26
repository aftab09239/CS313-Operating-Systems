
document.addEventListener("DOMContentLoaded", () => {
  const inputArea = document.getElementById("bankerInputArea");
  const runButton = document.getElementById("runBanker");
  const resultArea = document.getElementById("bankerResult");

  if (!inputArea || !runButton || !resultArea) return;

  let processCount = 5;
  let resourceCount = 3;

  const example = {
    allocation: [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2]
    ],
    maximum: [
      [7, 5, 3],
      [3, 2, 2],
      [9, 0, 2],
      [2, 2, 2],
      [4, 3, 3]
    ],
    available: [3, 3, 2]
  };

  function createInput(label, value, id) {
    return `
      <label class="banker-field">
        ${label}
        <input
          type="number"
          min="0"
          step="1"
          id="${id}"
          value="${value}"
        >
      </label>
    `;
  }

  function generateMatrix() {
    let html = `
      <div class="banker-controls">
        <label>
          Number of Processes
          <input type="number" id="processCount"
            min="1" max="10" value="${processCount}">
        </label>

        <label>
          Number of Resource Types
          <input type="number" id="resourceCount"
            min="1" max="5" value="${resourceCount}">
        </label>

        <button type="button" id="generateMatrix">
          Generate Matrix
        </button>

        <button type="button" id="loadExample">
          Load Example
        </button>
      </div>

      <h3>Allocation Matrix</h3>
      <div class="banker-matrix">
    `;

    for (let p = 0; p < processCount; p++) {
      html += `<div class="banker-row"><strong>P${p}</strong>`;

      for (let r = 0; r < resourceCount; r++) {
        const value = example.allocation[p]?.[r] ?? 0;
        html += createInput(
          `R${r}`,
          value,
          `allocation-${p}-${r}`
        );
      }

      html += `</div>`;
    }

    html += `</div><h3>Maximum Matrix</h3><div class="banker-matrix">`;

    for (let p = 0; p < processCount; p++) {
      html += `<div class="banker-row"><strong>P${p}</strong>`;

      for (let r = 0; r < resourceCount; r++) {
        const value = example.maximum[p]?.[r] ?? 0;
        html += createInput(
          `R${r}`,
          value,
          `maximum-${p}-${r}`
        );
      }

      html += `</div>`;
    }

    html += `
      </div>
      <h3>Available Resources</h3>
      <div class="banker-row">
    `;

    for (let r = 0; r < resourceCount; r++) {
      html += createInput(
        `R${r}`,
        example.available[r] ?? 0,
        `available-${r}`
      );
    }

    html += `</div>`;

    inputArea.innerHTML = html;

    document.getElementById("generateMatrix")
      .addEventListener("click", () => {
        const p = Number(document.getElementById("processCount").value);
        const r = Number(document.getElementById("resourceCount").value);

        if (!Number.isInteger(p) || p < 1 || p > 10 ||
            !Number.isInteger(r) || r < 1 || r > 5) {
          alert("Processes must be 1–10 and resources 1–5.");
          return;
        }

        processCount = p;
        resourceCount = r;
        generateMatrix();
      });

    document.getElementById("loadExample")
      .addEventListener("click", () => {
        processCount = 5;
        resourceCount = 3;
        generateMatrix();
      });
  }

  function readMatrix(type) {
    const matrix = [];

    for (let p = 0; p < processCount; p++) {
      const row = [];

      for (let r = 0; r < resourceCount; r++) {
        const input = document.getElementById(`${type}-${p}-${r}`);
        const value = Number(input.value);

        if (!Number.isInteger(value) || value < 0) {
          throw new Error("Enter only non-negative whole numbers.");
        }

        row.push(value);
      }

      matrix.push(row);
    }

    return matrix;
  }

  function runBankersAlgorithm() {
    try {
      const allocation = readMatrix("allocation");
      const maximum = readMatrix("maximum");
      const available = [];

      for (let r = 0; r < resourceCount; r++) {
        const value = Number(
          document.getElementById(`available-${r}`).value
        );

        if (!Number.isInteger(value) || value < 0) {
          throw new Error("Available resources must be non-negative integers.");
        }

        available.push(value);
      }

      const need = [];

      for (let p = 0; p < processCount; p++) {
        const row = [];

        for (let r = 0; r < resourceCount; r++) {
          if (maximum[p][r] < allocation[p][r]) {
            throw new Error(
              `Maximum cannot be less than Allocation for P${p}, R${r}.`
            );
          }

          row.push(maximum[p][r] - allocation[p][r]);
        }

        need.push(row);
      }

      const work = [...available];
      const finished = Array(processCount).fill(false);
      const safeSequence = [];

      let progress = true;

      while (safeSequence.length < processCount && progress) {
        progress = false;

        for (let p = 0; p < processCount; p++) {
          if (finished[p]) continue;

          const canFinish = need[p].every(
            (required, r) => required <= work[r]
          );

          if (canFinish) {
            for (let r = 0; r < resourceCount; r++) {
              work[r] += allocation[p][r];
            }

            finished[p] = true;
            safeSequence.push(`P${p}`);
            progress = true;
          }
        }
      }

      const needHTML = need.map((row, p) =>
        `<tr><td>P${p}</td>${row.map(v => `<td>${v}</td>`).join("")}</tr>`
      ).join("");

      const safe = safeSequence.length === processCount;

      resultArea.innerHTML = `
        <h3>Banker's Algorithm Result</h3>

        <p><strong>Need Matrix</strong></p>
        <table class="banker-result-table">
          <tbody>
            ${needHTML}
          </tbody>
        </table>

        <h3>${safe ? "System is in a SAFE state" : "System is in an UNSAFE state"}</h3>

        <p>
          ${safe
            ? "Safe Sequence: " + safeSequence.join(" → ")
            : "No safe sequence exists for the entered resource values."}
        </p>
      `;

      resultArea.style.color = safe ? "#16834a" : "#c0392b";

    } catch (error) {
      resultArea.textContent = error.message;
      resultArea.style.color = "#c0392b";
    }
  }

  runButton.addEventListener("click", runBankersAlgorithm);

  generateMatrix();
});
