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




let currentShortCode = null;

let token = localStorage.getItem("token");

function updateAuthUI(){
    if(token){
        showLogin.classList.add("hidden");
        showRegister.classList.add("hidden");

        logoutButton.classList.remove("hidden");

        authStatus.textContent = "You are logged in";
    }else{
        showLogin.classList.remove("hidden");
        showRegister.classList.remove("hidden");

        logoutButton.classList.add("hidden");

        authStatus.textContent = "You are not logged in";
    }
}

updateAuthUI();


showLogin.addEventListener("click", () => {
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
});

showRegister.addEventListener("click",()=>{
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
});

registerForm.addEventListener("submit", async (event) =>{
    event.preventDefault();

    const email = registerEmail.value.trim();
    const password = registerPassword.value;

    try{
        const response = await fetch("/api/auth/register",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },body:JSON.stringify({
                email,
                password
            })
        });
        const data = await response.json();

        if(!response.ok){
            throw new Error(data.error||"Registration failed");
        }

        authStatus.textContent = "Registration successful.Please Login.";

        registerForm.reset();
        registerForm.classList.add("hidden");
        loginForm.classList.remove("hidden");
    }
    catch(error){
        errorMessage.textContent = error.message;
        errorMessage.classList.remove("hidden");
    }
});

loginForm.addEventListener("submit",async(event)=>{
    event.preventDefault();

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    try{
        const response = await fetch("/api/auth/login",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                email,
                password
            })
        });

    const data = await response.json();
    if(!response.ok){
        throw new Error(data.error || "Login failed");
    }

    token = data.token;
    localStorage.setItem("token",token);
    
    loginForm.reset();
    loginForm.classList.add("hidden");

    updateAuthUI();
    authStatus.textContent="Login successful";
    }catch(error){
        errorMessage.textContent=error.message;
        errorMessage.classList.remove("hidden");
    }
});


logoutButton.addEventListener("click",()=>{
    token = null;
    localStorage.removeItem("token");
    currentShortCode = null;

    updateAuthUI();
    result.classList.add("hidden");
    authStatus.textContent = "You have been logged out";
});


async function loadStats(){
    if(!currentShortCode){
        return;
    }
    try{
        const response = await fetch(`/api/urls/${currentShortCode}/stats`,{
            headers:{
                "Authorization":`Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                token = null;
                localStorage.removeItem("token");
                 updateAuthUI();
            throw new Error(
            "Your session has expired. Please login again."
            );
        }
        throw new Error(
        data.error || "Could not load statistics"
        );
        }

        clicks.textContent = data.clicks;

        createdAt.textContent = new Date(data.createdAt).toLocaleString();

        expiresAtDisplay.textContent = data.expiresAt?new Date(data.expiresAt).toLocaleString():"Never";

        lastClickedAt.textContent =
            data.lastClickedAt
                ? new Date(data.lastClickedAt).toLocaleString()
                : "Never";
    }
    catch(error){
        errorMessage.textContent = error.message;
        errorMessage.classList.remove("hidden");
    }
}


shortenForm.addEventListener("submit",async(event)=>{
    event.preventDefault();
    if(!token){
        errorMessage.textContent = "Please login to shorten a URL";
        errorMessage.classList.remove("hidden");
        return;
    }

    
    const url = urlInput.value.trim();
    const customCode = customCodeInput.value.trim();
    const expiresAt = expiresAtInput.value;


    result.classList.add("hidden");
    errorMessage.classList.add("hidden");

    try{
        const response = await fetch("/api/shorten",{
            method:"POST",
            headers:{
                "Content-Type":"application/json",
                "Authorization": `Bearer ${token}`
            },
            body:JSON.stringify({
                url:url,
                customCode: customCode || undefined,
                expiresAt: expiresAt || undefined
            })
        });
   
        const data = await response.json();

        if(!response.ok){
            if(response.status===401){
                token = null;
                localStorage.removeItem("token");
                updateAuthUI();
                throw new Error("Your session has expired. Please login again");
            }
            throw new Error(data.error || "Something went wrong");
        }

        shortUrl.textContent = data.shortUrl;
        shortUrl.href=data.shortUrl;

        currentShortCode = data.shortCode;

        await loadStats();

        result.classList.remove("hidden");
    }
    catch(error){
        errorMessage.textContent = error.message;
        errorMessage.classList.remove("hidden");
    }
});


copyButton.addEventListener("click",async()=>{
    await navigator.clipboard.writeText(shortUrl.textContent);
    copyButton.textContent = "Copied!";

    setTimeout(()=>{
        copyButton.textContent="Copy";
    },2000);

});



refreshStats.addEventListener("click",async()=>{
    await loadStats();
});

