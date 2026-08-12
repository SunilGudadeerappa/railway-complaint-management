// ==========================================
// RAILCARE AI - COMPLAINT SUBMISSION
// ==========================================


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
// GET ELEMENTS
// ==========================================

const complaintForm =
    document.getElementById(
        "complaintForm"
    );


const submitButton =
    document.getElementById(
        "submitButton"
    );


const cancelButton =
    document.getElementById(
        "cancelButton"
    );


const loadingText =
    document.getElementById(
        "loadingText"
    );


const formMessage =
    document.getElementById(
        "formMessage"
    );


const description =
    document.getElementById(
        "description"
    );


const aiCategory =
    document.getElementById(
        "aiCategory"
    );


const aiPriority =
    document.getElementById(
        "aiPriority"
    );


// ==========================================
// SHOW MESSAGE
// ==========================================

function showMessage(
    message,
    type
) {

    if (!formMessage) {

        return;

    }


    formMessage.textContent =
        message;


    formMessage.className =
        "";


    formMessage.classList.add(
        type
    );


    formMessage.style.display =
        "block";

}


// ==========================================
// CLEAR MESSAGE
// ==========================================

function clearMessage() {

    if (!formMessage) {

        return;

    }


    formMessage.textContent =
        "";

    formMessage.className =
        "";

    formMessage.style.display =
        "none";

}


// ==========================================
// GET INPUT VALUE
// ==========================================

function getValue(id) {

    const element =
        document.getElementById(id);


    if (!element) {

        return null;

    }


    const value =
        element.value.trim();


    return value === ""
        ? null
        : value;

}


// ==========================================
// DISPLAY AI STATUS
// ==========================================

function showAIProcessing() {

    if (aiCategory) {

        aiCategory.textContent =
            "Analyzing...";

        aiCategory.classList.remove(
            "ai-pending"
        );

    }


    if (aiPriority) {

        aiPriority.textContent =
            "Analyzing...";

        aiPriority.classList.remove(
            "ai-pending"
        );

    }


    if (loadingText) {

        loadingText.style.display =
            "block";

    }

}


// ==========================================
// RESET AI STATUS
// ==========================================

function resetAIStatus() {

    if (aiCategory) {

        aiCategory.textContent =
            "Will be detected by AI";

        aiCategory.classList.add(
            "ai-pending"
        );

    }


    if (aiPriority) {

        aiPriority.textContent =
            "Will be detected by AI";

        aiPriority.classList.add(
            "ai-pending"
        );

    }


    if (loadingText) {

        loadingText.style.display =
            "none";

    }

}


// ==========================================
// SUBMIT COMPLAINT
// ==========================================

