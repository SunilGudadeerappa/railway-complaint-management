// ==========================================
// DASHBOARD AUTHENTICATION
// ==========================================

const token =
    localStorage.getItem("access_token");


if (!token) {

    window.location.href =
        "login.html";

}


// ==========================================
// LOAD DASHBOARD
// ==========================================

async function loadDashboard() {

    try {

        // ------------------------------------------
        // GET LOGGED-IN USER
        // ------------------------------------------

        const currentUser =
            await apiRequest(
                "/auth/me",
                "GET",
                null,
                token
            );


        displayUser(currentUser);


        // ------------------------------------------
        // GET USER COMPLAINTS
        // ------------------------------------------

        const complaints =
            await apiRequest(
                "/complaints/my",
                "GET",
                null,
                token
            );


        console.log(
            "Dashboard complaints:",
            complaints
        );


        // ------------------------------------------
        // UPDATE STATISTICS
        // ------------------------------------------

        updateDashboardStatistics(
            complaints
        );


        // ------------------------------------------
        // DISPLAY RECENT COMPLAINTS
        // ------------------------------------------

        displayRecentComplaints(
            complaints
        );


    } catch (error) {

        console.error(
            "Dashboard error:",
            error
        );


        // Invalid/expired token
        localStorage.removeItem(
            "access_token"
        );

        localStorage.removeItem(
            "user"
        );


        window.location.href =
            "login.html";

    }

}


// ==========================================
// DISPLAY USER
// ==========================================

function displayUser(user) {

    const userName =
        document.getElementById(
            "userName"
        );


    const welcomeName =
        document.getElementById(
            "welcomeName"
        );


    const userAvatar =
        document.getElementById(
            "userAvatar"
        );


    if (userName) {

        userName.textContent =
            user.name;

    }


    if (welcomeName) {

        welcomeName.textContent =
            user.name;

    }


    if (userAvatar) {

        userAvatar.textContent =
            user.name
                .charAt(0)
                .toUpperCase();

    }

}


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateDashboardStatistics(
    complaints
) {

    const total =
        complaints.length;


    const pending =
        complaints.filter(
            function(complaint) {

                const status =
                    complaint.status
                        .toLowerCase();

                return (
                    status === "submitted" ||
                    status === "pending" ||
                    status === "in-progress" ||
                    status === "processing"
                );

            }
        ).length;


    const resolved =
        complaints.filter(
            function(complaint) {

                return (
                    complaint.status
                        .toLowerCase() ===
                    "resolved"
                );

            }
        ).length;


    const highPriority =
        complaints.filter(
            function(complaint) {

                return (
                    complaint.priority
                        .toLowerCase() ===
                    "high"
                );

            }
        ).length;


    // Total
    const totalElement =
        document.getElementById(
            "totalComplaints"
        );

    if (totalElement) {

        totalElement.textContent =
            total;

    }


    // Pending
    const pendingElement =
        document.getElementById(
            "pendingComplaints"
        );

    if (pendingElement) {

        pendingElement.textContent =
            pending;

    }


    // Resolved
    const resolvedElement =
        document.getElementById(
            "resolvedComplaints"
        );

    if (resolvedElement) {

        resolvedElement.textContent =
            resolved;

    }


    // High Priority
    const highPriorityElement =
        document.getElementById(
            "highPriorityComplaints"
        );

    if (highPriorityElement) {

        highPriorityElement.textContent =
            highPriority;

    }

}


// ==========================================
// DISPLAY RECENT COMPLAINTS
// ==========================================

function displayRecentComplaints(
    complaints
) {

    const tableBody =
        document.getElementById(
            "recentComplaints"
        );


    if (!tableBody) {

        return;

    }


    // No complaints
    if (
        !complaints ||
        complaints.length === 0
    ) {

        tableBody.innerHTML = `

            <tr>

                <td colspan="5">

                    No complaints submitted yet.

                </td>

            </tr>

        `;

        return;

    }


    // Sort newest first
    const sortedComplaints =
        [...complaints].sort(
            function(a, b) {

                return b.id - a.id;

            }
        );


    // Show only latest 5
    const recentComplaints =
        sortedComplaints.slice(
            0,
            5
        );


    tableBody.innerHTML = "";


    recentComplaints.forEach(
        function(complaint) {

            const row =
                document.createElement("tr");


            const statusClass =
                getStatusClass(
                    complaint.status
                );


            const priorityClass =
                getPriorityClass(
                    complaint.priority
                );


            row.innerHTML = `

                <td>
                    #${complaint.id}
                </td>

                <td>
                    ${escapeHtml(
                        complaint.category
                    )}
                </td>

                <td>
                    ${escapeHtml(
                        complaint.description
                    )}
                </td>

                <td>

                    <span
                        class="status-badge ${statusClass}"
                    >
                        ${formatText(
                            complaint.status
                        )}
                    </span>

                </td>

                <td>

                    <span
                        class="priority-badge ${priorityClass}"
                    >
                        ${formatText(
                            complaint.priority
                        )}
                    </span>

                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );

}


// ==========================================
// STATUS CLASS
// ==========================================

function getStatusClass(status) {

    const value =
        status
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            );


    if (value === "resolved") {

        return "status-resolved";

    }


    if (
        value === "in-progress" ||
        value === "processing"
    ) {

        return "status-in-progress";

    }


    return "status-submitted";

}


// ==========================================
// PRIORITY CLASS
// ==========================================

function getPriorityClass(priority) {

    const value =
        priority.toLowerCase();


    if (value === "high") {

        return "priority-high";

    }


    if (value === "low") {

        return "priority-low";

    }


    return "priority-medium";

}


// ==========================================
// FORMAT TEXT
// ==========================================

function formatText(text) {

    if (!text) {

        return "";

    }


    return text
        .replaceAll(
            "-",
            " "
        )
        .replace(
            /\b\w/g,
            function(letter) {

                return letter.toUpperCase();

            }
        );

}


// ==========================================
// SECURITY
// ==========================================

function escapeHtml(text) {

    if (!text) {

        return "";

    }


    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        text;

    return div.innerHTML;

}


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    localStorage.removeItem(
        "access_token"
    );

    localStorage.removeItem(
        "user"
    );


    window.location.href =
        "login.html";

}


// ==========================================
// LOGOUT BUTTONS
// ==========================================

const logoutButton =
    document.getElementById(
        "logoutButton"
    );


if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        logout
    );

}


const sidebarLogout =
    document.getElementById(
        "sidebarLogout"
    );


if (sidebarLogout) {

    sidebarLogout.addEventListener(
        "click",
        logout
    );

}


// ==========================================
// START DASHBOARD
// ==========================================

loadDashboard();