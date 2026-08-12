const registerForm =
    document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();

            const name =
                document.getElementById("name").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const phone =
                document.getElementById("phone").value.trim();

            const password =
                document.getElementById("password").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            const message =
                document.getElementById("registerMessage");

            if (password !== confirmPassword) {
                message.textContent =
                    "Passwords do not match.";

                message.style.color = "red";
                return;
            }

            const userData = {
                name: name,
                email: email,
                phone: phone,
                password: password
            };

            try {

                message.textContent =
                    "Creating your account...";

                const result = await apiRequest(
                    "/auth/register",
                    "POST",
                    userData
                );

                message.textContent =
                    result.message;

                message.style.color = "green";

                registerForm.reset();

                setTimeout(function() {
                    window.location.href =
                        "login.html";
                }, 1500);

            } catch (error) {

                console.error(
                    "Registration error:",
                    error
                );

                message.textContent =
                    error.message;

                message.style.color = "red";
            }
        }
    );
}
// ==========================================
// LOGIN
// ==========================================

const loginForm =
    document.getElementById("loginForm");


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const email =
                document.getElementById("loginEmail")
                .value
                .trim();


            const password =
                document.getElementById("loginPassword")
                .value;


            const message =
                document.getElementById("loginMessage");


            try {

                message.textContent =
                    "Logging in...";

                message.style.color =
                    "#667085";


                const result = await apiRequest(
                    "/auth/login",
                    "POST",
                    {
                        email: email,
                        password: password
                    }
                );


                // Store JWT
                localStorage.setItem(
                    "access_token",
                    result.access_token
                );


                // Store user information
                localStorage.setItem(
                    "user",
                    JSON.stringify(result.user)
                );


                message.textContent =
                    "Login successful!";

                message.style.color =
                    "green";


                // Redirect to dashboard
                setTimeout(function() {

                    window.location.href =
                        "dashboard.html";

                }, 800);


            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );


                message.textContent =
                    error.message;

                message.style.color =
                    "red";

            }

        }
    );

}