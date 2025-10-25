// ====== CONFIGURATION ======
// Display names for subjects. IDs used in inputs are normalized via idFor()
const subjects = [
  "Computer Fundamentals",
  "Introduction to Machine Learning",
  "Artificial Intelligence",
  "Web Application",
]; // you can add more
const subjectsContainer = document.getElementById("subjectsContainer");
const studentForm = document.getElementById("studentForm");
const recordsContainer = document.getElementById("recordsContainer");

// helper to create safe element IDs from subject names (no spaces/special chars)
function idFor(name) {
  return name
    .replace(/\s+/g, "_")
    .replace(/[^\w\-]/g, "")
    .toLowerCase();
}

// ====== CREATE SUBJECT INPUTS ======
subjects.forEach((subject) => {
  const div = document.createElement("div");
  const safeId = idFor(subject);
  div.innerHTML = `
    <label class="block font-semibold">${subject} Marks:</label>
    <input type="number" min="0" max="100" id="${safeId}" class="w-full border rounded-md p-2" required />
  `;
  subjectsContainer.appendChild(div);
});

// ====== SEARCH UI SETUP ======
const searchStudentNameInput = document.getElementById("searchStudentName");
const searchSubjectSelect = document.getElementById("searchSubject");
const searchBtn = document.getElementById("searchBtn");
const searchResult = document.getElementById("searchResult");

// populate subject select for search
// add an option to show all marks
const allOption = document.createElement("option");
allOption.value = "All";
allOption.textContent = "All marks";
searchSubjectSelect.appendChild(allOption);
subjects.forEach((sub) => {
  const opt = document.createElement("option");
  opt.value = sub;
  opt.textContent = sub;
  searchSubjectSelect.appendChild(opt);
});

// search button click handler — shows result and action buttons
searchBtn.addEventListener("click", () => {
  const name = (searchStudentNameInput.value || "").trim();
  const subject = searchSubjectSelect.value;

  if (!name) {
    searchResult.innerHTML = `<p class="text-red-500">Please enter a student name to search.</p>`;
    return;
  }

  const students = JSON.parse(localStorage.getItem("students")) || [];
  const idx = students.findIndex(
    (s) => s.name && s.name.toLowerCase() === name.toLowerCase()
  );

  if (idx === -1) {
    searchResult.innerHTML = `<p class="text-red-500">Student "${name}" not found.</p>`;
    return;
  }

  const student = students[idx];
  if (subject === "All") {
    renderAllMarks(student, idx);
    return;
  }

  const mark = student.marks ? student.marks[subject] : undefined;
  if (mark === undefined || mark === null || isNaN(mark)) {
    searchResult.innerHTML = `<p class="text-red-500">No mark found for <strong>${subject}</strong> for student <strong>${student.name}</strong>.</p>`;
    return;
  }

  renderSearchResult(student, subject, idx);
});

// render search result with Update and Remove buttons
function renderSearchResult(student, subject, index) {
  const mark = student.marks ? student.marks[subject] : "-";
  const markColorClass =
    mark < 40
      ? "text-red-500 font-bold"
      : mark > 90
      ? "text-green-600 font-bold"
      : "text-gray-800";

  const avg = parseFloat(student.average);
  const avgColorClass =
    avg < 40
      ? "text-red-500 font-bold"
      : avg > 90
      ? "text-green-600 font-bold"
      : "text-gray-800";

  searchResult.innerHTML = `
    <div class="p-3 bg-gray-50 rounded">
      <p class="font-semibold">${student.name} - ${subject}: <span class="${markColorClass}">${mark}</span></p>
      <p class="mt-2">Average: <span class="${avgColorClass}">${student.average}</span></p>
      <div class="mt-3 flex gap-2">
        <button id="updateBtn" class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded">Update</button>
        <button id="removeBtn" class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">Remove</button>
      </div>
    </div>
  `;

  // attach handlers
  document.getElementById("removeBtn").addEventListener("click", () => {
    removeStudent(index);
  });

  document.getElementById("updateBtn").addEventListener("click", () => {
    showEditForm(student, index);
  });
}

// render all marks for the student (used when search subject = All)
function renderAllMarks(student, index) {
  const rows = subjects
    .map((sub) => {
      const mark = student.marks ? student.marks[sub] : "-";
      const color =
        mark < 40
          ? "text-red-500 font-semibold"
          : mark > 90
          ? "text-green-600 font-semibold"
          : "text-gray-800";
      return `<div class="flex justify-between py-1"><span class="font-medium">${sub}</span><span class="${color}">${mark}</span></div>`;
    })
    .join("");

  const avg = parseFloat(student.average);
  const avgClass =
    avg < 40
      ? "text-red-500 font-bold"
      : avg > 90
      ? "text-green-600 font-bold"
      : "text-gray-800";

  searchResult.innerHTML = `
    <div class="p-3 bg-gray-50 rounded">
      <h3 class="font-semibold mb-2">${student.name} - All Marks</h3>
      <div class="mb-3">${rows}</div>
      <p>Average: <span class="${avgClass}">${student.average}</span></p>
      <div class="mt-3 flex gap-2">
        <button id="updateBtn" class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded">Update</button>
        <button id="removeBtn" class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">Remove</button>
      </div>
    </div>
  `;

  document.getElementById("removeBtn").addEventListener("click", () => {
    removeStudent(index);
  });
  document.getElementById("updateBtn").addEventListener("click", () => {
    showEditForm(student, index);
  });
}

