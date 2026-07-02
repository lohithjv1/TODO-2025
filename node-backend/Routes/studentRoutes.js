const express=require("express");
const router=express.Router();
const protect=require("../Middleware/authMiddleware");

const {
    getStudents,
    addStudent,
    updateStudent,
    deleteStudent,
}=require("../Controllers/StudentController");


router.get("/:id",protect,getStudents);
router.post("/",protect,addStudent);
router.put("/:id",protect,updateStudent);
router.delete("/:id",protect,deleteStudent);

module.exports = router;