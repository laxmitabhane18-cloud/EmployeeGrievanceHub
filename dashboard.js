if (
    !localStorage.getItem("token") ||
    localStorage.getItem("role") !== "employee"
) {
    window.location.replace("index.html");
}
function submitGrievance() {
    window.location.href = "submit-grievance.html";
}

function viewAll() {
    alert("My Grievances page will be added next.");
}
async function loadEmployeeStats() {
    try {
        const response = await fetch("https://employeegrievancehub-api.onrender.com/api/complaints", {
            headers: {
                Authorization: "Bearer " + localStorage.getItem("token")
            }
        });

        if (!response.ok) {
            throw new Error("Failed to load grievances");
        }

        const complaints = await response.json();
        const tbody = document.getElementById("recentGrievancesBody");

tbody.innerHTML = "";

if (complaints.length === 0) {
    tbody.innerHTML = `
        <tr>
            <td colspan="5">No grievances submitted yet.</td>
        </tr>
    `;
} else {
    complaints.slice(0, 5).forEach(c => {
        const row = document.createElement("tr");

        const values = [
            "#" + c._id.slice(-6).toUpperCase(),
            c.subject,
            c.category,
            new Date(c.createdAt).toLocaleDateString("en-IN")
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        const statusTd = document.createElement("td");
        const statusSpan = document.createElement("span");

        statusSpan.className = "status " + (
            c.status === "Resolved" ? "resolved" :
            c.status === "In Progress" ? "progress" : "pending"
        );

        statusSpan.textContent = c.status;
        statusTd.appendChild(statusSpan);
        row.appendChild(statusTd);

        tbody.appendChild(row);
    });
}
        

        document.getElementById("totalCount").textContent = complaints.length;

        document.getElementById("pendingCount").textContent =
            complaints.filter(c => c.status === "Pending").length;

        document.getElementById("progressCount").textContent =
            complaints.filter(c => c.status === "In Progress").length;

        document.getElementById("resolvedCount").textContent =
            complaints.filter(c => c.status === "Resolved").length;

    } catch (error) {
        console.error("Dashboard error:", error);
        alert("Dashboard error: " + error.message);
    }
}

loadEmployeeStats();