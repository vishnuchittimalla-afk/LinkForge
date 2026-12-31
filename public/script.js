
// ==========================================
// 1. DOM ELEMENTS
// ==========================================

const shortenForm = document.getElementById("shortenForm");
const urlInput = document.getElementById("urlInput");

const result = document.getElementById("result");
const shortUrl = document.getElementById("shortUrl");

const copyButton = document.getElementById("copyButton");
const errorMessage = document.getElementById("errorMessage");

const customCodeInput = document.getElementById("customCode");
const expiresAtInput = document.getElementById("expiresAt");

const clicks = document.getElementById("clicks");
const createdAt = document.getElementById("createdAt");
const lastClickedAt = document.getElementById("lastClickedAt");
const refreshStats = document.getElementById("refreshStats");
const expiresAtDisplay = document.getElementById("expiresAtDisplay");

const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");
const logoutButton = document.getElementById("logoutButton");

const authStatus = document.getElementById("authStatus");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const registerEmail = document.getElementById("registerEmail");
const registerPassword = document.getElementById("registerPassword");

const myLinksSection = document.getElementById("myLinksSection");
const loadMyLinksButton = document.getElementById("loadMyLinks");
const myLinksList = document.getElementById("myLinksList");


// ==========================================
// 2. APPLICATION STATE
// ==========================================

let currentShortCode = null;
let isAuthenticated = false;

// Remove tokens left by the previous implementation.
localStorage.removeItem("token");


// ==========================================
// 3. UI HELPER FUNCTIONS
// ==========================================

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
}

function clearError() {
    errorMessage.textContent = "";
    errorMessage.classList.add("hidden");
}

function updateAuthUI() {
    showLogin.classList.toggle("hidden", isAuthenticated);
    showRegister.classList.toggle("hidden", isAuthenticated);

    logoutButton.classList.toggle("hidden", !isAuthenticated);
    myLinksSection.classList.toggle("hidden", !isAuthenticated);

    authStatus.textContent = isAuthenticated
        ? "You are logged in"
        : "You are not logged in";

    if (isAuthenticated) {
        loginForm.classList.add("hidden");
        registerForm.classList.add("hidden");
    } else {
        myLinksList.replaceChildren();
        result.classList.add("hidden");
        currentShortCode = null;
    }
}

function resetSession() {
    isAuthenticated = false;
    currentShortCode = null;

    updateAuthUI();
}


// ==========================================
// 4. CENTRALIZED API REQUEST HANDLER
// ==========================================

async function apiRequest(
    endpoint,
    options = {},
    requiresAuth = false
) {
    const response = await fetch(endpoint, {
        ...options,
        credentials: "same-origin"
    });

    if (response.status === 401 && requiresAuth) {
        resetSession();

        throw new Error(
            "Your session has expired. Please login again."
        );
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.error || `Request failed (${response.status})`
        );
    }

    return data;
}


// ==========================================
// 5. SESSION RESTORATION
// ==========================================

async function checkSession() {
    try {
        const response = await fetch("/api/auth/me", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (response.status === 401) {
            resetSession();
            return;
        }

        if (!response.ok) {
            throw new Error("Could not verify your session");
        }

        isAuthenticated = true;

        updateAuthUI();

        await loadMyLinks();

    } catch (error) {
        resetSession();
        showError(error.message);
    }
}


// ==========================================
// 6. AUTHENTICATION FORM CONTROLS
// ==========================================

showLogin.addEventListener("click", () => {
    clearError();

    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
});

showRegister.addEventListener("click", () => {
    clearError();

    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
});


// ==========================================
// 7. USER REGISTRATION
// ==========================================

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();

    const email = registerEmail.value.trim();
    const password = registerPassword.value;

    try {
        await apiRequest("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        authStatus.textContent =
            "Registration successful. Please login.";

        registerForm.reset();
        registerForm.classList.add("hidden");
        loginForm.classList.remove("hidden");

    } catch (error) {
        showError(error.message);
    }
});


// ==========================================
// 8. USER LOGIN
// ==========================================

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    try {
        await apiRequest("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        await checkSession();

        if (!isAuthenticated) {
            return;
        }

        loginForm.reset();
        loginForm.classList.add("hidden");

        authStatus.textContent = "Login successful";

    } catch (error) {
        showError(error.message);
    }
});


// ==========================================
// 9. USER LOGOUT
// ==========================================

logoutButton.addEventListener("click", async () => {
    clearError();

    try {
        await apiRequest("/api/auth/logout", {
            method: "POST"
        });

        resetSession();

        authStatus.textContent =
            "You have been logged out";

    } catch (error) {
        showError(error.message);
    }
});


// ==========================================
// 10. SAFE DOM RENDERING
// ==========================================

function createTextRow(label, value) {
    const paragraph = document.createElement("p");

    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;

    paragraph.appendChild(strong);

    paragraph.appendChild(
        document.createTextNode(String(value ?? ""))
    );

    return paragraph;
}

