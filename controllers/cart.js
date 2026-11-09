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

//[SECTION] Remove product from cart
module.exports.removeFromCart = (req, res) => {

    return Cart.findOne({ userId: req.user.id })
    .then(cart => {

        if(!cart) {
            return res.status(404).send({ message: 'Cart not found' });
        }

        let itemIndex = cart.cartItems.findIndex(item => item.productId.toString() === req.params.productId);

        if(itemIndex === -1) {
            return res.status(404).send({ message: 'Item not found in cart' });
        }

        // Remove the item from the cartItems array
        cart.cartItems.splice(itemIndex, 1);

        // Update the totalPrice of the cart
        let total = 0;
        cart.cartItems.forEach(item => {
            total += item.subtotal;
        });
        cart.totalPrice = total;

        return cart.save()
        .then(updatedCart => res.status(200).send({
            message: 'Item removed from cart successfully',
            updatedCart: updatedCart
        }))
        .catch(error => errorHandler(error, req, res));
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Clear cart
module.exports.clearCart = (req, res) => {

    return Cart.findOne({ userId: req.user.id })
    .then(cart => {

        // If no cart document with the current user's id can be found
        if(!cart) {
            return res.status(404).send({ message: 'Cart not found' });
        }

        // Check if the cartItems array has at least 1 item
        if(cart.cartItems.length > 0) {

            // Remove all items in the cartItems array
            cart.cartItems = [];
            cart.totalPrice = 0;

            return cart.save()
            .then(updatedCart => res.status(200).send({
                message: 'Cart cleared successfully',
                cart: updatedCart
            }))
            .catch(error => errorHandler(error, req, res));

        } else {

            return res.status(200).send({ message: 'Cart is already empty' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};