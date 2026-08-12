// ==========================================
// CHECK LOGIN
// ==========================================

const token =
    localStorage.getItem("access_token");


if (!token) {

    window.location.href =
        "login.html";

}


// ==========================================
// LOAD USER
// ==========================================

async function loadUser() {

    try {

        const user =
            await apiRequest(
                "/auth/me",
                "GET",
                null,
                token
            );


        const userName =
            document.getElementById("userName");


        const userAvatar =
            document.getElementById("userAvatar");


        if (userName) {

            userName.textContent =
                user.name;

        }


        if (userAvatar) {

            userAvatar.textContent =
                user.name
                    .charAt(0)
                    .toUpperCase();

        }


    } catch (error) {

        console.error(
            "User loading error:",
            error
        );


        logout();

    }

}


// ==========================================
// LOAD COMPLAINTS
// ==========================================

async function loadComplaints() {

    const container =
        document.getElementById(
            "complaintsContainer"
        );


    try {

        const complaints =
            await apiRequest(
                "/complaints/my",
                "GET",
                null,
                token
            );


        console.log(
            "My complaints:",
            complaints
        );


        updateStatistics(
            complaints
        );


        if (
            !complaints ||
            complaints.length === 0
        ) {

            container.innerHTML = `

                <div class="empty-complaints">

                    <div class="empty-icon">
                        📋
                    </div>

                    <h2>
                        No Complaints Yet
                    </h2>

                    <p>
                        You haven't submitted any complaints.
                    </p>

                    <a
                        href="submit-complaint.html"
                        class="dashboard-primary-button"
                    >
                        Submit Your First Complaint
                    </a>

                </div>

            `;

            return;

        }


        container.innerHTML = "";


        complaints.forEach(
            function(complaint) {

                const card =
                    createComplaintCard(
                        complaint
                    );

                container.innerHTML += card;

            }
        );


    } catch (error) {

        console.error(
            "Complaint loading error:",
            error
        );


        container.innerHTML = `

            <div class="error-box">

                Unable to load your complaints.

                <br><br>

                ${error.message}

            </div>

        `;

    }

}


// ==========================================
// CREATE COMPLAINT CARD
// ==========================================

function createComplaintCard(
    complaint
) {

    const statusClass =
        getStatusClass(
            complaint.status
        );


    const priorityClass =
        getPriorityClass(
            complaint.priority
        );


    const formattedDate =
        formatDate(
            complaint.created_at
        );


    return `

        <div class="complaint-card">


            <div class="complaint-card-header">

                <div>

                    <div class="complaint-id">
                        Complaint #${complaint.id}
                    </div>

                    <div class="complaint-date">
                        Submitted:
                        ${formattedDate}
                    </div>

                </div>


                <span
                    class="status-badge ${statusClass}"
                >
                    ${formatText(
                        complaint.status
                    )}
                </span>

            </div>


            <div class="complaint-details-grid">


                <div class="complaint-detail">

                    <span class="complaint-detail-label">
                        Train
                    </span>

                    <span class="complaint-detail-value">

                        ${
                            complaint.train_number ||
                            "Not provided"
                        }

                        ${
                            complaint.train_name
                                ? " - " +
                                  complaint.train_name
                                : ""
                        }

                    </span>

                </div>


                <div class="complaint-detail">

                    <span class="complaint-detail-label">
                        Station
                    </span>

                    <span class="complaint-detail-value">
                        ${
                            complaint.station ||
                            "Not provided"
                        }
                    </span>

                </div>


                <div class="complaint-detail">

                    <span class="complaint-detail-label">
                        Coach
                    </span>

                    <span class="complaint-detail-value">
                        ${
                            complaint.coach_number ||
                            "Not provided"
                        }
                    </span>

                </div>


                <div class="complaint-detail">

                    <span class="complaint-detail-label">
                        Category
                    </span>

                    <span class="complaint-detail-value">
                        ${complaint.category}
                    </span>

                </div>


            </div>


            <div class="complaint-description">

                <div class="complaint-description-title">
                    Description
                </div>

                <p>
                    ${complaint.description}
                </p>

            </div>


            <div
                style="
                    margin-top: 15px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                "
            >

                <span
                    class="complaint-detail-label"
                >
                    Priority:
                </span>

                <span
                    class="priority-badge ${priorityClass}"
                >
                    ${formatText(
                        complaint.priority
                    )}
                </span>

            </div>


        </div>

    `;

}


// ==========================================
// STATUS CLASS
// ==========================================

function getStatusClass(status) {

    const value =
        status
            .toLowerCase()
            .replaceAll(" ", "-");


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
        .replaceAll("-", " ")
        .replace(/\b\w/g, function(letter) {

            return letter.toUpperCase();

        });

}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(dateString) {

    if (!dateString) {

        return "Unknown";

    }


    const date =
        new Date(dateString);


    if (isNaN(date.getTime())) {

        return dateString;

    }


    return date.toLocaleString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


// ==========================================
// STATISTICS
// ==========================================

function updateStatistics(
    complaints
) {

    const total =
        complaints.length;


    const submitted =
        complaints.filter(
            function(complaint) {

                return (
                    complaint.status
                        .toLowerCase() ===
                    "submitted"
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


    document.getElementById(
        "totalCount"
    ).textContent = total;


    document.getElementById(
        "submittedCount"
    ).textContent = submitted;


    document.getElementById(
        "resolvedCount"
    ).textContent = resolved;


    document.getElementById(
        "highPriorityCount"
    ).textContent = highPriority;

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
// START
// ==========================================

loadUser();

loadComplaints();