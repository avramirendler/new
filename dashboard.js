(() => {
  const { state } = window.AvramiAdmin;
  if (!state) return;

  const rosterBody = document.querySelector("#roster-body");
  const rosterSearch = document.querySelector("#roster-search");
  const memberCount = document.querySelector("#member-count");
  const memberDetailsDialog = document.querySelector("#member-details-dialog");
  const memberDetailName = document.querySelector("#member-detail-name");
  const memberDetailId = document.querySelector("#member-detail-id");
  const memberDetailPoints = document.querySelector("#member-detail-points");
  const purchaseHistory = document.querySelector("#purchase-history");
  const emptyPurchaseHistory = document.querySelector("#empty-purchase-history");

  function refreshRosterPointDisplays() {
    rosterBody.querySelectorAll(".points-value").forEach((value) => {
      const person = state.roster.find((member) => String(member.id) === value.dataset.memberId);
      if (person) value.textContent = person.points;
    });

    rosterBody.querySelectorAll(".inline-points-editor input").forEach((input) => {
      if (input.dataset.userEdited === "true") return;
      const person = state.roster.find((member) => String(member.id) === input.dataset.memberId);
      if (person) input.value = person.points;
    });
  }

  function renderRoster() {
    const query = rosterSearch.value.trim().toLowerCase();
    const visibleRoster = state.roster.filter((person) =>
      `${person.id} ${person.name}`.toLowerCase().includes(query)
    );

    rosterBody.replaceChildren();
    visibleRoster.forEach((person) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      const name = document.createElement("button");
      name.type = "button";
      name.className = "member-details-button";
      name.textContent = person.name;
      name.setAttribute("aria-haspopup", "dialog");
      name.setAttribute("aria-label", `View details for ${person.name}`);
      name.addEventListener("click", () => openMemberDetails(person));
      nameCell.append(name);

      const pointsCell = document.createElement("td");
      const pointsValue = document.createElement("span");
      pointsValue.className = "points-value";
      pointsValue.dataset.memberId = String(person.id);
      pointsValue.textContent = person.points;
      pointsCell.append(pointsValue);

      const numberCell = document.createElement("td");
      numberCell.textContent = person.id;

      const actionsCell = document.createElement("td");
      actionsCell.className = "row-actions";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "inline-edit-button";
      editButton.textContent = "Edit points";
      editButton.setAttribute("aria-label", `Edit points for ${person.name}`);
      editButton.addEventListener("click", () => openPointsEditor(person, editButton));
      actionsCell.append(editButton);

      row.append(nameCell, pointsCell, numberCell, actionsCell);
      rosterBody.append(row);
    });

    memberCount.textContent = state.roster.length;
  }

  function openMemberDetails(person) {
    const member = state.roster.find((item) => item.id === person.id);
    if (!member) return;

    memberDetailName.textContent = member.name;
    memberDetailId.textContent = member.id;
    memberDetailPoints.textContent = `${member.points} points`;
    purchaseHistory.replaceChildren();

    const purchases = [...member.purchases].reverse();
    emptyPurchaseHistory.hidden = purchases.length > 0;
    purchases.forEach((purchase) => {
      const item = document.createElement("li");
      const description = document.createElement("div");
      const rewardName = document.createElement("strong");
      rewardName.textContent = purchase.reward;
      const date = document.createElement("small");
      const purchasedAt = new Date(purchase.purchasedAt);
      date.textContent = Number.isNaN(purchasedAt.getTime())
        ? purchase.purchasedAt
        : purchasedAt.toLocaleString();
      description.append(rewardName, date);

      const cost = document.createElement("span");
      cost.className = "purchase-cost";
      cost.textContent = `${purchase.cost} points`;
      item.append(description, cost);
      purchaseHistory.append(item);
    });

    memberDetailsDialog.showModal();
  }

  function openPointsEditor(person, editButton) {
    const pointsForm = document.createElement("form");
    pointsForm.className = "inline-points-editor";

    const pointsLabel = document.createElement("label");
    pointsLabel.textContent = "Points";

    const pointsInput = document.createElement("input");
    pointsInput.type = "number";
    pointsInput.min = state.pendingTicks[person.id] || 0;
    pointsInput.step = "1";
    pointsInput.required = true;
    pointsInput.value = person.points;
    pointsInput.dataset.memberId = String(person.id);
    pointsInput.setAttribute("aria-label", `Points for ${person.name}`);
    pointsInput.addEventListener("input", () => {
      pointsInput.dataset.userEdited = "true";
    });
    pointsLabel.append(pointsInput);

    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.textContent = "Save";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";
    cancelButton.addEventListener("click", () => {
      pointsForm.replaceWith(editButton);
    });

    pointsForm.append(pointsLabel, saveButton, cancelButton);
    editButton.replaceWith(pointsForm);
    pointsInput.focus();

    pointsForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const points = Number(pointsInput.value);
      const pendingCount = state.pendingTicks[person.id] || 0;
      if (!Number.isSafeInteger(points) || points < 0) {
        pointsInput.setCustomValidity("Enter a whole number of 0 or more.");
        pointsInput.reportValidity();
        return;
      }
      if (points < pendingCount) {
        pointsInput.setCustomValidity(
          `Points cannot be lower than the ${pendingCount} pending tick${pendingCount === 1 ? "" : "s"}.`
        );
        pointsInput.reportValidity();
        return;
      }

      pointsInput.setCustomValidity("");
      const member = state.roster.find((item) => item.id === person.id);
      if (!member) return;
      member.points = points;
      state.saveRoster();
      renderRoster();
    });
  }

  rosterSearch.addEventListener("input", renderRoster);
  document.querySelector("#close-member-details").addEventListener("click", () => {
    memberDetailsDialog.close();
  });
  window.addEventListener("avrami:daily-points-granted", refreshRosterPointDisplays);
  renderRoster();
})();
