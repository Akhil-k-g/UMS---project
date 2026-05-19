const express = require("express")
const admin_route= express()
const multer= require('multer')
const path = require('path')
const cookieParser = require('cookie-parser')

admin_route.use(cookieParser())
admin_route.use(express.static("public"))
//for image post



const storage = multer.diskStorage({
   
    destination: function(req,file,cb){
        cb(null,path.join(__dirname,"../public/userImages"))
    },
    filename:function(req,file,cb){
        const name = Date.now()+'-'+file.originalname;
        cb(null,name);
    }
})

 const upload = multer({storage:storage})



admin_route.set("view engine",'ejs')
admin_route.set('views','./views/admin')

admin_route.use(express.json())
admin_route.use(express.urlencoded({extended:true}))

const adminControls = require ('../controllers/adminControls')

const auth = require('../middleware/adminauth')




admin_route.get('/',auth.isLogout,adminControls.loginLoad)

admin_route.post('/',adminControls.verifyLoad)

admin_route.get('/home',auth.isLogin,adminControls.loadDashboard)

admin_route.get('/logout',auth.isLogin,adminControls.logout)

admin_route.get('/forget',auth.isLogout,adminControls.forgetPage)

admin_route.post('/forget',adminControls.forgetVerify)

admin_route.get('/Reset',adminControls.resetPassword)

admin_route.post('/Reset',adminControls.resetsubmission)

admin_route.get('/Dashboard',auth.isLogin,adminControls.Dashboardpage)

admin_route.get('/new-user',auth.isLogin,adminControls.loadNewUser)

admin_route.post('/new-user',upload.single('image'),adminControls.addNewUser)

admin_route.get('/verify',adminControls.verifyUser)

admin_route.get('/edit-user',auth.isLogin,adminControls.editUserPage);

admin_route.post('/edit-user',adminControls.updatedUser)

admin_route.get('/delete-user',adminControls.deleteUser)


module.exports = admin_route;

// admin_route.use((req, res) => {
//     res.redirect('/admin');
// });