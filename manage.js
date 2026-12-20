(() => {
  const { state } = window.AvramiAdmin;
  if (!state) return;

  const rosterBody = document.querySelector("#manage-roster-body");
  const manageForm = document.querySelector("#manage-form");
  const manageStatus = document.querySelector("#manage-status");

  function renderRoster() {
    rosterBody.replaceChildren();
    state.roster.forEach((person) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.className = "participant-name-editor";
      nameInput.required = true;
      nameInput.value = person.name;
      nameInput.dataset.memberId = String(person.id);
      nameInput.setAttribute("aria-label", `Participant name for ${person.name}`);
      nameCell.append(nameInput);

      const idCell = document.createElement("td");
      const idInput = document.createElement("input");
      idInput.type = "text";
      idInput.className = "participant-id-editor";
      idInput.inputMode = "numeric";
      idInput.maxLength = 7;
      idInput.required = true;
      idInput.value = String(person.id);
      idInput.dataset.memberId = String(person.id);
      idInput.setAttribute("aria-label", `Member ID for ${person.name}`);
      idInput.addEventListener("input", () => {
        idInput.setCustomValidity("");
      });
      idCell.append(idInput);

      const pointsCell = document.createElement("td");
      pointsCell.textContent = person.points;
      row.append(nameCell, idCell, pointsCell);
      rosterBody.append(row);
    });
  }

  manageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    manageStatus.textContent = "";

    const idInputs = [...rosterBody.querySelectorAll(".participant-id-editor")];
    const nameInputs = [...rosterBody.querySelectorAll(".participant-name-editor")];
    const usedIds = new Set();
    for (const [index, input] of idInputs.entries()) {
      input.setCustomValidity("");
      const id = input.value.trim();
      if (!/^[0-9]{7}$/.test(id)) {
        const memberName = nameInputs[index].value.trim() || "This member";
        input.setCustomValidity(`${memberName}: enter a seven-digit member ID.`);
        input.reportValidity();
        return;
      }

      const currentId = input.dataset.memberId;
      if (id !== currentId && (state.pendingTicks[currentId] || 0) > 0) {
        input.setCustomValidity("Finish the lesson before changing a member ID with pending ticks.");
        input.reportValidity();
        return;
      }
      if (usedIds.has(id)) {
        input.setCustomValidity("Each member ID must be unique.");
        input.reportValidity();
        return;
      }
      usedIds.add(id);
    }

    const invalidNameInput = nameInputs.find((input) => !input.value.trim());
    if (invalidNameInput) {
      invalidNameInput.value = "";
      invalidNameInput.reportValidity();
      return;
    }

    nameInputs.forEach((input, index) => {
      state.roster[index].name = input.value.trim();
      state.roster[index].id = idInputs[index].value.trim();
    });
    state.saveRoster();
    manageStatus.textContent = "Changes saved.";
    renderRoster();
  });

  window.addEventListener("avrami:daily-points-granted", () => {
    [...rosterBody.rows].forEach((row, index) => {
      row.cells[2].textContent = state.roster[index].points;
    });
  });
  renderRoster();
})();