async function submitComplaint(
    event
) {

    event.preventDefault();


    clearMessage();


    // --------------------------------------
    // CHECK DESCRIPTION
    // --------------------------------------

    const complaintDescription =
        getValue(
            "description"
        );


    if (
        !complaintDescription ||
        complaintDescription.length < 5
    ) {

        showMessage(
            "Please enter a detailed complaint description.",
            "error"
        );

        return;

    }


    // --------------------------------------
    // DISABLE BUTTON
    // --------------------------------------

    if (submitButton) {

        submitButton.disabled =
            true;

        submitButton.textContent =
            "Submitting...";

    }


    showAIProcessing();


    // --------------------------------------
    // PREPARE DATA
    // --------------------------------------

    const complaintData = {

        train_number:
            getValue(
                "trainNumber"
            ),

        train_name:
            getValue(
                "trainName"
            ),

        station:
            getValue(
                "station"
            ),

        coach_number:
            getValue(
                "coachNumber"
            ),

        /*
         * Category is now determined
         * by the backend AI.
         */
        category: null,


        description:
            getValue("description"),


        /*
         * Priority is now determined
         * by the backend AI.
         *
         * We send medium only because
         * the current Pydantic schema
         * expects a value.
         */
        priority: "medium"

    };


    console.log(
        "Submitting complaint:",
        complaintData
    );


    try {

        // ----------------------------------
        // CHECK TOKEN
        // ----------------------------------

        const currentToken =
            localStorage.getItem(
                "access_token"
            );


        if (!currentToken) {

            throw new Error(
                "Your session has expired. Please login again."
            );

        }


        // ----------------------------------
        // API REQUEST
        // ----------------------------------

        let response;


        /*
         * If your api.js provides apiRequest(),
         * use it.
         */

        if (
            typeof apiRequest ===
            "function"
        ) {

            response =
                await apiRequest(
                    "/complaints/",
                    "POST",
                    complaintData,
                    currentToken
                );

        }

        /*
         * Otherwise use fetch directly.
         */

        else {

            response =
                await fetch(
                    "http://127.0.0.1:8000/complaints/",
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Accept":
                                "application/json",

                            "Authorization":
                                "Bearer " +
                                currentToken

                        },

                        body:
                            JSON.stringify(
                                complaintData
                            )

                    }
                );


            // --------------------------------
            // HANDLE HTTP ERROR
            // --------------------------------

            if (!response.ok) {

                let errorMessage =
                    "Failed to submit complaint.";

                try {

                    const errorData =
                        await response.json();


                    if (
                        errorData.detail
                    ) {

                        errorMessage =
                            Array.isArray(
                                errorData.detail
                            )
                                ? errorData.detail
                                    .map(
                                        item =>
                                            item.msg
                                    )
                                    .join(", ")
                                : errorData.detail;

                    }

                }

                catch (error) {

                    console.error(
                        "Could not read error response:",
                        error
                    );

                }


                if (
                    response.status ===
                    401
                ) {

                    localStorage.removeItem(
                        "access_token"
                    );

                    localStorage.removeItem(
                        "user"
                    );

                    throw new Error(
                        "Your session has expired. Please login again."
                    );

                }


                throw new Error(
                    errorMessage
                );

            }


            response =
                await response.json();

        }


        // ----------------------------------
        // API RESULT
        // ----------------------------------

        console.log(
            "Complaint submitted successfully:",
            response
        );


        // ----------------------------------
        // DISPLAY AI RESULTS
        // ----------------------------------

        if (
            response.category &&
            aiCategory
        ) {

            aiCategory.textContent =
                response.category;

            aiCategory.classList.remove(
                "ai-pending"
            );

        }


        if (
            response.priority &&
            aiPriority
        ) {

            aiPriority.textContent =
                formatPriority(
                    response.priority
                );

            aiPriority.classList.remove(
                "ai-pending"
            );

        }


        // ----------------------------------
        // SUCCESS MESSAGE
        // ----------------------------------

        showMessage(
            "Complaint submitted successfully!",
            "success"
        );


        // ----------------------------------
        // REDIRECT
        // ----------------------------------

        setTimeout(
            function() {

                window.location.href =
                    "dashboard.html";

            },
            1500
        );


    }

    catch (error) {

        console.error(
            "Complaint submission error:",
            error
        );


        resetAIStatus();


        showMessage(
            error.message ||
            "Unable to submit complaint. Please try again.",
            "error"
        );


        // ----------------------------------
        // ENABLE BUTTON
        // ----------------------------------

        if (submitButton) {

            submitButton.disabled =
                false;

            submitButton.textContent =
                "Submit Complaint";

        }

    }

}


// ==========================================
// FORMAT PRIORITY
// ==========================================

function formatPriority(
    priority
) {

    if (!priority) {

        return "";

    }


    return priority
        .charAt(0)
        .toUpperCase()
        +
        priority.slice(1)
            .toLowerCase();

}


// ==========================================
// FORM SUBMIT EVENT
// ==========================================

if (complaintForm) {

    complaintForm.addEventListener(
        "submit",
        submitComplaint
    );

}

else {

    console.error(
        "Complaint form #complaintForm was not found."
    );

}


// ==========================================
// CANCEL BUTTON
// ==========================================

if (cancelButton) {

    cancelButton.addEventListener(
        "click",
        function() {

            window.location.href =
                "dashboard.html";

        }
    );

}


// ==========================================
// LIVE AI MESSAGE
// ==========================================

if (description) {

    description.addEventListener(
        "input",
        function() {

            clearMessage();


            if (
                description.value.trim()
                === ""
            ) {

                resetAIStatus();

            }

        }
    );

}


// ==========================================
// PAGE LOAD
// ==========================================

console.log(
    "RailCare AI complaint module loaded."
);