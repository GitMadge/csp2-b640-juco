//[SECTION] Dependencies and Modules
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../auth.js');
const { errorHandler } = require('../auth');

module.exports.registerUser = (req, res) => {

    if (!req.body.email.includes("@")) {
        return res.status(400).send({ error: 'Email invalid' });
    }

    else if (req.body.mobileNo.length !== 11) {
        return res.status(400).send({ error: 'Mobile number invalid' });
    }

    else if (req.body.password.length < 8) {
        return res.status(400).send({ error: 'Password must be atleast 8 characters' });
    }

    else {
        let newUser = new User({
            firstName : req.body.firstName,
            lastName : req.body.lastName,
            email : req.body.email,
            mobileNo : req.body.mobileNo,
            password : bcrypt.hashSync(req.body.password, 10)
        })

        return newUser.save()
        .then((result) => res.status(201).send({ message: 'Registered Successfully' }))
        .catch(error => errorHandler(error, req, res));
    }
        
};

module.exports.loginUser = (req, res) => {

    if(req.body.email.includes("@")) {

        return User.findOne({ email: req.body.email })
        .then(result => {

            if(result == null) {

                return res.status(404).send({ error: 'No Email Found' });

            } else {

                const isPasswordCorrect = bcrypt.compareSync(req.body.password, result.password);

                if(isPasswordCorrect) {
                    
                    return res.status(200).send({ access : auth.createAccessToken(result) });

                } else {
                    return res.status(401).send({ error: 'Email and password do not match' });
                }
            }
        })
        .catch(error => errorHandler(error, req, res));
    } else {
        res.status(400).send({ error: 'Invalid Email' });
    }
}

module.exports.getProfile = (req, res) => {

    return User.findById(req.user.id)
    .then(user => {
        if(!user){

            return res.status(404).send({ error: 'User not found' });

        } else {

            user.password = undefined;
            return res.status(200).send({ user: user });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

module.exports.updatePassword = (req, res) => {

    let updatedPassword = {
        password: bcrypt.hashSync(req.body.newPassword, 10)
    };

    return User.findByIdAndUpdate(req.user.id, updatedPassword)
    .then(user => {
        if(!user){

            return res.status(404).send({ error: 'User not found' });

        } else {

            return res.status(201).send({ message: 'Password reset successfully' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

module.exports.setAsAdmin = (req, res) => {

    let updateAdminField = {
        isAdmin: true
    };

    return User.findByIdAndUpdate(req.params.id, updateAdminField)
    .then(user => {
        if(!user){

            return res.status(404).send({ error: 'User not found' });

        } else {

            return res.status(200).send({ message: 'User updated as admin successfully' });
        }
    })
    .catch(error => res.status(500).send({ error: 'Failed in Find', details: error }));
};