//[SECTION] Dependencies and Modules
const Order = require("../models/Order");
const Cart = require("../models/Cart");

const { errorHandler } = require('../auth');

//[SECTION] Non-admin user checkout 
module.exports.checkout = (req, res) => {

	return Cart.findOne({ userId: req.user.id })
	.then(cart => {

		if(!cart) {
			return res.status(404).send({ error: 'Cart not found'});
		}

		if(cart.cartItems.length > 0) {

			let newOrder = new Order ({
				userId: req.user.id,
				productsOrdered: cart.cartItems,
				totalPrice: cart.totalPrice
			});

			return newOrder.save()
			.then(result => res.status(201).send({ message: 'Ordered Successfully'}))
			.catch(error => errorHandler(error, req, res));

		} else {

			return res.status(400).send({ error: 'No Items to Checkout'});
		}
	})
	.catch(error => errorHandler(error, req, res));
};

//[SECTION] Authenticated user's orders
module.exports.getMyOrders = (req, res) => {

	return Order.find({ userId: req.user.id })
	.then(orders => {

		if(orders.length > 0) {

			return res.status(200).send({ orders: orders })
		} else {

			return res.status(404).send({ error: 'No orders found' });
		}
	})
	.catch(error => errorHandler(error, req, res));
};

//[SECTION] Retrieve all orders (admin only) 
module.exports.getAllOrders = (req, res) => {

	return Order.find({})
    .then(orders => res.status(200).send({ orders: orders }))
    .catch(error => errorHandler(error, req, res));
};