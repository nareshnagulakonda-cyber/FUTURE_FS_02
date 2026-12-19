
let leads = JSON.parse(localStorage.getItem("leads")) || [];

const form = document.getElementById("leadForm");
const leadList = document.getElementById("leadList");

function saveLeads() {
    localStorage.setItem("leads", JSON.stringify(leads));
}

function updateDashboard() {
    document.getElementById("totalLeads").innerText = leads.length;

    document.getElementById("contactedLeads").innerText =
        leads.filter(lead => lead.status === "Contacted").length;

    document.getElementById("convertedLeads").innerText =
        leads.filter(lead => lead.status === "Converted").length;
}

function displayLeads() {
    leadList.innerHTML = "";

    leads.forEach((lead, index) => {
        let row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(lead.name)}</td>
            <td>${escapeHTML(lead.email)}</td>
            <td>${escapeHTML(lead.source)}</td>
            <td>
                <select onchange="changeStatus(${index}, this.value)">
                    <option ${lead.status === "New" ? "selected" : ""}>New</option>
                    <option ${lead.status === "Contacted" ? "selected" : ""}>Contacted</option>
                    <option ${lead.status === "Converted" ? "selected" : ""}>Converted</option>
                </select>
            </td>
            <td>
                <input class="note-input"
                    value="${escapeHTML(lead.notes)}"
                    placeholder="Add note"
                    onchange="changeNote(${index}, this.value)">
            </td>
            <td>
                <button class="delete-btn"
                    onclick="deleteLead(${index})">Delete</button>
            </td>
        `;

        leadList.appendChild(row);
    });

    updateDashboard();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const newLead = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        source: document.getElementById("source").value.trim()
    };

    try {
        const response = await fetch("http://localhost:5000/api/leads", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newLead)
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Failed to add lead");
            return;
        }

        leads.push(result.lead);

        saveLeads();
        displayLeads();
        form.reset();

        alert("Lead added successfully!");

    } catch (error) {
        console.error("Error:", error);
        alert("Backend connection failed!");
    }
});

function changeStatus(index, status) {
    leads[index].status = status;
    saveLeads();
    displayLeads();
}

function changeNote(index, note) {
    leads[index].notes = note;
    saveLeads();
}

function deleteLead(index) {
    if (confirm("Delete this lead?")) {
        leads.splice(index, 1);
        saveLeads();
        displayLeads();
    }
}

displayLeads();
async function loadLeadsFromBackend() {
    try {
        const response = await fetch("http://localhost:5000/api/leads");

        const data = await response.json();

        leads = data;
        displayLeads();

        console.log("Leads loaded from backend!");
    } catch (error) {
        console.log("Backend connection failed:", error);
    }
}

loadLeadsFromBackend();