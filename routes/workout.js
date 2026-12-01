let express = require('express');
let router = express.Router();
let mongoose = require('mongoose');
const passport = require('passport');
let DB = require('../config/db');

// connect my router with my model
let Workout = require('../models/workout');
const workout = require('../models/workout');
function requireAuth(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.redirect('/login');
    }
    next();
}

// Every workout page and operation requires an authenticated session.
router.use(requireAuth);
/* Read Operation */
router.get('/', async (req, res, next) => {
    try {
        const workoutInformation = await Workout.find();
        res.render('workouts/list', {
            title: 'Workouts',
            displayName: req.user ? req.user.displayName : '',
            workoutInformation: workoutInformation
        })
    }
    catch (err) {
        console.log(err);
        res.render('workouts/list', {
            error: 'Error on Server'
        })
    }
})
/* Create Operation */
/* Get Operation */
router.get('/add', async (req, res, next) => {
    try {
        res.render('workouts/add', {
            title: 'Add Workout',
            displayName: req.user ? req.user.displayName : ''
        })
    }
    catch (err) {
        console.log(err);
        res.render('workouts/list', {
            error: 'Error on Server'
        })
    }
});
/* Post Operation */
router.post('/add', async (req, res, next) => {
    try {
        let newWorkout = Workout({
            "Excercise": req.body.Excercise,
            "Reps": req.body.Reps,
            "Sets": req.body.Sets,
            "Weight": req.body.Weight,
        });
        Workout.create(newWorkout).then(() => {
            res.redirect('/workout')
        })
    }
    catch (err) {
        console.log(err);
        res.render('workouts/list', {
            error: 'Error on Server'
        })
    }
});

/* Update Operation */
/* Get Operation */
router.get('/edit/:id', async (req, res, next) => {
    try {
        const id = req.params.id;
        const workoutToEdit = await workout.findById(id);
        res.render('workouts/edit', {
            title: 'Edit workout',
            displayName: req.user ? req.user.displayName : '',
            workout: workoutToEdit
        })
    }
    catch (err) {
        console.log(err);
        res.render('workouts/list', {
            error: 'Error on Server'
        })
    }
});
/* Post Operation */
router.post('/edit/:id', async (req, res, next) => {
    try {
        let id = req.params.id;
        let updatedWorkout = Workout({
            "_id": id,
            "Excercise": req.body.Excercise,
            "Reps": req.body.Reps,
            "Sets": req.body.Sets,
            "Weight": req.body.Weight,
        });
        workout.findByIdAndUpdate(id, updatedWorkout).then(() => {
            res.redirect('/workout')
        })
    }
    catch (err) {
        console.log(err);
        res.render('workouts/list', {
            error: 'Error on Server'
        })
    }
});

/* Delete Operation */
router.get('/delete/:id', async (req, res, next) => {
    try {
        let id = req.params.id;
        workout.deleteOne({ _id: id }).then(() => {
            res.redirect('/workout')
        })
    }
    catch (err) {
        console.log(err);
        res.render('workouts/list', {
            error: 'Error on Server'
        })
    }
});

module.exports = router;