const { default: mongoose, collection } = require("mongoose");

let workout = mongoose.Schema({
    Excercise: String,
    Reps: Number,
    Sets: Number,
    Weight: String,
},
{
    collection:"workout"
});
module.exports=mongoose.model('workout',workout);
