//[SECTION] Dependencies and Modules
const Cart = require("../models/Cart");

const { errorHandler } = require('../auth');

//[SECTION] Retrieve user's cart
module.exports.getCart = (req, res) => {

    return Cart.findOne({ userId: req.user.id })
    .then(cart => {

        if(cart) {

            return res.status(200).send({ cart: cart });

        } else {

            return res.status(404).send({ error: 'Cart not found' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Add to cart
module.exports.addToCart = (req, res) => {

    return Cart.findOne({ userId: req.user.id })
    .then(cart => {

        // If the user has no cart yet, create a new one
        if(!cart) {

            cart = new Cart({
                userId: req.user.id,
                cartItems: [],
                totalPrice: 0
            });
        }

        // Check if the product is already in the cart
        let existingItem = cart.cartItems.find(item => item.productId.toString() === req.body.productId);

        if(existingItem) {

            // Product already in cart: add to its quantity and subtotal
            existingItem.quantity += req.body.quantity;
            existingItem.subtotal += req.body.subtotal;

        } else {

            // New product: add it to the cartItems array
            cart.cartItems.push({
                productId: req.body.productId,
                quantity: req.body.quantity,
                subtotal: req.body.subtotal
            });
        }

        // Recalculate the total price of all items
        let total = 0;
        cart.cartItems.forEach(item => {
            total += item.subtotal;
        });
        cart.totalPrice = total;

        return cart.save()
        .then(savedCart => res.status(200).send({
            message: 'Item added to cart successfully',
            cart: savedCart
        }))
        .catch(error => errorHandler(error, req, res));
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Change product quantities in cart
module.exports.updateCartQuantity = (req, res) => {

    return Cart.findOne({ userId: req.user.id })
    .then(cart => {

        if(!cart) {
            return res.status(404).send({ error: 'Cart not found' });
        }

        let item = cart.cartItems.find(item => item.productId.toString() === req.body.productId);

        if(!item) {
            return res.status(404).send({ error: 'Item not found in cart' });
        }

        // Get the price of one item from the current subtotal and quantity
        let price = item.subtotal / item.quantity;

        item.quantity = req.body.newQuantity;
        item.subtotal = price * req.body.newQuantity;

        // Recalculate the total price of all items
        let total = 0;
        cart.cartItems.forEach(item => {
            total += item.subtotal;
        });
        cart.totalPrice = total;

        return cart.save()
        .then(updatedCart => res.status(200).send({
            message: 'Item quantity updated successfully',
            updatedCart: updatedCart
        }))
        .catch(error => errorHandler(error, req, res));
    })
    .catch(error => errorHandler(error, req, res));
};