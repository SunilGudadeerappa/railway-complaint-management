const API_URL = "http://127.0.0.1:8000";


// =====================================================
// GET ACCESS TOKEN
// =====================================================

function getToken() {
    return localStorage.getItem("access_token");
}


// =====================================================
// SUBMIT COMPLAINT
// =====================================================

async function submitComplaint(event) {

    event.preventDefault();

    console.log("Submit complaint started");


    // -------------------------------------------------
    // GET TOKEN
    // -------------------------------------------------

    const token = getToken();

    if (!token) {

        alert("Please login first.");

        window.location.href =
            "login.html";

        return;
    }


    // -------------------------------------------------
    // GET FORM ELEMENTS
    // -------------------------------------------------

    const trainNumber =
        document.getElementById(
            "train_number"
        );

    const trainName =
        document.getElementById(
            "train_name"
        );

    const station =
        document.getElementById(
            "station"
        );

    const coachNumber =
        document.getElementById(
            "coach_number"
        );

    const description =
        document.getElementById(
            "description"
        );

    const imageInput =
        document.getElementById(
            "imageInput"
        );


    // -------------------------------------------------
    // CHECK ELEMENTS
    // -------------------------------------------------

    if (!trainNumber ||
        !trainName ||
        !station ||
        !coachNumber ||
        !description) {

        console.error(
            "One or more form elements are missing."
        );

        alert(
            "Complaint form is not configured correctly."
        );

        return;
    }


    // -------------------------------------------------
    // GET VALUES
    // -------------------------------------------------

    const trainNumberValue =
        trainNumber.value.trim();

    const trainNameValue =
        trainName.value.trim();

    const stationValue =
        station.value.trim();

    const coachNumberValue =
        coachNumber.value.trim();

    const descriptionValue =
        description.value.trim();


    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (!trainNumberValue) {

        alert(
            "Please enter train number."
        );

        trainNumber.focus();

        return;
    }


    if (!trainNameValue) {

        alert(
            "Please enter train name."
        );

        trainName.focus();

        return;
    }


    if (!stationValue) {

        alert(
            "Please enter station."
        );

        station.focus();

        return;
    }


    if (!coachNumberValue) {

        alert(
            "Please enter coach number."
        );

        coachNumber.focus();

        return;
    }


    if (!descriptionValue) {

        alert(
            "Please enter complaint description."
        );

        description.focus();

        return;
    }


    // -------------------------------------------------
    // BUTTON
    // -------------------------------------------------

    const submitButton =
        document.getElementById(
            "submitComplaintBtn"
        );


    if (submitButton) {

        submitButton.disabled = true;

        submitButton.textContent =
            "Submitting...";
    }


    // -------------------------------------------------
    // COMPLAINT DATA
    // -------------------------------------------------

    const complaintData = {

        train_number:
            trainNumberValue,

        train_name:
            trainNameValue,

        station:
            stationValue,

        coach_number:
            coachNumberValue,

        description:
            descriptionValue

    };


    console.log(
        "Complaint data:",
        complaintData
    );


    try {

        // =================================================
        // CREATE COMPLAINT
        // =================================================

        const response =
            await fetch(
                `${API_URL}/complaints`,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Accept":
                            "application/json",

                        "Authorization":
                            "Bearer " + token

                    },

                    body:
                        JSON.stringify(
                            complaintData
                        )
                }
            );


        console.log(
            "Complaint API status:",
            response.status
        );


        // -------------------------------------------------
        // READ RESPONSE
        // -------------------------------------------------

        let data = {};

        try {

            data =
                await response.json();

        }
        catch (jsonError) {

            console.error(
                "Could not read server response:",
                jsonError
            );

        }


        console.log(
            "Complaint API response:",
            data
        );


        // -------------------------------------------------
        // API ERROR
        // -------------------------------------------------

        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Failed to submit complaint."
            );
        }


        // =================================================
        // GET COMPLAINT ID
        // =================================================

        const complaintId =
            data.complaint_id;


        console.log(
            "Returned complaint ID:",
            complaintId
        );


        if (!complaintId) {

            console.error(
                "Complaint was created but ID was not returned.",
                data
            );

            alert(
                "Complaint created, but complaint ID was not returned."
            );

            if (submitButton) {

                submitButton.disabled =
                    false;

                submitButton.textContent =
                    "Submit Complaint";
            }

            return;
        }


        // =================================================
        // DISPLAY AI RESULT
        // =================================================

        console.log(
            "AI Category:",
            data.category
        );

        console.log(
            "AI Priority:",
            data.priority
        );

        console.log(
            "Department:",
            data.department
        );


        // =================================================
        // UPLOAD IMAGE
        // =================================================

        let imageUploaded = false;


        if (
            imageInput &&
            imageInput.files &&
            imageInput.files.length > 0
        ) {

            const image =
                imageInput.files[0];


            console.log(
                "Uploading image:",
                image.name
            );


            const allowedTypes = [

                "image/jpeg",

                "image/jpg",

                "image/png",

                "image/webp"

            ];


            if (
                !allowedTypes.includes(
                    image.type
                )
            ) {

                alert(
                    "Complaint created successfully.\n\n" +
                    "Complaint ID: " +
                    complaintId +
                    "\n\n" +
                    "However, the picture type is not supported."
                );

            }
            else {

                const formData =
                    new FormData();


                formData.append(
                    "image",
                    image
                );


                try {

                    const imageResponse =
                        await fetch(
                            `${API_URL}/complaints/${complaintId}/image`,
                            {

                                method: "POST",

                                headers: {

                                    "Authorization":
                                        "Bearer " +
                                        token

                                },

                                body:
                                    formData

                            }
                        );


                    console.log(
                        "Image upload status:",
                        imageResponse.status
                    );


                    let imageData = {};

                    try {

                        imageData =
                            await imageResponse.json();

                    }
                    catch {

                        imageData = {};
                    }


                    console.log(
                        "Image upload response:",
                        imageData
                    );


                    if (
                        imageResponse.ok
                    ) {

                        imageUploaded =
                            true;

                    }
                    else {

                        console.error(
                            "Image upload failed:",
                            imageData
                        );

                    }

                }
                catch (imageError) {

                    console.error(
                        "Image upload error:",
                        imageError
                    );

                }

            }

        }


        // =================================================
        // SUCCESS MESSAGE
        // =================================================

        let message =

            "Complaint submitted successfully!\n\n" +

            "Complaint ID: " +
            complaintId +
            "\n\n" +

            "Category: " +
            (
                data.category ||
                "Not classified"
            ) +
            "\n" +

            "Priority: " +
            (
                data.priority ||
                "Medium"
            ) +
            "\n" +

            "Department: " +
            (
                data.department ||
                "Not assigned"
            );


        if (imageInput &&
            imageInput.files &&
            imageInput.files.length > 0) {

            if (imageUploaded) {

                message +=
                    "\n\n📷 Picture uploaded successfully.";

            }
            else {

                message +=
                    "\n\n⚠️ Complaint created, but picture upload failed.";

            }

        }


        alert(message);


        // =================================================
        // RESET FORM
        // =================================================

        const form =
            document.getElementById(
                "complaintForm"
            );


        if (form) {

            form.reset();

        }


        // Clear image preview if present

        const preview =
            document.getElementById(
                "imagePreview"
            );


        if (preview) {

            preview.innerHTML = "";

            preview.style.display =
                "none";

        }


        // =================================================
        // REDIRECT TO MY COMPLAINTS
        // =================================================

        setTimeout(
            function () {

                window.location.href =
                    "my-complaints.html";

            },
            1000
        );


    }
    catch (error) {

        console.error(
            "Complaint submission error:",
            error
        );


        alert(
            error.message ||
            "Failed to submit complaint."
        );


        if (submitButton) {

            submitButton.disabled =
                false;

            submitButton.textContent =
                "Submit Complaint";
        }

    }

}


