import multer from "multer";
import fs from 'fs';
import path from 'path';


const uploadDir = "uploads/profile";


if(!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, {
        recursive: true
    })
}

// a.jpg
// b.png

const storage = multer.diskStorage({
    destination: (req, file, cb)=>{
        cb(null, uploadDir)
    },
    filename: (req, file, cb)=>{
        const extension = path.extname(file.originalname);

        const filename = `profile-${Date.now()}${extension}`
        
        cb(null, filename)
    }
})


// extesion
const fileFilter = (req, file, cb)=>{
    const allowedTypes = [".jpg", ".jpeg", ".png"];

    if(allowedTypes.includes(path.extname(file.originalname))){
        cb(null, true)
    }else{
        cb(new Error("Only jpg, jpeg and png images are allowed!"), false)
    }
}


const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})

export default upload;