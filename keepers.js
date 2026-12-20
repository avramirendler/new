(() => {
  const { state } = window.AvramiAdmin;
  if (!state) return;

  const keepersForm = document.querySelector("#keepers-form");
  const rosterBody = document.querySelector("#keepers-roster-body");
  const keepersStatus = document.querySelector("#keepers-status");

  function renderRoster() {
    rosterBody.replaceChildren();
    state.roster.forEach((person) => {
      const row = document.createElement("tr");

      const keeperCell = document.createElement("td");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "keeper-checkbox";
      checkbox.checked = person.isKeeper;
      checkbox.setAttribute("aria-label", `Make ${person.name} a keeper`);
      keeperCell.append(checkbox);

      const nameCell = document.createElement("td");
      nameCell.textContent = person.name;

      const idCell = document.createElement("td");
      idCell.textContent = person.id;

      row.append(keeperCell, nameCell, idCell);
      rosterBody.append(row);
    });
  }

  keepersForm.addEventListener("submit", (event) => {
    event.preventDefault();
    rosterBody.querySelectorAll(".keeper-checkbox").forEach((checkbox, index) => {
      state.roster[index].isKeeper = checkbox.checked;
    });
    state.saveRoster();
    keepersStatus.textContent = "Keeper selections saved.";
  });

  renderRoster();
})();
