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


let currentShortCode = null;

async function loadStats(){
    if(!currentShortCode){
        return;
    }
    try{
        const response = await fetch(`/api/urls/${currentShortCode}/stats`);

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.error||"Could not load statistics");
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
    const url = urlInput.value.trim();
    const customCode = customCodeInput.value.trim();
    const expiresAt = expiresAtInput.value;


    result.classList.add("hidden");
    errorMessage.classList.add("hidden");

    try{
        const response = await fetch("/api/shorten",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                url:url,
                customCode: customCode || undefined,
                expiresAt: expiresAt || undefined
            })
        });

        const data = await response.json();

        if(!response.ok){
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

