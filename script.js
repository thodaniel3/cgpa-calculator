let totalSemesterUnits = 0;
let totalSemesterPoints = 0;

let cgpaUnits = 0;
let cgpaPoints = 0;

let studentPhotoData = null;

// PHOTO UPLOAD PREVIEW
document.getElementById("studentPhoto").addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        studentPhotoData = e.target.result;
        document.getElementById("photoPreview").src = studentPhotoData;
        document.getElementById("photoPreview").style.display = "block";
    };
    reader.readAsDataURL(file);
});

// Add course row
function addCourse() {
    const table = document.getElementById("courseTable");
    const row = document.createElement("tr");

    row.innerHTML = `
        <td><input type="text" placeholder="eg. MAT121"></td>
        <td><input type="number" min="0"></td>
        <td>
            <select>
                <option value=""></option>
                <option value="5">A</option>
                <option value="4">B</option>
                <option value="3">C</option>
                <option value="2">D</option>
                <option value="1">E</option>
                <option value="0">F</option>
            </select>
        </td>
    `;
    table.appendChild(row);
}

// Initial rows
for (let i = 0; i < 5; i++) addCourse();

function calculateGPA() {
    const rows = document.querySelectorAll("#courseTable tr");
    const resultTable = document.getElementById("resultCourses");

    totalSemesterUnits = 0;
    totalSemesterPoints = 0;
    resultTable.innerHTML = "";

    rows.forEach(row => {
        const course = row.cells[0].querySelector("input").value || "";
        const unit = Number(row.cells[1].querySelector("input").value);
        const gradeSelect = row.cells[2].querySelector("select");

        if (unit && gradeSelect.value !== "") {
            const gradePoint = Number(gradeSelect.value);
            const gradeValue = gradeSelect.selectedOptions[0].text;
            const points = unit * gradePoint;

            totalSemesterUnits += unit;
            totalSemesterPoints += points;

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${course}</td>
                <td>${unit}</td>
                <td>${gradeValue}</td>
                <td>${gradePoint}</td>
                <td>${points}</td>
            `;
            resultTable.appendChild(tr);
        }
    });

    if (totalSemesterUnits === 0) {
        alert("Please enter at least unit and grade.");
        return;
    }

    document.getElementById("resultName").innerText =
        document.getElementById("studentName").value || "N/A";

    if (studentPhotoData) {
        document.getElementById("resultPhoto").src = studentPhotoData;
        document.getElementById("resultPhoto").style.display = "block";
    } else {
        document.getElementById("resultPhoto").style.display = "none";
    }

    document.getElementById("totalUnits").innerText = totalSemesterUnits;
    document.getElementById("totalPoints").innerText = totalSemesterPoints;
    document.getElementById("finalGPA").innerText =
        (totalSemesterPoints / totalSemesterUnits).toFixed(2);

    document.getElementById("formPage").classList.add("hidden");
    document.getElementById("resultPage").classList.remove("hidden");
}

function saveSemester() {
    cgpaUnits += totalSemesterUnits;
    cgpaPoints += totalSemesterPoints;

    document.getElementById("cgpaValue").innerText =
        (cgpaPoints / cgpaUnits).toFixed(2);
}

function goBack() {
    document.getElementById("courseTable").innerHTML = "";
    for (let i = 0; i < 5; i++) addCourse();

    document.getElementById("formPage").classList.remove("hidden");
    document.getElementById("resultPage").classList.add("hidden");
}

// PDF DOWNLOAD WITH PHOTO
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(14);
    doc.text("FUT Minna GPA Result", 20, 20);
    doc.text(`Student: ${document.getElementById("resultName").innerText}`, 20, 30);

    if (studentPhotoData) {
        doc.addImage(studentPhotoData, "JPEG", 150, 20, 30, 30);
    }

    let y = 55;
    doc.setFontSize(10);

    document.querySelectorAll("#resultCourses tr").forEach(row => {
        const cells = row.querySelectorAll("td");
        doc.text(
            `${cells[0].innerText} | ${cells[1].innerText} | ${cells[2].innerText} | ${cells[4].innerText}`,
            20,
            y
        );
        y += 8;
    });

    doc.text(`GPA: ${document.getElementById("finalGPA").innerText}`, 20, y + 10);

    doc.save("GPA_Result.pdf");
}
