// Part 1: ERD Diagram   
// in musicanaERD.png & musicanaERD.drawio

// Part2: Design a schema (Mapping) for the following ERD
// in ERDSchemaMapping.drawio

const express = require("express");
const mysql = require("mysql2/promise");
const app = express();
const PORT = 3000;
let db = undefined;
app.use(express.json());

async function connectToDb() {
    try {
        const connection = await mysql.createConnection({
            host: "localhost",
            user: "root",
            password: "",
        })
        await connection.query("CREATE DATABASE IF NOT EXISTS store");
        await connection.end();

        db = mysql.createPool({
            host: "localhost",
            user: "root",
            password: "",
            database: "store"
        });
        console.log("database connected")
        await createTables();
    }
    catch (error) {
        console.log(error);
    }
}

async function createTables() {
    try {
        const suppliers = `CREATE TABLE IF NOT EXISTS suppliers (
        supplierID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        supplierName VARCHAR(100) NOT NULL,
        contactNumber VARCHAR(20) NOT NULL
        )`
        const products = `CREATE TABLE IF NOT EXISTS products (
        productID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        productName VARCHAR(70),
        price DECIMAL(10,2) NOT NULL,
        stockQuantity INT NOT NULL,
        supplierID INT,
        FOREIGN KEY (supplierID) REFERENCES suppliers(supplierID)
        )`

        const sales = `CREATE TABLE IF NOT EXISTS sales (
        saleID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        productID INT,
        quantitySold INT NOT NULL,
        saleDate DATE NOT NULL,
        FOREIGN KEY (productID) REFERENCES products(productID)
        )`
        await db.query(suppliers);
        await db.query(products);
        await db.query(sales);
        console.log("tables created")
    }
    catch (error) {
        console.log("cannot create tables")
    }
}
app.post('/products', async (req, res) => {
    try {
        const { productName, price, stockQuantity, supplierID } = req.body;
        const query = `INSERT INTO products ( productName, price, stockQuantity, supplierID ) VALUES (?,?,?,?)`
        const [result] = await db.query(query, [
            productName,
            price,
            stockQuantity,
            supplierID
        ])
        res.status(201).json({ message: "Product added successfully" })
    }
    catch (error) {
        res.status(500).json({ message: "can't add product", error })
    }
})

app.get('/products', async (req, res) => {
    try {
        const query = `SELECT * FROM products`;
        const [result] = await db.query(query);

        res.status(200).json(result);
    }
    catch (error) {
        res.status(500).json({ message: "can't get products", error });
    }
});

app.get('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `SELECT * FROM products WHERE productID = ?`
        const [result] = await db.query(query, id)
        res.status(200).json(result)
    }
    catch (error) {
        res.status(500).json({ message: "can't find product" }, error)
    }
})

app.put('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { productName, price, stockQuantity, supplierID } = req.body;
        const query = `UPDATE products SET productName = ?, price = ?, stockQuantity = ?, supplierID = ? WHERE productID = ?`
        await db.query(query, [productName, price, stockQuantity, supplierID, id])
        res.status(200).json({ message: "Product updated successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't update", error });
    }
})

app.delete('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `DELETE FROM products WHERE productID = ?`
        await db.query(query, [id]);
        res.status(200).json({ message: "product deleted " })
    }
    catch (error) {
        res.status(500).json({ message: "can't delete product", error })
    }
})

app.post('/suppliers', async (req, res) => {
    try {
        const { supplierName, contactNumber } = req.body;
        const query = `INSERT INTO suppliers (supplierName, contactNumber) VALUES (?,?)`
        await db.query(query, [supplierName, contactNumber])
        res.status(201).json({ message: "Supplier added successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't add supplier", error })
    }
})

app.get('/suppliers', async (req, res) => {
    try {
        const query = `SELECT * FROM suppliers`;
        const [result] = await db.query(query);

        res.status(200).json(result);
    }
    catch (error) {
        res.status(500).json({ message: "can't get suppliers", error });
    }
});

app.put('/suppliers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { supplierName, contactNumber } = req.body;
        const query = `UPDATE suppliers SET supplierName = ?, contactNumber = ? WHERE supplierID = ?`
        await db.query(query, [
            supplierName,
            contactNumber,
            id
        ])
        res.status(200).json({ message: "Supplier updated successfully" })
    }
    catch (error) {
        res.status(500).json({ message: "can't update supplier", error });
    }
})

app.delete("/suppliers/:id", async (req, res) => {
    try {
        const { id } = req.params
        const query = ` DELETE FROM suppliers WHERE supplierID =?`
        await db.query(query, [id])
        res.status(200).json({ message: "Supplier deleted successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't delete supplier", error });
    }
})

app.post('/sales', async (req, res) => {
    try {
        const { productID, quantitySold, saleDate } = req.body;

        const query = `INSERT INTO sales (productID, quantitySold, saleDate) VALUES (?, ?, ?)`;

        await db.query(query, [productID, quantitySold, saleDate]);

        res.status(201).json({ message: "Sale added successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't add sale", error });
    }
});

app.get('/sales', async (req, res) => {
    try {
        const query = `SELECT * FROM sales`;
        const [result] = await db.query(query);
        res.status(200).json(result);
    }
    catch (error) {
        res.status(500).json({ message: "can't get sales", error });
    }
});

app.get('/sales/:productID', async (req, res) => {
    try {
        const { productID } = req.params;
        const query = `SELECT * FROM sales WHERE productID =?`
        const result = await db.query(query, [productID]);
        res.status(200).json(result);
    }
    catch (error) {
        res.status(500).json({ message: "can't find sales", error });
    }
})