function createLinkElement(url) {
    const linkElement = document.createElement("div");
    linkElement.className = "my-link";

    linkElement.appendChild(
        createTextRow("Original URL", url.originalUrl)
    );

    const shortUrlParagraph = document.createElement("p");

    const shortUrlLabel = document.createElement("strong");
    shortUrlLabel.textContent = "Short URL: ";

    const anchor = document.createElement("a");

    anchor.href = `/${encodeURIComponent(url.shortCode)}`;
    anchor.textContent = `/${url.shortCode}`;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";

    shortUrlParagraph.appendChild(shortUrlLabel);
    shortUrlParagraph.appendChild(anchor);

    linkElement.appendChild(shortUrlParagraph);

    linkElement.appendChild(
        createTextRow("Clicks", url.clicks)
    );

    linkElement.appendChild(
        createTextRow(
            "Created",
            new Date(url.createdAt).toLocaleString()
        )
    );

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "delete-link";
    deleteButton.dataset.shortCode = url.shortCode;
    deleteButton.textContent = "Delete";

    linkElement.appendChild(deleteButton);

    return linkElement;
}


// ==========================================
// 11. LOAD USER'S LINKS
// ==========================================

async function loadMyLinks() {
    if (!isAuthenticated) {
        return;
    }

    try {
        const data = await apiRequest(
            "/api/urls",
            {},
            true
        );

        myLinksList.replaceChildren();

        if (data.urls.length === 0) {
            myLinksList.textContent =
                "You haven't created any links yet.";

            return;
        }

        data.urls.forEach((url) => {
            myLinksList.appendChild(
                createLinkElement(url)
            );
        });

    } catch (error) {
        showError(error.message);
    }
}

loadMyLinksButton.addEventListener("click", async () => {
    clearError();

    await loadMyLinks();
});


// ==========================================
// 12. DELETE SHORTENED LINK
// ==========================================

myLinksList.addEventListener("click", async (event) => {
    if (!event.target.classList.contains("delete-link")) {
        return;
    }

    if (!isAuthenticated) {
        return;
    }

    const shortCode = event.target.dataset.shortCode;

    const confirmed = confirm(
        "Are you sure you want to delete this link?"
    );

    if (!confirmed) {
        return;
    }

    clearError();

    try {
        await apiRequest(
            `/api/urls/${encodeURIComponent(shortCode)}`,
            {
                method: "DELETE"
            },
            true
        );

        if (currentShortCode === shortCode) {
            currentShortCode = null;
            result.classList.add("hidden");
        }

        await loadMyLinks();

    } catch (error) {
        showError(error.message);
    }
});


// ==========================================
// 13. LOAD LINK STATISTICS
// ==========================================

async function loadStats() {
    if (!currentShortCode || !isAuthenticated) {
        return;
    }

    try {
        const data = await apiRequest(
            `/api/urls/${encodeURIComponent(currentShortCode)}/stats`,
            {},
            true
        );

        clicks.textContent = data.clicks;

        createdAt.textContent =
            new Date(data.createdAt).toLocaleString();

        expiresAtDisplay.textContent = data.expiresAt
            ? new Date(data.expiresAt).toLocaleString()
            : "Never";

        lastClickedAt.textContent = data.lastClickedAt
            ? new Date(data.lastClickedAt).toLocaleString()
            : "Never";

    } catch (error) {
        showError(error.message);
    }
}


// ==========================================
// 14. SHORTEN URL
// ==========================================

shortenForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();

    if (!isAuthenticated) {
        showError("Please login to shorten a URL");
        return;
    }

    const url = urlInput.value.trim();
    const customCode = customCodeInput.value.trim();
    const expiresAt = expiresAtInput.value;

    result.classList.add("hidden");

    try {
        const data = await apiRequest(
            "/api/shorten",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    url,
                    customCode: customCode || undefined,
                    expiresAt: expiresAt || undefined
                })
            },
            true
        );

        const generatedUrl = new URL(
            data.shortUrl,
            window.location.origin
        );

        if (
            generatedUrl.protocol !== "http:" &&
            generatedUrl.protocol !== "https:"
        ) {
            throw new Error("Invalid shortened URL");
        }

        shortUrl.textContent = generatedUrl.href;
        shortUrl.href = generatedUrl.href;

        currentShortCode = data.shortCode;

        await loadStats();

        if (!isAuthenticated) {
            return;
        }

        result.classList.remove("hidden");

        await loadMyLinks();

    } catch (error) {
        showError(error.message);
    }
});


// ==========================================
// 15. COPY SHORTENED URL
// ==========================================

copyButton.addEventListener("click", async () => {
    clearError();

    try {
        await navigator.clipboard.writeText(
            shortUrl.textContent
        );

        copyButton.textContent = "Copied!";

        setTimeout(() => {
            copyButton.textContent = "Copy";
        }, 2000);

    } catch (error) {
        showError("Could not copy the shortened URL");
    }
});


// ==========================================
// 16. REFRESH STATISTICS
// ==========================================

refreshStats.addEventListener("click", async () => {
    clearError();

    await loadStats();
});


// ==========================================
// 17. APPLICATION INITIALIZATION
// ==========================================

updateAuthUI();
checkSession();
