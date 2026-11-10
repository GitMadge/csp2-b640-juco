//[SECTION] Dependencies and Modules
const Product = require("../models/Product");

const { errorHandler } = require('../auth');

//[SECTION] Create a product
module.exports.addProduct = (req, res) => {

    let newProduct = new Product({
        name : req.body.name,
        description : req.body.description,
        price : req.body.price
    });

    Product.findOne({ name: req.body.name })
    .then(existingProduct => {

        if(existingProduct) {
            return res.status(409).send({ error: "Product already exists" });
        } else {

            return newProduct.save()
            .then(result => res.status(201).send(result))
            .catch(error => errorHandler(error, req, res));
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Retrieve all products
module.exports.getAllProducts = (req, res) => {

    return Product.find({})
    .then(result => {

        if(result.length > 0) {

            return res.status(200).send(result);

        } else {

            return res.status(404).send({ error: 'No products found' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Retrieve all active products
module.exports.getAllActive = (req, res) => {

    return Product.find({ isActive: true })
    .then(result => {

        if(result.length > 0) {

            return res.status(200).send(result);

        } else {

            return res.status(404).send({ error: 'No active products found' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Retrieve a single product
module.exports.getProduct = (req, res) => {

    return Product.findById(req.params.productId)
    .then(product => {

        if(product) {

            return res.status(200).send(product);

        } else {

            return res.status(404).send({ error: 'Product not found' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Update product info
module.exports.updateProduct = (req, res) => {

    let updatedProduct = {
        name: req.body.name,
        description: req.body.description,
        price: req.body.price
    };

    return Product.findByIdAndUpdate(req.params.productId, updatedProduct)
    .then(product => {

        if(product) {

            return res.status(200).send({
                success: true,
                message: 'Product updated successfully'
            });

        } else {

            return res.status(404).send({ error: 'Product not found' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Archive a product
module.exports.archiveProduct = (req, res) => {

    let updateActiveField = {
        isActive: false
    };

    return Product.findByIdAndUpdate(req.params.productId, updateActiveField)
    .then(product => {

        if(product) {

            if(!product.isActive) {
                return res.status(200).send({
                    message: 'Product already archived',
                    archivedProduct: product
                });
            }

            return res.status(200).send({
                success: true,
                message: 'Product archived successfully'
            });

        } else {

            return res.status(404).send({ error: 'Product not found' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Activate a product
module.exports.activateProduct = (req, res) => {

    let updateActiveField = {
        isActive: true
    };

    return Product.findByIdAndUpdate(req.params.productId, updateActiveField)
    .then(product => {

        if(product) {

            if(product.isActive) {
                return res.status(200).send({
                    message: 'Product already active',
                    activateProduct: product
                });
            }

            return res.status(200).send({
                success: true,
                message: 'Product activated successfully'
            });

        } else {

            return res.status(404).send({ error: 'Product not found' });
        }
    })
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Search products by name
module.exports.searchByName = (req, res) => {

    return Product.find({ name: { $regex: req.body.name, $options: 'i' } })
    .then(products => res.status(200).send(products))
    .catch(error => errorHandler(error, req, res));
};

//[SECTION] Seach products by price range
module.exports.searchByPrice = (req,res) => {

    return Product.find({ price: { $gte: req.body.minPrice, $lte: req.body.maxPrice } })
    .then(products => res.status(200).send(products))
    .catch(error => errorHandler(error, req, res));
};