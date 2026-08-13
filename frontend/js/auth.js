const API_URL = "http://127.0.0.1:8000";


// ======================================================
// LOGIN
// ======================================================

async function loginUser(event) {

    event.preventDefault();

    const email =
        document.getElementById("email")
            .value.trim();

    const password =
        document.getElementById("password")
            .value;


    if (!email || !password) {

        alert("Please enter email and password.");

        return;
    }


    try {

        console.log("Sending login request...");


        const response = await fetch(
            `${API_URL}/auth/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );


        const data =
            await response.json();


        console.log(
            "Login response:",
            data
        );


        if (!response.ok) {

            alert(
                data.detail ||
                "Login failed."
            );

            return;
        }


        // Save JWT
        localStorage.setItem(
            "access_token",
            data.access_token
        );


        // Save user
        localStorage.setItem(
            "user",
            JSON.stringify(
                data.user
            )
        );


        console.log(
            "Login successful:",
            data.user
        );


        // Admin
        if (
            data.user.role === "admin"
        ) {

            window.location.href =
                "admin/dashboard.html";

        }

        // Normal passenger
        else {

            window.location.href =
                "dashboard.html";

        }


    }
    catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );


        alert(
            "Cannot connect to RailCare server.\n\n" +
            "Make sure FastAPI is running on port 8000."
        );
    }
}


// ======================================================
// REGISTER USER
// ======================================================

async function registerUser(event) {

    event.preventDefault();


    const name =
        document.getElementById("name")
            .value.trim();


    const email =
        document.getElementById("email")
            .value.trim();


    const phone =
        document.getElementById("phone")
            .value.trim();


    const password =
        document.getElementById("password")
            .value;


    // Validation

    if (!name) {

        alert("Please enter your name.");

        return;
    }


    if (!email) {

        alert("Please enter your email.");

        return;
    }


    if (!phone) {

        alert("Please enter your mobile number.");

        return;
    }


    if (!password) {

        alert("Please enter a password.");

        return;
    }


    if (password.length < 6) {

        alert(
            "Password must contain at least 6 characters."
        );

        return;
    }


    console.log(
        "Registering:",
        {
            name,
            email,
            phone
        }
    );


    try {

        const response =
            await fetch(
                `${API_URL}/auth/register`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        name: name,

                        email: email,

                        phone: phone,

                        password: password

                    })

                }
            );


        const data =
            await response.json();


        console.log(
            "Registration response:",
            data
        );


        if (!response.ok) {

            alert(
                data.detail ||
                "Registration failed."
            );

            return;
        }


        alert(
            "Registration successful!\n\n" +
            "You can now login."
        );


        // Go to login
        window.location.href =
            "login.html";


    }
    catch (error) {

        console.error(
            "REGISTRATION ERROR:",
            error
        );


        alert(
            "Cannot connect to RailCare server.\n\n" +
            "Please make sure FastAPI is running."
        );
    }
}


// ======================================================
// LOGOUT
// ======================================================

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


// ======================================================
// GET USER
// ======================================================

function getLoggedInUser() {

    const user =
        localStorage.getItem(
            "user"
        );


    if (!user) {

        return null;
    }


    try {

        return JSON.parse(user);

    }
    catch {

        return null;
    }
}


// ======================================================
// GET TOKEN
// ======================================================

function getAccessToken() {

    return localStorage.getItem(
        "access_token"
    );
}


// ======================================================
// CHECK LOGIN
// ======================================================

function isLoggedIn() {

    return !!getAccessToken();
}


// ======================================================
// ADMIN CHECK
// ======================================================

function isAdmin() {

    const user =
        getLoggedInUser();


    return (
        user &&
        user.role === "admin"
    );
}