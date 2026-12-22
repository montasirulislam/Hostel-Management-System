
// Load saved data
let rooms = JSON.parse(localStorage.getItem("hostelRooms")) || [];
let students = JSON.parse(localStorage.getItem("hostelStudents")) || [];
let payments = JSON.parse(localStorage.getItem("hostelPayments")) || [];

// Save all data
function saveData() {
    localStorage.setItem("hostelRooms", JSON.stringify(rooms));
    localStorage.setItem("hostelStudents", JSON.stringify(students));
    localStorage.setItem("hostelPayments", JSON.stringify(payments));
}

// Safe text display
function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Get room occupancy
function getOccupied(roomId) {
    return students.filter(student => student.roomId === roomId).length;
}

// Add Room
document.getElementById("roomForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const number = document.getElementById("roomNumber").value.trim();
    const type = document.getElementById("roomType").value;
    const capacity = Number(document.getElementById("capacity").value);

    if (!number || !type || !Number.isInteger(capacity) ||
        capacity < 1 || capacity > 10) {
        alert("Enter valid room information.");
        return;
    }

    if (rooms.some(room => room.number.toLowerCase() === number.toLowerCase())) {
        alert("Room number already exists!");
        return;
    }

    rooms.push({
        id: Date.now(),
        number: number,
        type: type,
        capacity: capacity
    });

    saveData();
    this.reset();
    displayData();

    alert("Room Added Successfully!");
});

// Display Rooms
function displayRooms() {
    const table = document.getElementById("roomTable");
    table.innerHTML = "";

    rooms.forEach(room => {
        const occupied = getOccupied(room.id);
        const available = room.capacity - occupied;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(room.number)}</td>
            <td>${safeText(room.type)}</td>
            <td>${room.capacity}</td>
            <td>${occupied}</td>
            <td>${available}</td>
            <td>
                <button class="delete-btn"
                    data-room="${room.id}">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Delete Room
document.getElementById("roomTable").addEventListener("click", function(e) {
    const button = e.target.closest(".delete-btn");
    if (!button) return;

    const id = Number(button.dataset.room);

    if (students.some(student => student.roomId === id)) {
        alert("This room has students. Reassign them first.");
        return;
    }

    if (confirm("Delete this room?")) {
        rooms = rooms.filter(room => room.id !== id);
        saveData();
        displayData();
    }
});

// Add Student
document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const roll = document.getElementById("studentRoll").value.trim();
    const department = document.getElementById("department").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!name || !roll || !department || !phone) {
        alert("Please fill all fields.");
        return;
    }

    if (students.some(student =>
        student.roll.toLowerCase() === roll.toLowerCase()
    )) {
        alert("Student roll already exists!");
        return;
    }

    students.push({
        id: Date.now(),
        name: name,
        roll: roll,
        department: department,
        phone: phone,
        roomId: null
    });

    saveData();
    this.reset();
    displayData();

    alert("Student Added Successfully!");
});

