const shortenForm = document.getElementById("shortenForm");
const urlInput = document.getElementById("urlInput");

const result = document.getElementById("result");
const shortUrl = document.getElementById("shortUrl");

const copyButton = document.getElementById("copyButton");
const errorMessage = document.getElementById("errorMessage");

shortenForm.addEventListener("submit",async(event)=>{
    event.preventDefault();
    const url = urlInput.value;

    result.classList.add("hidden");
    errorMessage.classList.add("hidden");

    try{
        const response = await fetch("/api/shorten",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                url:url
            })
        });

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.error || "Something went wrong");
        }

        shortUrl.textContent = data.shortUrl;
        shortUrl.href=data.shortUrl;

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
