(() => {
  const signedInSessionKey = "avramiSignedIn";
  const isSignedIn = sessionStorage.getItem(signedInSessionKey) === "true";

  if (isSignedIn) {
    document.documentElement.classList.add("is-signed-in");
  } else {
    window.location.replace("signin.html");
  }

  const defaultRoster = [
    { name: "Badouch, Moshe", points: 0 },
    { name: "Baumwolspiner, Hillel", points: 0 },
    { name: "Braun, Boruch Tzvi", points: 0 },
    { name: "Bromberg, Eliezer", points: 0 },
    { name: "Chesir, Binyamin Zev", points: 0 },
    { name: "Fakheri, Yehoshua", points: 0 },
    { name: "Garber, Avraham", points: 0 },
    { name: "Goldman, Boruch Peretz", points: 0 },
    { name: "Greenspan, Yitzchok", points: 0 },
    { name: "Kahanow, Yonah", points: 0 },
    { name: "Krieger, Baruch", points: 0 },
    { name: "Neuhaus, Ezra", points: 0 },
    { name: "Petegorsky, Yehuda Aryeh", points: 0 },
    { name: "Rendler, Avrami", points: 0 },
    { name: "Ritterman, Nechemia Chaim", points: 0 },
    { name: "Sachs, Yisroel", points: 0 },
    { name: "Schur, Yisroel", points: 0 },
    { name: "Tchiprout, Yair Yosef", points: 0 }
  ];

  function generateMemberId(usedIds = new Set()) {
    let id;
    do {
      id = 100000 + window.crypto.getRandomValues(new Uint32Array(1))[0] % 900000;
    } while (usedIds.has(id));
    usedIds.add(id);
    return id;
  }

  function loadRoster() {
    try {
      const saved = JSON.parse(localStorage.getItem("avramiRoster"));
      if (!Array.isArray(saved)) {
        const usedIds = new Set();
        return defaultRoster.map((person) => ({ ...person, id: generateMemberId(usedIds) }));
      }

      const migratingLegacyRoster = saved.some((person) => "address" in person);
      const usedIds = new Set();
      return saved.map((person) => {
        const id = migratingLegacyRoster || usedIds.has(person.id)
          ? generateMemberId(usedIds)
          : person.id;
        usedIds.add(id);
        return {
          id,
          name: person.name,
          points: Math.max(0, Number(person.points) || 0),
          purchases: Array.isArray(person.purchases)
            ? person.purchases
              .filter((purchase) =>
                purchase &&
                typeof purchase.reward === "string" &&
                Number.isFinite(Number(purchase.cost)) &&
                typeof purchase.purchasedAt === "string"
              )
              .map((purchase) => ({
                reward: purchase.reward,
                cost: Number(purchase.cost),
                purchasedAt: purchase.purchasedAt
              }))
            : []
        };
      });
    } catch {
      const usedIds = new Set();
      return defaultRoster.map((person) => ({ ...person, id: generateMemberId(usedIds) }));
    }
  }

  function loadPendingTicks() {
    try {
      const saved = JSON.parse(localStorage.getItem("avramiPendingLessonTicks") || "{}");
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};

      return Object.fromEntries(Object.entries(saved).map(([id, count]) => [
        id,
        Number.isSafeInteger(count) && count >= 0 ? count : 0
      ]));
    } catch {
      return {};
    }
  }

  function localDateTimestamp(dateKey) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
    const timestamp = Date.parse(`${dateKey}T00:00:00Z`);
    return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === dateKey
      ? timestamp
      : null;
  }

  function createState() {
    const state = {
      roster: loadRoster(),
      pendingTicks: loadPendingTicks(),
      saveRoster() {
        localStorage.setItem("avramiRoster", JSON.stringify(this.roster));
      },
      savePendingTicks() {
        localStorage.setItem("avramiPendingLessonTicks", JSON.stringify(this.pendingTicks));
      }
    };

    state.grantDailyPoints = () => {
      const now = new Date();
      const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
      ].join("-");
      const todayTimestamp = localDateTimestamp(today);
      const lastGrantedDate = localStorage.getItem("avramiDailyPointsLastGranted");
      const lastGrantedTimestamp = lastGrantedDate
        ? localDateTimestamp(lastGrantedDate)
        : null;
      const daysToGrant = lastGrantedTimestamp === null
        ? 1
        : Math.max(0, Math.floor((todayTimestamp - lastGrantedTimestamp) / 86400000));

      if (daysToGrant > 0) {
        state.roster.forEach((person) => {
          person.points += daysToGrant;
        });
        state.saveRoster();
        window.dispatchEvent(new Event("avrami:daily-points-granted"));
      }

      if (lastGrantedTimestamp === null || todayTimestamp > lastGrantedTimestamp) {
        localStorage.setItem("avramiDailyPointsLastGranted", today);
      }
    };

    state.grantDailyPoints();
    state.saveRoster();

    const scheduleDailyPointGrant = () => {
      const now = new Date();
      const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      window.setTimeout(() => {
        state.grantDailyPoints();
        scheduleDailyPointGrant();
      }, nextDay.getTime() - now.getTime() + 50);
    };
    scheduleDailyPointGrant();

    return state;
  }

  if (isSignedIn) {
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-logout]")) return;
      sessionStorage.removeItem(signedInSessionKey);
      window.location.replace("signin.html");
    });
  }

  window.AvramiAdmin = {
    isSignedIn,
    state: isSignedIn ? createState() : null
  };
})();