// Display Students
function displayStudents() {
    const table = document.getElementById("studentTable");
    const search = document.getElementById("searchStudent").value.toLowerCase();

    table.innerHTML = "";

    const filtered = students.filter(student =>
        student.name.toLowerCase().includes(search) ||
        student.roll.toLowerCase().includes(search)
    );

    filtered.forEach(student => {
        const room = rooms.find(item => item.id === student.roomId);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(student.roll)}</td>
            <td>${safeText(student.name)}</td>
            <td>${safeText(student.department)}</td>
            <td>${safeText(student.phone)}</td>
            <td>${room ? safeText(room.number) : "Not Allocated"}</td>
            <td>
                <button class="delete-btn"
                    data-student="${student.id}">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Delete Student
document.getElementById("studentTable").addEventListener("click", function(e) {
    const button = e.target.closest(".delete-btn");
    if (!button) return;

    const id = Number(button.dataset.student);

    if (confirm("Are you sure you want to delete this student?")) {
        students = students.filter(student => student.id !== id);
        payments = payments.filter(payment => payment.studentId !== id);

        saveData();
        displayData();
    }
});

// Search Student
document.getElementById("searchStudent").addEventListener("input", displayStudents);

// Update Student Dropdowns
function updateStudentOptions() {
    const allocation = document.getElementById("allocationStudent");
    const payment = document.getElementById("paymentStudent");

    const oldAllocation = allocation.value;
    const oldPayment = payment.value;

    allocation.innerHTML = '<option value="">Select Student</option>';
    payment.innerHTML = '<option value="">Select Student</option>';

    students.forEach(student => {
        const paymentOption = document.createElement("option");
        paymentOption.value = student.id;
        paymentOption.textContent = student.name + " - " + student.roll;
        payment.appendChild(paymentOption);

        if (student.roomId === null) {
            const allocationOption = document.createElement("option");
            allocationOption.value = student.id;
            allocationOption.textContent = student.name + " - " + student.roll;
            allocation.appendChild(allocationOption);
        }
    });

    allocation.value = oldAllocation;
    payment.value = oldPayment;
}

// Update Room Dropdown
function updateRoomOptions() {
    const select = document.getElementById("allocationRoom");
    const oldValue = select.value;

    select.innerHTML = '<option value="">Select Room</option>';

    rooms.forEach(room => {
        const available = room.capacity - getOccupied(room.id);

        if (available > 0) {
            const option = document.createElement("option");
            option.value = room.id;
            option.textContent = room.number + " (" + available + " beds available)";
            select.appendChild(option);
        }
    });

    select.value = oldValue;
}

// Room Allocation
document.getElementById("allocationForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const studentId = Number(document.getElementById("allocationStudent").value);
    const roomId = Number(document.getElementById("allocationRoom").value);

    const student = students.find(item => item.id === studentId);
    const room = rooms.find(item => item.id === roomId);

    if (!student || !room || student.roomId !== null ||
        getOccupied(roomId) >= room.capacity) {
        alert("Please select a student and an available room.");
        return;
    }

    student.roomId = roomId;

    saveData();
    this.reset();
    displayData();

    alert("Room Allocated Successfully!");
});

// Add or Update Payment
document.getElementById("paymentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const studentId = Number(document.getElementById("paymentStudent").value);
    const amount = Number(document.getElementById("feeAmount").value);
    const status = document.getElementById("paymentStatus").value;

    const student = students.find(item => item.id === studentId);

    if (!student || !Number.isFinite(amount) || amount <= 0 || !status) {
        alert("Please enter valid payment information.");
        return;
    }

    const existing = payments.find(item => item.studentId === studentId);

    if (existing) {
        existing.amount = amount;
        existing.status = status;
    } else {
        payments.push({
            id: Date.now(),
            studentId: studentId,
            amount: amount,
            status: status
        });
    }

    saveData();
    this.reset();
    displayData();

    alert("Payment Saved Successfully!");
});

// Display Payments
function displayPayments() {
    const table = document.getElementById("paymentTable");
    table.innerHTML = "";

    payments.forEach(payment => {
        const student = students.find(item => item.id === payment.studentId);

        if (!student) return;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(student.name)}</td>
            <td>${safeText(student.roll)}</td>
            <td>৳${payment.amount}</td>
            <td>
                <span class="${payment.status === "Paid" ? "status-paid" : "status-unpaid"}">
                    ${safeText(payment.status)}
                </span>
            </td>
            <td>
                <button class="delete-btn" data-payment="${payment.id}">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Delete Payment
document.getElementById("paymentTable").addEventListener("click", function(e) {
    const button = e.target.closest(".delete-btn");
    if (!button) return;

    const id = Number(button.dataset.payment);

    if (confirm("Delete this payment record?")) {
        payments = payments.filter(item => item.id !== id);
        saveData();
        displayData();
    }
});

// Update Dashboard
function updateDashboard() {
    const totalStudents = students.length;
    const totalRooms = rooms.length;

    const occupied = rooms.filter(room =>
        getOccupied(room.id) > 0
    ).length;

    const available = rooms.filter(room =>
        getOccupied(room.id) < room.capacity
    ).length;

    document.getElementById("totalStudents").textContent = totalStudents;
    document.getElementById("totalRooms").textContent = totalRooms;
    document.getElementById("occupiedRooms").textContent = occupied;
    document.getElementById("availableRooms").textContent = available;
}

// Refresh All Sections
function displayData() {
    displayRooms();
    displayStudents();
    updateStudentOptions();
    updateRoomOptions();
    displayPayments();
    updateDashboard();
}

// Initial Display
displayData();
