const fs = require("fs");
const csv = require("csv-parser");

const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

app.listen(PORT, () => {
    console.log(`Serving running on port ${PORT}`);
});

function getStudents() {
    return new Promise((resolve, reject) => {

        const students = [];

        fs.createReadStream("students.csv")
            .pipe(csv({
                mapHeaders: ({header}) => header.replace(/^\uFEFF/, "").trim().toLowerCase()
            }))
            .on("data", (row) => {
                students.push(row);
            })
            .on("end", () => {
                resolve(students);
            })
            .on("error", reject);
    });
}

function calculateRisk(moodScore, severity, symptoms) {
    let score = 0;

    
}

app.post("/verify-students", async (req, res) => {
    const {matricNo} = req.body;
    const students = await getStudents();

    console.log(students[0]);

    const student = students.find(
        s => String(s.matricno).trim() === String(matricNo).trim());

    if (!student) {
        return res.status(404).json({
            status: "Invalid",
            message: "Matric number not found"
        })
    }

    res.json({
        status: "Valid",
        student
    })
});

app.post("/assessments", (req, res) => {

    const {
        matricNo,
        moodScore,
        severity,
        symptoms,
        message
    } = req.body;

    const rawRow = [
        matricNo,
        moodScore,
        severity,
        `"${symptoms}"`,
        `"${message}"`,
        new Date().toISOString()
    ].join(",");

    fs.appendFileSync("assessments.csv", rawRow + "\n");

    res.json({
        message: "Saved successfully"
    });
});

