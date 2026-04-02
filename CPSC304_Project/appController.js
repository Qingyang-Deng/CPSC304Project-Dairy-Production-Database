const express = require('express');
const appService = require('./appService');

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

router.get('/demotable', async (req, res) => {
    const tableContent = await appService.fetchDemotableFromDb();
    res.json({data: tableContent});
});

router.get('/ordertable', async (req, res) => {
    const tableContent = await appService.displayOrderTable();
    res.json({data: tableContent});
});

router.post("/initiate-demotable", async (req, res) => {
    const initiateResult = await appService.initiateDemotable();
    if (initiateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/show-table", async (req,res) => {
    const {TableName} = req.body;
    console.log("req.body:", req.body);
    const data = await appService.showTable(TableName);
    res.json({data});
})

router.post("/insert-productManufact2table", async (req, res) => {
    const {DateOfProduction, ProductionLineID,ExpiryDate} = req.body;
    const insertResult = await appService.insertPM2table(DateOfProduction,ProductionLineID,ExpiryDate);
    if (insertResult.success) {
        res.json({ success: true });
    } else {
        res.status(500).json({ 
            success: false,
            message:insertResult.error
         });
    }
});

router.post('/delete-farm', async (req,res) => {
    const {Location,Name} = req.body;
    const deleteResult = await appService.deleteFarm(Location,Name);
    if (deleteResult.success) {
        res.json({success: true});
    } else {
        res.status(500).json({
            success: false,
            message: deleteResult.error
        });
    }
});

router.post("/update-order-table", async (req, res) => {
    const updateResult = await appService.updateOrderTable(req.body);
    res.json({response: updateResult});
});

router.post('/project-market-table', async (req, res) => {
    const { attributesToProject } = req.body;
    const responseData = await appService.projectMarketTable(attributesToProject);
    if (responseData && responseData.rows && responseData.metaData) {
        res.json({
            attris: responseData.metaData,
            content: responseData.rows, 
            error: responseData.error
        });
    } else {
        res.json({
            attriss: [],
            content: [],
            error: responseData.error
        });
    }
});

router.post("/select-on-factory", async(req,res) => {
    try {
        const data = await appService.selectFactory(req.body);
        res.json({success: true,data});
    } catch(err) {
        console.error("Error in router",err.message);
        res.status(500).json({success:false,message:err.message});
    }
})

router.post("/aggregate-dairy", async(req,res)=> {
    try {
        const data = await appService.countDairyCattle();
        res.json({success:true,data});
    } catch(err) {
        console.error("Error in router",err.message);
        res.status(500).json({success:false, message:err.message});
    }
})

router.post("/aggregate-order-place-make", async (req,res) => {
    try {
        const data = await appService.findBadMarket();
        res.json({success:true, data});
    } catch(err) {
        console.error("Error in router:", err.message);
        res.status(500).json({ success: false, message: err.message });
    }
})

router.post('/join-Lab1-And-Lab2', async (req, res) => {
    const { lab1Attri, lab2Attri } = req.body
    const responseData = await appService.joinLabs(lab1Attri, lab2Attri);
    if (responseData && responseData.rows && responseData.metaData) {
        res.json({
            attris: responseData.metaData,
            content: responseData.rows
        });
    } else {
        res.json({
            attriss: [],
            content: []
        });
    }
})

router.get('/show-high-avg-yield-cattle', async (req, res) => {
    const highAvgYieldCattle = await appService.showHighAvgYieldCattle();
    res.json({data: highAvgYieldCattle});
})

router.get('/show-brands-all-dairy', async (req, res) => {
    const brandsAllDairy = await appService.showBrandsAllDairy();
    res.json({data: brandsAllDairy});
})

router.get('/count-demotable', async (req, res) => {
    const tableCount = await appService.countDemotable();
    if (tableCount >= 0) {
        res.json({ 
            success: true,  
            count: tableCount
        });
    } else {
        res.status(500).json({ 
            success: false, 
            count: tableCount
        });
    }
});


module.exports = router;