app.post('/products/addCategory', async (req, res) => {
    try {
        const query = `ALTER TABLE products ADD category VARCHAR(100)`
        await db.query(query)
        res.status(200).json({ message: "Category column added successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't add Category", error });
    }
})

app.delete('/removeCategory', async (req, res) => {
    try {
        const query = `ALTER TABLE products DROP COLUMN category`
        await db.query(query)
        res.status(200).json({ message: "Category column removed successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't remove Category", error });
    }
})

app.put('/changeContactNumber', async (req, res) => {
    try {
        const query = `ALTER TABLE suppliers MODIFY contactNumber VARCHAR(15) NOT NULL`;
        await db.query(query);
        res.status(200).json({ message: "ContactNumber changed successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't change ContactNumber", error });
    }
});

app.put('/changeProductName', async (req, res) => {
    try {
        const query = `ALTER TABLE products MODIFY productName VARCHAR(70) NOT NULL`;
        await db.query(query);
        res.status(200).json({ message: "ProductName changed successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't change ProductName", error });
    }
});

app.post('/insertData', async (req, res) => {
    try {
        const supplierQuery = `INSERT INTO suppliers (supplierName, contactNumber) VALUES (?,?)`
        const [supplier] = await db.query(supplierQuery, ["FreshFoods", "01001234567"]);
        const supplierID = supplier.insertId;
        const productsQuery = `INSERT INTO products (productName, price, stockQuantity, supplierID) VALUES (?, ?, ?, ?)`;

        await db.query(productsQuery, ["Milk", 15.00, 50, supplierID]);
        await db.query(productsQuery, ["Bread", 10.00, 30, supplierID]);
        await db.query(productsQuery, ["Eggs", 20.00, 40, supplierID]);

        const salesQuery = `INSERT INTO sales (productID, quantitySold, saleDate) VALUES (?, ?, ?)`;
        await db.query(salesQuery, [1, 2, "2025-05-20"]);
        res.status(201).json({ message: "Data inserted successfully" });

    }
    catch (error) {
        res.status(500).json({ message: "can't insert data", error });
    }
})

app.put('/updateBreadPrice', async (req, res) => {
    try {
        const query = `UPDATE products SET price = ? WHERE productName = ?`;

        await db.query(query, [25.00, "Bread"]);

        res.status(200).json({ message: "Bread price updated successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "can't update Bread price", error });
    }
});

app.delete('/deleteEggs', async (req, res) => {
    try {
        const query = `DELETE FROM products WHERE productName = ?`;
        await db.query(query, ["Eggs"]);
        res.status(200).json({
            message: "Eggs deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "can't delete Eggs",
            error
        });
    }
});

app.get('/totalQuantitySold', async (req, res) => {
    try {
        const query = `
                SELECT products.productName, SUM(sales.quantitySold) AS totalSold
                FROM sales
                JOIN products ON sales.productID = products.productID
                GROUP BY products.productID, products.productName
            `;

        const [result] = await db.query(query);
        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            message: "can't get total quantity sold",
            error
        });
    }
});

app.get('/highestStock', async (req, res) => {
    try {
        const query = `
            SELECT * FROM products
            ORDER BY stockQuantity DESC
            LIMIT 1
        `;

        const [result] = await db.query(query);
        res.json(result);

    } catch (error) {
        res.status(500).json({ error });
    }
});

app.get('/suppliersStartingWithS', async (req, res) => {
    try {
        const query = `
            SELECT * FROM suppliers
            WHERE supplierName LIKE 'S%'
        `;
        const [result] = await db.query(query);
        res.json(result);

    } catch (error) {
        res.status(500).json({ error });
    }
});

app.get('/productsNeverSold', async (req, res) => {
    try {
        const query = `
            SELECT * FROM products
            WHERE productID NOT IN (
                SELECT productID FROM sales
            )
        `;

        const [result] = await db.query(query);
        res.json(result);

    } catch (error) {
        res.status(500).json({ error });
    }
});

app.get('/salesDetails', async (req, res) => {
    try {
        const query = `
            SELECT products.productName, sales.quantitySold, sales.saleDate
            FROM sales
            JOIN products ON sales.productID = products.productID
        `;

        const [result] = await db.query(query);
        res.json(result);

    } catch (error) {
        res.status(500).json({ error });
    }
});

app.post('/createStoreManager', async (req, res) => {
    try {
        const query = `
            CREATE USER 'store_manager'@'localhost'
            IDENTIFIED BY '12345'
        `;
        await db.query(query);

        const grantQuery = `
            GRANT SELECT, INSERT, UPDATE
            ON store.*
            TO 'store_manager'@'localhost'
        `;
        await db.query(grantQuery);

        res.status(200).json({ message: "User created successfully" });

    } catch (error) {
        res.status(500).json({ error });
    }
});

app.post('/revokeUpdate', async (req, res) => {
    try {
        const query = `
            REVOKE UPDATE
            ON store.*
            FROM 'store_manager'@'localhost'
        `;

        await db.query(query);

        res.status(200).json({ message: "UPDATE permission revoked successfully" });

    } catch (error) {
        res.status(500).json({ error });
    }
});

app.post('/grantDelete', async (req, res) => {
    try {
        const query = `
            GRANT DELETE
            ON store.sales
            TO 'store_manager'@'localhost'
        `;

        await db.query(query);

        res.status(200).json({ message: "DELETE permission granted successfully" });

    } catch (error) {
        res.status(500).json({ error });
    }
});







app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`)
})
connectToDb();