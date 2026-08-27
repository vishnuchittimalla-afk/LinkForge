const crypto = require("crypto");

const CHARACTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const CODE_LENGTH = 6;


function generateCode(){
    let code = "";
    for(let i=0;i<CODE_LENGTH;i++){
        const randomIndex = crypto.randomInt(CHARACTERS.length);
        code += CHARACTERS[randomIndex];
    }
    return code;
}




module.exports = generateCode;
