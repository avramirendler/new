(() => {
  const { state } = window.AvramiAdmin;
  if (!state) return;

  const rosterBody = document.querySelector("#home-roster-body");
  const memberDetailsDialog = document.querySelector("#member-details-dialog");
  const memberDetailName = document.querySelector("#member-detail-name");
  const memberDetailId = document.querySelector("#member-detail-id");
  const memberDetailPoints = document.querySelector("#member-detail-points");
  const purchaseHistory = document.querySelector("#purchase-history");
  const emptyPurchaseHistory = document.querySelector("#empty-purchase-history");

  function renderRoster() {
    rosterBody.replaceChildren();
    state.roster.forEach((person) => {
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
      pointsCell.textContent = person.points;
      const idCell = document.createElement("td");
      idCell.textContent = person.id;
      row.append(nameCell, pointsCell, idCell);
      rosterBody.append(row);
    });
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

  document.querySelector("#close-member-details").addEventListener("click", () => {
    memberDetailsDialog.close();
  });
  window.addEventListener("avrami:daily-points-granted", renderRoster);
  renderRoster();
})();
