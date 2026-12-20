(() => {
  const { state, gradeSubjects, gradeTerms } = window.AvramiAdmin;
  if (!state) return;

  const classChartBody = document.querySelector("#class-chart-body");
  const gradeTermSelect = document.querySelector("#grade-term");
  const classroomView = document.querySelector("#classroom-view");
  const lessonReview = document.querySelector("#lesson-review");
  const lessonReviewBody = document.querySelector("#lesson-review-body");
  const lessonReviewTotal = document.querySelector("#lesson-review-total");
  const confirmFinishLessonButton = document.querySelector("#confirm-finish-lesson");
  const finishLessonButton = document.querySelector("#finish-lesson");
  const backToClassroomButton = document.querySelector("#back-to-classroom");
  const gradeEditorDialog = document.querySelector("#grade-editor-dialog");
  const gradeEditorForm = document.querySelector("#grade-editor-form");
  const gradeEditorHeading = document.querySelector("#grade-editor-heading");
  const gradeEditorFields = document.querySelector("#grade-editor-fields");
  let activeGradeMemberId = null;

  function renderClassChart() {
    classChartBody.replaceChildren();

    state.roster.forEach((person, index) => {
      const count = state.pendingTicks[person.id] || 0;
      const currentGrades = person.grades?.[gradeTermSelect.value] || {};
      const desk = document.createElement("article");
      desk.className = "student-desk";
      desk.setAttribute("role", "listitem");

      const seatNumber = document.createElement("span");
      seatNumber.className = "seat-number";
      seatNumber.textContent = `Seat ${index + 1}`;

      const name = document.createElement("div");
      name.className = "student-name";
      name.textContent = person.name;

      const tickSummary = document.createElement("p");
      tickSummary.className = "pending-ticks";
      tickSummary.textContent = `${count} ${count === 1 ? "tick" : "ticks"} this lesson`;

      const gradesEntered = gradeSubjects.filter((subject) =>
        Number.isFinite(currentGrades[subject])
      ).length;
      const gradeSummary = document.createElement("p");
      gradeSummary.className = "grade-summary";
      gradeSummary.textContent = `${gradeTermSelect.value}: ${gradesEntered}/${gradeSubjects.length} grades`;

      const tickActions = document.createElement("div");
      tickActions.className = "desk-tick-actions";
      tickActions.append(
        createTickButton(person, count),
        createUndoTickButton(person, count),
        createGradeButton(person)
      );
      desk.append(seatNumber, name, tickSummary, gradeSummary, tickActions);
      classChartBody.append(desk);
    });
  }

  function createGradeButton(person) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "grade-button";
    button.textContent = "Enter / edit grades";
    button.setAttribute("aria-label", `Enter or edit grades for ${person.name}`);
    button.addEventListener("click", () => openGradeEditor(person));
    return button;
  }

  function openGradeEditor(person) {
    activeGradeMemberId = person.id;
    const term = gradeTermSelect.value;
    const currentGrades = person.grades?.[term] || {};
    gradeEditorHeading.textContent = `${person.name} - ${term}`;
    gradeEditorFields.replaceChildren();

    gradeSubjects.forEach((subject) => {
      const label = document.createElement("label");
      label.textContent = `${subject} (%)`;
      const input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.max = "100";
      input.step = "any";
      input.value = currentGrades[subject] ?? "";
      input.dataset.subject = subject;
      input.setAttribute("aria-label", `${subject} grade for ${person.name}, ${term}`);
      input.addEventListener("input", () => input.setCustomValidity(""));
      label.append(input);
      gradeEditorFields.append(label);
    });

    gradeEditorDialog.showModal();
    gradeEditorFields.querySelector("input")?.focus();
  }

  gradeEditorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const member = state.roster.find((person) => person.id === activeGradeMemberId);
    if (!member) return;

    const grades = {};
    for (const input of gradeEditorFields.querySelectorAll("input")) {
      input.setCustomValidity("");
      if (!input.value.trim()) {
        grades[input.dataset.subject] = null;
        continue;
      }

      const grade = Number(input.value);
      if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
        input.setCustomValidity("Enter a grade from 0 to 100.");
        input.reportValidity();
        return;
      }
      grades[input.dataset.subject] = grade;
    }

    member.grades[gradeTermSelect.value] = grades;
    state.saveRoster();
    gradeEditorDialog.close();
    renderClassChart();
  });

  document.querySelector("#cancel-grade-edit").addEventListener("click", () => {
    gradeEditorDialog.close();
  });

  gradeTerms.forEach((term) => {
    const option = document.createElement("option");
    option.value = term;
    option.textContent = term;
    gradeTermSelect.append(option);
  });
  gradeTermSelect.value = gradeTerms[0];
  gradeTermSelect.addEventListener("change", renderClassChart);

  function createTickButton(person, count) {
    const tickButton = document.createElement("button");
    tickButton.type = "button";
    tickButton.className = "tick-button";
    tickButton.textContent = "Add tick";
    tickButton.disabled = count >= person.points;
    tickButton.dataset.memberId = person.id;
    tickButton.dataset.tickAction = "add";
    tickButton.setAttribute(
      "aria-label",
      `Add a tick for ${person.name}; it will deduct 1 point when the lesson is finished`
    );
    tickButton.addEventListener("click", () => addPendingTick(person.id));
    return tickButton;
  }

  function createUndoTickButton(person, count) {
    const undoButton = document.createElement("button");
    undoButton.type = "button";
    undoButton.className = "tick-button";
    undoButton.textContent = "Undo tick";
    undoButton.disabled = count < 1;
    undoButton.dataset.memberId = person.id;
    undoButton.dataset.tickAction = "undo";
    undoButton.setAttribute("aria-label", `Remove one pending tick for ${person.name}`);
    undoButton.addEventListener("click", () => removePendingTick(person.id));
    return undoButton;
  }

  function addPendingTick(memberId) {
    const member = state.roster.find((person) => person.id === memberId);
    if (!member) return;

    const count = state.pendingTicks[memberId] || 0;
    if (count >= member.points) return;
    state.pendingTicks[memberId] = count + 1;
    state.savePendingTicks();
    renderClassChart();
    classChartBody.querySelector(`[data-member-id="${memberId}"]`)?.focus();
  }

  function removePendingTick(memberId) {
    const count = state.pendingTicks[memberId] || 0;
    if (count < 1) return;
    if (count === 1) {
      delete state.pendingTicks[memberId];
    } else {
      state.pendingTicks[memberId] = count - 1;
    }
    state.savePendingTicks();
    renderClassChart();
    const undoButton = classChartBody.querySelector(
      `[data-member-id="${memberId}"][data-tick-action="undo"]:not(:disabled)`
    );
    (undoButton || classChartBody.querySelector(
      `[data-member-id="${memberId}"][data-tick-action="add"]`
    ))?.focus();
  }

  function renderLessonReview() {
    lessonReviewBody.replaceChildren();
    let totalTicks = 0;

    state.roster.forEach((person) => {
      const count = state.pendingTicks[person.id] || 0;
      if (count < 1) return;

      const row = document.createElement("tr");
      const nameCell = document.createElement("td");
      nameCell.textContent = person.name;
      const countCell = document.createElement("td");
      countCell.textContent = count;
      row.append(nameCell, countCell);
      lessonReviewBody.append(row);
      totalTicks += count;
    });

    const insufficientMember = state.roster.find(
      (person) => (state.pendingTicks[person.id] || 0) > person.points
    );
    confirmFinishLessonButton.disabled = Boolean(insufficientMember);
    if (insufficientMember) {
      lessonReviewTotal.textContent =
        `${insufficientMember.name} has fewer points than pending ticks. Adjust the balance before finishing.`;
      confirmFinishLessonButton.textContent = "Cannot finish lesson";
      return;
    }

    if (totalTicks === 0) {
      const row = document.createElement("tr");
      const emptyCell = document.createElement("td");
      emptyCell.colSpan = 2;
      emptyCell.textContent = "No ticks marked.";
      row.append(emptyCell);
      lessonReviewBody.append(row);
      lessonReviewTotal.textContent = "No points will be deducted.";
      confirmFinishLessonButton.textContent = "Finish lesson";
    } else {
      lessonReviewTotal.textContent = `${totalTicks} ${totalTicks === 1 ? "point" : "points"} will be deducted.`;
      confirmFinishLessonButton.textContent = "Deduct points and finish lesson";
    }
  }

  function confirmLessonFinish() {
    if (state.roster.some((person) => (state.pendingTicks[person.id] || 0) > person.points)) {
      renderLessonReview();
      return;
    }

    state.roster.forEach((person) => {
      person.points -= state.pendingTicks[person.id] || 0;
    });
    state.pendingTicks = {};
    state.saveRoster();
    state.savePendingTicks();
    renderClassChart();
    lessonReview.hidden = true;
    classroomView.hidden = false;
    document.querySelector("#class-chart").focus();
  }

  finishLessonButton.addEventListener("click", () => {
    renderLessonReview();
    classroomView.hidden = true;
    lessonReview.hidden = false;
    lessonReview.focus();
  });
  backToClassroomButton.addEventListener("click", () => {
    lessonReview.hidden = true;
    classroomView.hidden = false;
    finishLessonButton.focus();
  });
  confirmFinishLessonButton.addEventListener("click", confirmLessonFinish);
  window.addEventListener("avrami:daily-points-granted", renderClassChart);
  renderClassChart();
})();
