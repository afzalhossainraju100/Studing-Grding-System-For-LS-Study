// ====== CONFIGURATION ======
const subjects = [
  "Computer Fundamentals",
  "Introduction to Machine Learning",
  "Artificial Intelligence",
  "Web Application",
];
const subjectsContainer = document.getElementById("subjectsContainer");
const studentForm = document.getElementById("studentForm");
const recordsContainer = document.getElementById("recordsContainer");

// Helper to make safe IDs
function idFor(name) {
  return name
    .replace(/\s+/g, "_")
    .replace(/[^\w\-]/g, "")
    .toLowerCase();
}

// ====== CREATE SUBJECT INPUTS ======
subjects.forEach((subject) => {
  const safeId = idFor(subject);
  const div = document.createElement("div");
  div.innerHTML = `
    <label class="block font-semibold text-gray-700">${subject} Marks:</label>
    <input type="number" min="0" max="100" id="${safeId}"
      class="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400"
      placeholder="Enter marks" required />
  `;
  subjectsContainer.appendChild(div);
});

// ====== PAGE NAVIGATION ======
const startPage = document.getElementById("startPage");
const addPage = document.getElementById("addPage");
const searchPage = document.getElementById("searchPage");
document.getElementById("getStartedBtn").addEventListener("click", () => {
  startPage.classList.add("hidden");
  addPage.classList.remove("hidden");
});
document.getElementById("goToSearch").addEventListener("click", () => {
  addPage.classList.add("hidden");
  searchPage.classList.remove("hidden");
});
document.getElementById("backToAdd").addEventListener("click", () => {
  searchPage.classList.add("hidden");
  addPage.classList.remove("hidden");
});

// ====== SEARCH UI ======
const searchStudentNameInput = document.getElementById("searchStudentName");
const searchSubjectSelect = document.getElementById("searchSubject");
const searchBtn = document.getElementById("searchBtn");
const searchResult = document.getElementById("searchResult");

// Populate subjects for search dropdown
const allOption = document.createElement("option");
allOption.value = "All";
allOption.textContent = "All Marks";
searchSubjectSelect.appendChild(allOption);
subjects.forEach((sub) => {
  const opt = document.createElement("option");
  opt.value = sub;
  opt.textContent = sub;
  searchSubjectSelect.appendChild(opt);
});

// ====== SEARCH HANDLER ======
searchBtn.addEventListener("click", () => {
  const name = searchStudentNameInput.value.trim();
  const subject = searchSubjectSelect.value;
  const students = JSON.parse(localStorage.getItem("students")) || [];

  if (!name) {
    searchResult.innerHTML = `<p class="text-red-500">Please enter a student name.</p>`;
    return;
  }

  const idx = students.findIndex(
    (s) => s.name && s.name.toLowerCase() === name.toLowerCase()
  );

  if (idx === -1) {
    searchResult.innerHTML = `<p class="text-red-500">No student found with name "${name}".</p>`;
    return;
  }

  const student = students[idx];
  subject === "All"
    ? renderAllMarks(student, idx)
    : renderSearchResult(student, subject, idx);
});

// ====== RENDER FUNCTIONS ======
function renderSearchResult(student, subject, index) {
  const mark = student.marks[subject];
  const markColor =
    mark < 40
      ? "text-red-500 font-bold"
      : mark > 90
      ? "text-green-600 font-bold"
      : "text-gray-800";

  const avg = parseFloat(student.average);
  const avgColor =
    avg < 40
      ? "text-red-500 font-bold"
      : avg > 90
      ? "text-green-600 font-bold"
      : "text-gray-800";

  searchResult.innerHTML = `
    <div class="p-4 bg-gray-50 rounded-lg shadow">
      <p class="text-lg font-semibold">${student.name}</p>
      <p>${subject}: <span class="${markColor}">${mark}</span></p>
      <p>Average: <span class="${avgColor}">${student.average}</span></p>
      <div class="mt-4 flex gap-3">
        <button id="updateBtn" class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded">Edit</button>
        <button id="removeBtn" class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">Remove</button>
      </div>
    </div>
  `;

  document
    .getElementById("updateBtn")
    .addEventListener("click", () => showEditForm(student, index));
  document
    .getElementById("removeBtn")
    .addEventListener("click", () => removeStudent(index));
}