// =====================================================
// IMAGE PREVIEW
// =====================================================

function previewImage() {

    const input =
        document.getElementById(
            "imageInput"
        );


    const preview =
        document.getElementById(
            "imagePreview"
        );


    if (!input ||
        !preview) {

        return;
    }


    preview.innerHTML = "";


    if (
        !input.files ||
        input.files.length === 0
    ) {

        preview.style.display =
            "none";

        return;
    }


    const file =
        input.files[0];


    // Check file type

    if (
        !file.type.startsWith(
            "image/"
        )
    ) {

        alert(
            "Please select an image file."
        );

        input.value = "";

        preview.style.display =
            "none";

        return;
    }


    // Maximum 5 MB

    if (
        file.size >
        5 * 1024 * 1024
    ) {

        alert(
            "Image size must be less than 5 MB."
        );

        input.value = "";

        preview.style.display =
            "none";

        return;
    }


    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            preview.innerHTML = `

                <div style="
                    margin-top:15px;
                    padding:10px;
                    border:1px solid #ddd;
                    border-radius:8px;
                ">

                    <p style="
                        margin:0 0 8px;
                        font-weight:bold;
                    ">
                        Selected Picture
                    </p>

                    <img
                        src="${event.target.result}"
                        alt="Complaint preview"
                        style="
                            max-width:300px;
                            max-height:220px;
                            border-radius:8px;
                            object-fit:contain;
                        "
                    >

                    <p style="
                        margin:8px 0 0;
                        font-size:13px;
                        color:#666;
                    ">
                        ${escapeHTML(file.name)}
                    </p>

                </div>

            `;

            preview.style.display =
                "block";

        };


    reader.readAsDataURL(
        file
    );

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHTML(
    value
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value;


    return div.innerHTML;

}


// =====================================================
// CONNECT FORM
// =====================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const form =
            document.getElementById(
                "complaintForm"
            );


        if (form) {

            form.addEventListener(
                "submit",
                submitComplaint
            );

        }


        const imageInput =
            document.getElementById(
                "imageInput"
            );


        if (imageInput) {

            imageInput.addEventListener(
                "change",
                previewImage
            );

        }

    }
);