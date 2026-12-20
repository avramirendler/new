(() => {
  const storageKey = "avramiStorePrizes";
  const defaults = [
    { name: "Choose the class warm-up", description: "Pick the next class warm-up activity.", cost: 10 },
    { name: "Pick a class game", description: "Choose a game for a class break.", cost: 20 },
    { name: "Choose your seat for a day", description: "Pick your seat for one school day.", cost: 30 }
  ];

  function validate(prizes) {
    if (!Array.isArray(prizes)) {
      throw new Error("The saved prize list is not a list.");
    }

    return prizes.map((prize, index) => {
      const cost = Number(prize?.cost);
      if (
        !prize ||
        typeof prize.name !== "string" ||
        !prize.name.trim() ||
        typeof prize.description !== "string" ||
        !Number.isSafeInteger(cost) ||
        cost < 1
      ) {
        throw new Error(`Prize ${index + 1} has invalid details.`);
      }

      return {
        name: prize.name.trim(),
        description: prize.description.trim(),
        cost
      };
    });
  }

  function load() {
    const saved = localStorage.getItem(storageKey);
    return saved === null ? defaults.map((prize) => ({ ...prize })) : validate(JSON.parse(saved));
  }

  function save(prizes) {
    const validPrizes = validate(prizes);
    localStorage.setItem(storageKey, JSON.stringify(validPrizes));
    return validPrizes;
  }

  window.AvramiStorePrizes = { load, save };
})();
