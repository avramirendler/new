(() => {
  const { state } = window.AvramiAdmin;
  if (!state) return;

  const rosterBody = document.querySelector("#home-roster-body");

  function renderRoster() {
    rosterBody.replaceChildren();
    state.roster.forEach((person) => {
      const row = document.createElement("tr");
      const nameCell = document.createElement("td");
      nameCell.textContent = person.name;
      const pointsCell = document.createElement("td");
      pointsCell.textContent = person.points;
      const idCell = document.createElement("td");
      idCell.textContent = person.id;
      row.append(nameCell, pointsCell, idCell);
      rosterBody.append(row);
    });
  }

  window.addEventListener("avrami:daily-points-granted", renderRoster);
  renderRoster();
})();
