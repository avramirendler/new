(() => {
  const { state, gradeSubjects, gradeTerms } = window.AvramiAdmin;
  if (!state) return;

  const studentSelect = document.querySelector("#report-card-student");
  const printButton = document.querySelector("#print-report-card");
  const studentName = document.querySelector("#report-card-student-name");
  const memberId = document.querySelector("#report-card-member-id");
  const tableHead = document.querySelector("#report-card-head");
  const tableBody = document.querySelector("#report-card-body");
  const reportStatus = document.querySelector("#report-card-status");

  function renderReportCard() {
    const member = state.roster.find((person) => String(person.id) === studentSelect.value);
    tableHead.replaceChildren();
    tableBody.replaceChildren();

    const subjectHeading = document.createElement("th");
    subjectHeading.scope = "col";
    subjectHeading.textContent = "Subject";
    tableHead.append(subjectHeading);
    gradeTerms.forEach((term) => {
      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = term;
      tableHead.append(heading);
    });

    if (!member) {
      studentName.textContent = "No student selected";
      memberId.textContent = "";
      reportStatus.textContent = "There are no students in the roster.";
      return;
    }

    studentName.textContent = member.name;
    memberId.textContent = `Member ID: ${member.id}`;
    let gradesEntered = 0;

    gradeSubjects.forEach((subject) => {
      const row = document.createElement("tr");
      const subjectCell = document.createElement("th");
      subjectCell.scope = "row";
      subjectCell.textContent = subject;
      row.append(subjectCell);

      gradeTerms.forEach((term) => {
        const cell = document.createElement("td");
        const grade = member.grades?.[term]?.[subject];
        if (Number.isFinite(grade)) {
          cell.textContent = `${grade}%`;
          gradesEntered += 1;
        } else {
          cell.textContent = "—";
        }
        row.append(cell);
      });

      tableBody.append(row);
    });

    reportStatus.textContent = gradesEntered
      ? `${gradesEntered} of ${gradeSubjects.length * gradeTerms.length} grades entered.`
      : "No grades entered yet.";
  }

  state.roster.forEach((person) => {
    const option = document.createElement("option");
    option.value = String(person.id);
    option.textContent = `${person.name} (${person.id})`;
    studentSelect.append(option);
  });

  studentSelect.addEventListener("change", renderReportCard);
  printButton.addEventListener("click", () => window.print());
  studentSelect.value = state.roster.length ? String(state.roster[0].id) : "";
  renderReportCard();
})();
