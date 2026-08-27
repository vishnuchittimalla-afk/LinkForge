const errorHandler = (err,req,res,next)=>{
    console.log(err);

    if(err.code === 11000){
        return res.status(409).json({
            error:"A duplicate value was detected"
        });
    }

    res.status(500).json({
        error:"Internal server error"
    });

}

module.exports = errorHandler;

