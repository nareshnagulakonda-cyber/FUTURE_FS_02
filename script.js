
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

function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function displayLeads() {
    leadList.innerHTML = "";

    leads.forEach((lead, index) => {
        const row = document.createElement("tr");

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

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const newLead = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        source: document.getElementById("source").value.trim(),
        status: "New",
        notes: ""
    };

    if (!newLead.name || !newLead.email || !newLead.source) {
        alert("Please fill all fields!");
        return;
    }

    leads.push(newLead);
    saveLeads();
    displayLeads();
    form.reset();

    alert("Lead added successfully!");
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