// remove a student by index
function removeStudent(index) {
  const students = JSON.parse(localStorage.getItem("students")) || [];
  if (!students[index]) return;
  const ok = confirm(`Delete student "${students[index].name}" permanently?`);
  if (!ok) return;
  students.splice(index, 1);
  localStorage.setItem("students", JSON.stringify(students));
  searchResult.innerHTML = `<p class="text-green-600">Student removed successfully.</p>`;
}

// show edit form for a student (edit all subjects)
function showEditForm(student, index) {
  const inputsHtml = subjects
    .map((sub) => {
      const val =
        student.marks && student.marks[sub] !== undefined
          ? student.marks[sub]
          : "";
      const sid = idFor(sub);
      return `
        <div class="mt-2">
          <label class="block font-semibold">${sub}:</label>
          <input type="number" min="0" max="100" id="edit_${sid}" class="w-full border rounded-md p-2" value="${val}" />
        </div>
      `;
    })
    .join("");

  searchResult.innerHTML = `
    <div class="p-3 bg-gray-50 rounded">
      <h3 class="font-semibold">Edit marks for ${student.name}</h3>
      <form id="editForm">${inputsHtml}
        <div class="mt-3 flex gap-2">
          <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded">Save</button>
          <button type="button" id="cancelEdit" class="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded">Cancel</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById("cancelEdit").addEventListener("click", () => {
    // re-render original display for the same subject (keep selected subject)
    const subject = searchSubjectSelect.value;
    const students = JSON.parse(localStorage.getItem("students")) || [];
    const s = students[index];
    if (s) {
      if (subject === "All") renderAllMarks(s, index);
      else renderSearchResult(s, subject, index);
    } else searchResult.innerHTML = "";
  });

  document.getElementById("editForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const newMarks = {};
    let total = 0;
    for (const sub of subjects) {
      const el = document.getElementById(`edit_${idFor(sub)}`);
      const v = parseFloat(el.value);
      if (isNaN(v) || v < 0 || v > 100) {
        return alert(`Please enter a valid mark (0-100) for ${sub}`);
      }
      newMarks[sub] = v;
      total += v;
    }

    const newAverage = (total / subjects.length).toFixed(2);
    const students = JSON.parse(localStorage.getItem("students")) || [];
    if (!students[index])
      return alert("Student record not found (may have been removed).");

    students[index].marks = newMarks;
    students[index].average = newAverage;
    localStorage.setItem("students", JSON.stringify(students));

    // re-render result for same subject
    const subject = searchSubjectSelect.value;
    if (subject === "All") renderAllMarks(students[index], index);
    else renderSearchResult(students[index], subject, index);
    alert("✅ Student marks updated successfully.");
  });
}

// NOTE: Records are hidden from the interface by default and are not
// rendered automatically. Data is stored in localStorage but only shown
// via search or when explicitly requested. This avoids exposing all
// saved records on page load.

// ====== FORM SUBMIT EVENT ======
studentForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("studentName").value.trim();
  if (!name) return alert("Please enter student name");

  const marks = {};
  let total = 0;

  subjects.forEach((sub) => {
    const mark = parseFloat(document.getElementById(idFor(sub)).value);
    marks[sub] = mark;
    total += mark;
  });

  // compute average marks (0-100)
  const average = (total / subjects.length).toFixed(2);

  // ====== SAVE TO LOCAL STORAGE ======
  const students = JSON.parse(localStorage.getItem("students")) || [];
  const newStudent = { name, marks, average };
  students.push(newStudent);
  localStorage.setItem("students", JSON.stringify(students));

  alert("✅ Student data saved successfully!");

  studentForm.reset();
  // Do not auto-show records; keep them hidden per privacy requirement.
});

// (Clear Data button removed) Global clear-data logic intentionally omitted.

// ====== LOAD RECORDS ======
function loadRecords() {
  const students = JSON.parse(localStorage.getItem("students")) || [];

  if (students.length === 0) {
    recordsContainer.innerHTML = `<p class="text-gray-500 text-center">No records found.</p>`;
    return;
  }

  let html = `
    <table class="w-full text-center border-collapse">
      <thead>
        <tr class="bg-blue-100">
          <th class="border p-2">Name</th>
          ${subjects
            .map((sub) => `<th class="border p-2">${sub}</th>`)
            .join("")}
      <th class="border p-2">Average</th>
        </tr>
      </thead>
      <tbody>
  `;

  students.forEach((student) => {
    html += `
      <tr class="hover:bg-gray-50">
        <td class="border p-2 font-semibold">${student.name}</td>
        ${subjects
          .map((sub) => {
            const mark = student.marks[sub];
            let color = "text-gray-800";
            if (mark < 40) color = "text-red-500 font-semibold";
            else if (mark > 90) color = "text-green-600 font-semibold";
            return `<td class="border p-2 ${color}">${mark}</td>`;
          })
          .join("")}
        ${(() => {
          const avg = parseFloat(student.average);
          const avgClass =
            avg < 40
              ? "text-red-500 font-semibold"
              : avg > 90
              ? "text-green-600 font-semibold"
              : "text-gray-800";
          return `<td class="border p-2 ${avgClass} font-bold">${student.average}</td>`;
        })()}
      </tr>
    `;
  });

  html += `</tbody></table>`;
  recordsContainer.innerHTML = html;
}
