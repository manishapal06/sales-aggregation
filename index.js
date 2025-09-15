const { MongoClient } = require('mongodb');

async function run() {
    const uri = "mongodb://127.0.0.1:27017"; // MongoDB connection string
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('salesDB');
        const sales = db.collection('sales');

        // 1. Insert the dataset
        await sales.deleteMany({}); // Clear existing data
        await sales.insertMany([
            { saleId: 1, product: "Laptop", category: "Electronics", amount: 800, date: "2024-01-10", region: "North" },
            { saleId: 2, product: "Mobile", category: "Electronics", amount: 500, date: "2024-02-15", region: "South" },
            { saleId: 3, product: "Shoes", category: "Fashion", amount: 200, date: "2024-01-20", region: "North" },
            { saleId: 4, product: "TV", category: "Electronics", amount: 1000, date: "2024-03-05", region: "West" },
            { saleId: 5, product: "T-shirt", category: "Fashion", amount: 50, date: "2024-02-25", region: "East" },
            { saleId: 6, product: "Headphones", category: "Electronics", amount: 150, date: "2024-04-01", region: "South" },
            { saleId: 7, product: "Watch", category: "Fashion", amount: 300, date: "2024-03-15", region: "North" },
            { saleId: 8, product: "Laptop", category: "Electronics", amount: 850, date: "2024-02-12", region: "West" },
            { saleId: 9, product: "Shoes", category: "Fashion", amount: 250, date: "2024-04-18", region: "South" }
        ]);

        // 2. Aggregation queries

        // 1. Total sales amount for each product category
        const totalSalesPerCategory = await sales.aggregate([
            { $group: { _id: "$category", totalAmount: { $sum: "$amount" } } }
        ]).toArray();

        console.log("Total Sales Per Category:", totalSalesPerCategory);

        // 2. Month-wise total sales amount
        const totalSalesPerMonth = await sales.aggregate([
            { $addFields: { month: { $substr: ["$date", 5, 2] } } },
            { $group: { _id: "$month", totalAmount: { $sum: "$amount" } } },
            { $sort: { _id: 1 } }
        ]).toArray();

        console.log("Total Sales Per Month:", totalSalesPerMonth);

        // 3. Highest-selling product (by revenue)
        const highestSellingProduct = await sales.aggregate([
            { $group: { _id: "$product", totalAmount: { $sum: "$amount" } } },
            { $sort: { totalAmount: -1 } },
            { $limit: 1 }
        ]).toArray();

        console.log("Highest Selling Product:", highestSellingProduct);

        // 4. Average sale amount across all transactions
        const averageSaleAmount = await sales.aggregate([
            { $group: { _id: null, avgAmount: { $avg: "$amount" } } }
        ]).toArray();

        console.log("Average Sale Amount:", averageSaleAmount);

        // 5. Number of sales made in each month
        const salesCountPerMonth = await sales.aggregate([
            { $addFields: { month: { $substr: ["$date", 5, 2] } } },
            { $group: { _id: "$month", count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]).toArray();

        console.log("Sales Count Per Month:", salesCountPerMonth);

        // 6. Total sales per region
        const totalSalesPerRegion = await sales.aggregate([
            { $group: { _id: "$region", totalAmount: { $sum: "$amount" } } }
        ]).toArray();

        console.log("Total Sales Per Region:", totalSalesPerRegion);

        // 7. Top 3 highest revenue-generating products
        const top3Products = await sales.aggregate([
            { $group: { _id: "$product", totalAmount: { $sum: "$amount" } } },
            { $sort: { totalAmount: -1 } },
            { $limit: 3 }
        ]).toArray();

        console.log("Top 3 Revenue-Generating Products:", top3Products);

        // 8. Total number of sales transactions per category
        const totalTransactionsPerCategory = await sales.aggregate([
            { $group: { _id: "$category", totalSales: { $sum: 1 } } }
        ]).toArray();

        console.log("Total Transactions Per Category:", totalTransactionsPerCategory);

        // 9. Average sales amount for each region
        const avgSalesPerRegion = await sales.aggregate([
            { $group: { _id: "$region", avgAmount: { $avg: "$amount" } } }
        ]).toArray();

        console.log("Average Sales Amount Per Region:", avgSalesPerRegion);

        // 10. Total sales for Electronics and Fashion categories separately
        const totalElectronicsFashion = await sales.aggregate([
            { $match: { category: { $in: ["Electronics", "Fashion"] } } },
            { $group: { _id: "$category", totalAmount: { $sum: "$amount" } } }
        ]).toArray();

        console.log("Total Sales for Electronics and Fashion:", totalElectronicsFashion);

    } finally {
        await client.close();
    }
}

run().catch(console.dir);
