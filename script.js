// ================= LOGIN TYPE =================

function selectEmployee() {

    document
        .getElementById("employeeBtn")
        .classList.add("active");

    document
        .getElementById("adminBtn")
        .classList.remove("active");
}


function selectAdmin() {

    document
        .getElementById("adminBtn")
        .classList.add("active");

    document
        .getElementById("employeeBtn")
        .classList.remove("active");
}



// ================= SHOW PASSWORD =================

function showPassword() {

    let password =
        document.getElementById("password");

    if (password.type === "password") {

        password.type = "text";

    } else {

        password.type = "password";

    }
}



// ================= LOGIN =================

async function loginUser() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        alert("Please enter email and password.");
        return;
    }

    try {
        const response = await fetch("https://employeegrievancehub-api.onrender.com/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Login failed");
            return;
        }

        const adminSelected =
            document.getElementById("adminBtn").classList.contains("active");

        if (adminSelected && data.role !== "admin") {
            alert("Only admins can access the Admin Dashboard.");
            return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);

        if (data.role === "admin") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "dashboard.html";
        }

    } catch (error) {
        console.error("Login error:", error);
        alert("Backend se connection nahi ho raha.");
    }
}


// Show / Hide Password

function showPassword() {

    let password = document.getElementById("password");

    if (password.type === "password") {

        password.type = "text";

    } else {

        password.type = "password";

    }
}


// Employee / HR Admin

function selectEmployee() {
    document.getElementById("employeeBtn").classList.add("active");
    document.getElementById("adminBtn").classList.remove("active");

    document.getElementById("loginLabel").innerText = "Employee ID/Email";
    document.getElementById("email").placeholder = "Enter Employee ID or Email";
}


function selectAdmin() {
    document.getElementById("adminBtn").classList.add("active");
    document.getElementById("employeeBtn").classList.remove("active");

    document.getElementById("loginLabel").innerText = "Admin ID/Email";
    document.getElementById("email").placeholder = "Enter Admin ID or Email";
}


// Company Login

function companyLogin() {

    let companyEmail = prompt("Enter your Company Email:");

    if (companyEmail === null) {
        return;
    }

    companyEmail = companyEmail.trim();

    if (companyEmail === "") {
        alert("Please enter your company email.");
        return;
    }

    alert("Company account login successful!");

    window.location.href = "dashboard.html";
}