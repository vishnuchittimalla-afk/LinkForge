const Url = require("../models/Url");
const isValidUrl = require('../utils/validateUrl');
const generateCode = require('../utils/generateCode');

const PORT = process.env.PORT ||3000;

const shortenUrl = async (req,res) =>{
    const { url } = req.body;
    
    if(!url){
        return res.status(400).json({
            error: "URL is required"
        });
    }

    if(!isValidUrl(url)){
        return res.status(400).json({
            error: "Please provide a valid HTTP or HTTPS URL"
        });
    }

    let shortCode;

    do{
        shortCode = generateCode();
    }while(await Url.exists({ shortCode }));

    
    const newUrl = await Url.create({
        originalUrl:url,
        shortCode:shortCode
    });


    res.status(201).json({
        originalUrl : newUrl.originalUrl,
        shortCode: newUrl.shortCode,
        shortUrl: `${process.env.BASE_URL}/${newUrl.shortCode}`
    });

}

const redirectUrl = async (req,res) =>{
    const { shortCode } = req.params;
    const url = await Url.findOne({shortCode});

    if(!url){
        return res.status(404).json({
            error:"Short URL not found"
        });
    }

    url.clicks +=1;

    await url.save();

    res.redirect(url.originalUrl);
};

const getUrlStats = async(req,res)=>{
    const { shortCode } = req.params;
    const url = await Url.findOne({shortCode});
    if(!url){
        return res.status(404).json({
            error:"Short UR not found"
        });
    }

    res.json({
        originalUrl:url.originalUrl,
        shortCode:url.shortCode,
        clicks:url.clicks,
        createdAt:url.createdAt,
        updatedAt:url.updatedAt
    });
};




module.exports = {
    shortenUrl,
    redirectUrl,
    getUrlStats
};

