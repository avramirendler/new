(() => {
  const { state } = window.AvramiAdmin;
  if (!state) return;

  const prizesForm = document.querySelector("#prizes-form");
  const prizesList = document.querySelector("#prizes-list");
  const prizesStatus = document.querySelector("#prizes-status");
  const addPrizeButton = document.querySelector("#add-prize");
  const savePrizesButton = document.querySelector("#save-prizes");

  function createPrizeRow(prize = { name: "", description: "", cost: 1 }) {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "prize-name";
    nameInput.maxLength = 80;
    nameInput.required = true;
    nameInput.value = prize.name;
    nameInput.setAttribute("aria-label", "Prize name");
    nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
    nameCell.append(nameInput);

    const descriptionCell = document.createElement("td");
    const descriptionInput = document.createElement("input");
    descriptionInput.type = "text";
    descriptionInput.className = "prize-description";
    descriptionInput.maxLength = 160;
    descriptionInput.value = prize.description;
    descriptionInput.setAttribute("aria-label", "Prize description");
    descriptionCell.append(descriptionInput);

    const costCell = document.createElement("td");
    const costInput = document.createElement("input");
    costInput.type = "number";
    costInput.className = "prize-cost";
    costInput.min = "1";
    costInput.step = "1";
    costInput.required = true;
    costInput.value = prize.cost;
    costInput.setAttribute("aria-label", "Prize cost in points");
    costInput.addEventListener("input", () => costInput.setCustomValidity(""));
    costCell.append(costInput);

    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "small-button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${prize.name || "new prize"}`);
    removeButton.addEventListener("click", () => row.remove());
    actionCell.append(removeButton);

    row.append(nameCell, descriptionCell, costCell, actionCell);
    return row;
  }

  function setStatus(message, isError = false) {
    prizesStatus.textContent = message;
    prizesStatus.classList.toggle("is-error", isError);
  }

  let prizes;
  try {
    prizes = window.AvramiStorePrizes.load();
  } catch (error) {
    setStatus(`Unable to load saved prizes: ${error.message}`, true);
    addPrizeButton.disabled = true;
    savePrizesButton.disabled = true;
    return;
  }

  prizes.forEach((prize) => prizesList.append(createPrizeRow(prize)));

  addPrizeButton.addEventListener("click", () => {
    const row = createPrizeRow();
    prizesList.append(row);
    row.querySelector(".prize-name").focus();
  });

  prizesForm.addEventListener("submit", (event) => {
    event.preventDefault();
    setStatus("");

    const nextPrizes = [...prizesList.rows].map((row) => {
      const nameInput = row.querySelector(".prize-name");
      const descriptionInput = row.querySelector(".prize-description");
      const costInput = row.querySelector(".prize-cost");
      nameInput.setCustomValidity("");
      costInput.setCustomValidity("");

      const name = nameInput.value.trim();
      const cost = Number(costInput.value);
      if (!name) {
        nameInput.setCustomValidity("Enter a prize name.");
        nameInput.reportValidity();
        return null;
      }
      if (!Number.isSafeInteger(cost) || cost < 1) {
        costInput.setCustomValidity("Enter a whole-number cost of at least 1 point.");
        costInput.reportValidity();
        return null;
      }

      return {
        name,
        description: descriptionInput.value.trim(),
        cost
      };
    });

    if (nextPrizes.some((prize) => prize === null)) return;

    try {
      window.AvramiStorePrizes.save(nextPrizes);
      setStatus("Prize changes saved.");
    } catch (error) {
      setStatus(`Unable to save prizes: ${error.message}`, true);
    }
  });
})();
