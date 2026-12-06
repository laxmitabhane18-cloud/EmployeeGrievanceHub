const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Complaint = require("./models/complaint");
const User = require("./models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const verifyToken = require("./middleware/auth");
const requireRole = require("./middleware/requireRole");
require("dotenv").config();

const app = express();
const cors = require("cors");
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Grievance Management Backend Running!");
});

const PORT = 5001;
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch((err) => console.error("MongoDB Error:", err.message));
  app.post("/api/complaints", verifyToken, requireRole("employee"), async (req, res) => {
  try {
    const { employeeName, subject, description, category, priority, isConfidential } = req.body;

    if (!employeeName || !subject || !description) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const user = await User.findById(req.user.userId);

if (!user) {
  return res.status(401).json({
    message: "Employee not found"
  });
}

const complaint = await Complaint.create({
  employeeId: user._id,
  employeeName: user.name,
  subject,
  description,
  category,
  priority,
  isConfidential: isConfidential === true
});
   const safeComplaint = complaint.toObject();

if (safeComplaint.isConfidential === true) {
    safeComplaint.employeeName = "Confidential Employee";
}

res.status(201).json({
    message: "Complaint submitted successfully",
    complaint: safeComplaint
});
  } catch (error) {
    res.status(500).json({
      message: "Error submitting complaint"
    });
  }
});
app.get("/api/complaints", verifyToken, async (req, res) => {
    try {
        const filter = req.user.role === "admin"
    ? {}
    : { employeeId: req.user.userId };

const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
        const safeComplaints = complaints.map((complaint) => {
    const data = complaint.toObject();

    if (data.isConfidential === true) {
        data.employeeName = "Confidential Employee";
    }

    return data;
});

res.json(safeComplaints);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching complaints"
        });
    }
});

app.put(
    "/api/complaints/:id/status",
    verifyToken,
    requireRole("admin"),
    async (req, res) => {
        try {
            const { status } = req.body;

            const allowedStatuses = [
                "Pending",
                "In Progress",
                "Resolved"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid complaint status"
                });
            }

            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid complaint ID"
                });
            }

            const complaint = await Complaint.findByIdAndUpdate(
                req.params.id,
                { status },
                { new: true, runValidators: true }
            );

            if (!complaint) {
                return res.status(404).json({
                    message: "Complaint not found"
                });
            }

            const safeComplaint = complaint.toObject();

            if (safeComplaint.isConfidential === true) {
                safeComplaint.employeeName = "Confidential Employee";
            }

            res.json({
                message: "Status updated successfully",
                complaint: safeComplaint
            });

        } catch (error) {
            console.error("Status update error:", error.message);

            res.status(500).json({
                message: "Failed to update status"
            });
        }
    }
);
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email?.trim().toLowerCase()
    });

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role
    });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      message: "Login failed"
    });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "employee"
    });

    await newUser.save();

    res.status(201).json({
      message: "Registration successful"
    });

  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({
      message: "Registration failed"
    });
  }
});
// Admin: Get registered employees
app.get("/api/employees", verifyToken, requireRole("admin"), async (req, res) => {
    try {
        const employees = await User.find({ role: "employee" })
            .select("name email");

        res.json(employees);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to load employees" });
    }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
