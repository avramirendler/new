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
  const gradeSubjects = ["Math", "Science", "Grammar", "Reading"];
  const gradeTerms = ["Term 1", "Term 2", "Term 3", "Term 4"];
  const avramiMemberId = "0240341";
  const memberIdMigrationKey = "avramiMemberIdMigrationV1";

  function createEmptyGrades() {
    return Object.fromEntries(gradeTerms.map((term) => [
      term,
      Object.fromEntries(gradeSubjects.map((subject) => [subject, null]))
    ]));
  }

  function normalizeGrades(grades) {
    const savedGrades = grades && typeof grades === "object" && !Array.isArray(grades)
      ? grades
      : {};
    return Object.fromEntries(gradeTerms.map((term) => {
      const savedTerm = savedGrades[term] && typeof savedGrades[term] === "object"
        ? savedGrades[term]
        : {};
      return [
        term,
        Object.fromEntries(gradeSubjects.map((subject) => {
          const value = savedTerm[subject];
          const hasGrade = typeof value === "number" ||
            (typeof value === "string" && value.trim() !== "");
          const grade = hasGrade ? Number(value) : Number.NaN;
          return [
            subject,
            Number.isFinite(grade) && grade >= 0 && grade <= 100
              ? grade
              : null
          ];
        }))
      ];
    }));
  }

  function generateMemberId(usedIds = new Set()) {
    let id;
    do {
      id = String(1000000 + window.crypto.getRandomValues(new Uint32Array(1))[0] % 9000000);
    } while (usedIds.has(id));
    usedIds.add(id);
    return id;
  }

  function createDefaultRoster() {
    const usedIds = new Set([avramiMemberId]);
    return defaultRoster.map((person) => {
      const isAvrami = person.name === "Rendler, Avrami";
      return {
        ...person,
        id: isAvrami ? avramiMemberId : generateMemberId(usedIds),
        isKeeper: false,
        grades: createEmptyGrades(),
        purchases: []
      };
    });
  }

  function loadRoster() {
    try {
      const saved = JSON.parse(localStorage.getItem("avramiRoster"));
      if (!Array.isArray(saved)) {
        return createDefaultRoster();
      }

      const migratingLegacyRoster = saved.some((person) => "address" in person);
      const assignAvramiId = localStorage.getItem(memberIdMigrationKey) !== "true";
      const savedAvrami = saved.find((person) => person.name === "Rendler, Avrami");
      const savedAvramiId = savedAvrami ? String(savedAvrami.id) : "";
      const targetAvramiId = assignAvramiId
        ? avramiMemberId
        : /^[0-9]{7}$/.test(savedAvramiId)
          ? savedAvramiId
          : null;
      const usedIds = targetAvramiId ? new Set([targetAvramiId]) : new Set();
      return saved.map((person) => {
        const isAvrami = person.name === "Rendler, Avrami";
        const existingId = String(person.id);
        const hasSevenDigitId = /^[0-9]{7}$/.test(existingId);
        const id = isAvrami && assignAvramiId
          ? avramiMemberId
          : migratingLegacyRoster ||
              !hasSevenDigitId ||
              (usedIds.has(existingId) && !(isAvrami && existingId === targetAvramiId))
            ? generateMemberId(usedIds)
            : existingId;
        usedIds.add(id);
        return {
          id,
          name: person.name,
          points: Math.max(0, Number(person.points) || 0),
          isKeeper: person.isKeeper === true,
          grades: normalizeGrades(person.grades),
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
      return createDefaultRoster();
    }
  }

  function loadPendingTicks(roster) {
    try {
      const saved = JSON.parse(localStorage.getItem("avramiPendingLessonTicks") || "{}");
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};

      let savedRoster = [];
      try {
        savedRoster = JSON.parse(localStorage.getItem("avramiRoster") || "[]");
      } catch {
        savedRoster = [];
      }

      const idMap = new Map();
      if (Array.isArray(savedRoster)) {
        savedRoster.forEach((person, index) => {
          if (person && roster[index]) {
            idMap.set(String(person.id), String(roster[index].id));
          }
        });
      }

      const remapped = {};
      Object.entries(saved).forEach(([id, count]) => {
        const nextId = idMap.get(id) || id;
        const countValue = Number.isSafeInteger(count) && count >= 0 ? count : 0;
        remapped[nextId] = (remapped[nextId] || 0) + countValue;
      });
      return remapped;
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
    const roster = loadRoster();
    const state = {
      roster,
      pendingTicks: loadPendingTicks(roster),
      saveRoster() {
        localStorage.setItem("avramiRoster", JSON.stringify(this.roster));
        localStorage.setItem(memberIdMigrationKey, "true");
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
    state.savePendingTicks();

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

  window.AvramiAdmin = {
    isSignedIn,
    state: isSignedIn ? createState() : null,
    gradeSubjects,
    gradeTerms
  };
})();