function renderAllMarks(student, index) {
  const rows = subjects
    .map((sub) => {
      const mark = student.marks[sub];
      const color =
        mark < 40
          ? "text-red-500 font-semibold"
          : mark > 90
          ? "text-green-600 font-semibold"
          : "text-gray-800";
      return `<div class="flex justify-between py-1 border-b"><span>${sub}</span><span class="${color}">${mark}</span></div>`;
    })
    .join("");

  const avg = parseFloat(student.average);
  const avgColor =
    avg < 40
      ? "text-red-500 font-bold"
      : avg > 90
      ? "text-green-600 font-bold"
      : "text-gray-800";

  searchResult.innerHTML = `
    <div class="p-4 bg-gray-50 rounded-lg shadow">
      <h3 class="font-semibold mb-2">${student.name} - All Marks</h3>
      ${rows}
      <p class="mt-3">Average: <span class="${avgColor}">${student.average}</span></p>
      <div class="mt-4 flex gap-3">
        <button id="updateBtn" class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded">Edit</button>
        <button id="removeBtn" class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">Remove</button>
      </div>
    </div>
  `;

  document
    .getElementById("updateBtn")
    .addEventListener("click", () => showEditForm(student, index));
  document
    .getElementById("removeBtn")
    .addEventListener("click", () => removeStudent(index));
}

// ====== UPDATE, DELETE, SAVE LOGIC ======
function removeStudent(index) {
  const students = JSON.parse(localStorage.getItem("students")) || [];
  if (!students[index]) return;
  const ok = confirm(`Delete record for "${students[index].name}"?`);
  if (!ok) return;
  students.splice(index, 1);
  localStorage.setItem("students", JSON.stringify(students));
  searchResult.innerHTML = `<p class="text-green-600">✅ Student removed successfully.</p>`;
}

function showEditForm(student, index) {
  const inputsHtml = subjects
    .map((sub) => {
      const val = student.marks[sub] ?? "";
      return `
        <div>
          <label class="block font-semibold">${sub}</label>
          <input type="number" min="0" max="100" id="edit_${idFor(sub)}"
          value="${val}" class="w-full border border-gray-300 rounded-md p-2 mt-1" />
        </div>`;
    })
    .join("");

  searchResult.innerHTML = `
    <div class="bg-gray-50 p-4 rounded-lg shadow">
      <h3 class="font-semibold mb-3">Edit Marks for ${student.name}</h3>
      <form id="editForm" class="space-y-3">${inputsHtml}
        <div class="flex gap-3 mt-4">
          <button type="submit" class="bg-blue-700 hover:bg-blue-800 text-white px-3 py-1 rounded">Save</button>
          <button type="button" id="cancelEdit" class="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded">Cancel</button>
        </div>
      </form>
    </div>
  `;

  document
    .getElementById("cancelEdit")
    .addEventListener("click", () => renderAllMarks(student, index));

  document.getElementById("editForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const newMarks = {};
    let total = 0;
    for (const sub of subjects) {
      const val = parseFloat(
        document.getElementById(`edit_${idFor(sub)}`).value
      );
      if (isNaN(val) || val < 0 || val > 100)
        return alert(`Invalid marks for ${sub}`);
      newMarks[sub] = val;
      total += val;
    }
    const newAverage = (total / subjects.length).toFixed(2);
    const students = JSON.parse(localStorage.getItem("students")) || [];
    students[index].marks = newMarks;
    students[index].average = newAverage;
    localStorage.setItem("students", JSON.stringify(students));
    alert("✅ Student updated successfully!");
    renderAllMarks(students[index], index);
  });
}

// ====== ADD STUDENT FORM SUBMIT ======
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
  const average = (total / subjects.length).toFixed(2);
  const students = JSON.parse(localStorage.getItem("students")) || [];
  students.push({ name, marks, average });
  localStorage.setItem("students", JSON.stringify(students));
  alert("✅ Student data saved successfully!");
  studentForm.reset();
});
