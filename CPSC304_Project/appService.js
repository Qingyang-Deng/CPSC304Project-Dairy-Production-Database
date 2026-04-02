const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}

async function fetchDemotableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM DEMOTABLE');
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function displayOrderTable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Order_Place_Make');
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function initiateDemotable() {
    return await withOracleDB(async (connection) => {
        try {
            await connection.execute(`DROP TABLE DEMOTABLE`);
        } catch(err) {
            console.log('Table might not exist, proceeding to create...');
        }

        const result = await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
        return true;
    }).catch(() => {
        return false;
    });
}

async function insertPM2table(dop,prod,ed) {
    return await withOracleDB(async (connection) => {
        try {
             const result = await connection.execute(
            `INSERT
            INTO Product_Manufact2 (DateOfProduction, ProductionLineID, ExpiryDate) 
            VALUES (
                TO_DATE(:dop, 'YYYY-MM-DD'),
                :prod,
                TO_DATE(:ed, 'YYYY-MM-DD')
            )`,
            {dop:dop,prod:prod,ed:ed},
            { autoCommit: true }
        );
        //return result.rowsAffected && result.rowsAffected > 0;
        return {success: true};
        } catch(err) {
            console.error(err);

            if (err.errorNum == 2291) {
                return { success: false, error: "ProductionLineID does not exist" };
            }
            if (err.errorNum === 1) {
                // if (err.message.includes("PK_PRODUCT_MANUFACT2")) {
                //     return { success: false, error: "Primary key (DateOfProduction, ProductionLineID) already exists" };
                // } else if (err.message.includes("UK_PRODUCT_MANUFACT2")) {
                //     return { success: false, error: "Unique key (ProductionLineID, ExpiryDate) already exists" };
                // } else {
                //     return { success: false, error: "Unique constraint violated" };
                // }
                return { success: false, error: "Duplicate entry: primary key (DateOfProduction, ProductionLineID) or unique constraint (ProductionLineID, ExpiryDate) violated" };
            }

            return { success: false, error: "Database error"};
        }
    });
}

async function deleteFarm(l,n) {
    return await withOracleDB(async (connection) => {
        try {
            console.log("Deleting:", l, n);
            const result = await connection.execute(
                'DELETE FROM Farm WHERE Location = :l AND Name = :n',
                {l:l,n:n},
                { autoCommit: true }
            );

            if (result.rowsAffected===0) {
                return {success: false, error: "Farm not found."};
            }
            return {success: true};
        } catch(err) {
            console.error(err.message);
            return {success: false, error: "Database error"};
        }
    });
}
        // const result = await connection.execute(
        //     `INSERT
        //     INTO Product_Manufact2 (DateOfProduction, ProductionLineID, ExpiryDate) 
        //     VALUES (
        //         TO_DATE(:dop, 'YYYY-MM-DD'),
        //         :prod,
        //         TO_DATE(:ed, 'YYYY-MM-DD')
        //     )`,
        //     [dop,prod,ed],
        //     { autoCommit: true }
        // );

       // return result.rowsAffected && result.rowsAffected > 0;
    // }).catch(() => {
    //     return false;
//     });
// }

async function updateNameDemotable(oldName, newName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
            [newName, oldName],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function countDairyCattle() {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                `SELECT Location,Name,COUNT(ID)
                FROM DairyCattle_Raise3
                GROUP BY Location,Name`,
        );
        return result.rows;
        } catch(err){
            console.error(err);
            throw new Error("Database query failed.");
        }
    })
}
async function findBadMarket() {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                `SELECT BusinessNumber,AVG(DairyProductSatisfactoryScore)
                FROM Order_Place_Make
                GROUP BY BusinessNumber 
                HAVING AVG(DairyProductSatisfactoryScore) < 60`
            );
            return result.rows;
        } catch(err) {
            console.error(err);
            throw new Error("Database query failed.");
        }
    })
}

// async function updateOrderTable(values) {
//     const tupleKeyValue = values.tupleKey;
//     const newOrderStatusValue = values.newOrderStatus;
//     const newAmountDueValue = values.newAmountDue;
//     const newOrderDateValue = values.newOrderDate;
//     const newCustomerIDValue = values.newCustomerID;
//     const newDairyPorductSatisfactoryScoreValue = values.newDairyPorductSatisfactoryScore;
//     const newMarketBusinessNumberValue = values.newMarketBusinessNumber;
//     const response = [];

//     await withOracleDB(async (connection) => {
//         if (newOrderStatusValue) {
//             try {
//             const result = await connection.execute(
//                 `UPDATE Order_Place_Make
//                 SET OrderStatus=:newOrderStatusValue
//                 WHERE OrderNumber=:tupleKeyValue`,
//                 [newOrderStatusValue, tupleKeyValue],
//                 { autoCommit: true }
//             );
//             response.push({attribute: "OrderStatus",
//                             success: result.rowsAffected && result.rowsAffected > 0,
//                             error: ""
//                 });
//             } catch(err) {
//             response.push({attribute: "OrderStatus",
//                         success: false,
//                             error: err.message
//             });
//         }}});
//     await withOracleDB(async (connection) => {
//         if (newAmountDueValue) {
//             try {
//             const result = await connection.execute(
//                 `UPDATE Order_Place_Make
//                 SET AmountDue=:newAmountDueValue
//                 WHERE OrderNumber=:tupleKeyValue`,
//                 [newAmountDueValue, tupleKeyValue],
//                 { autoCommit: true }
//             );
//             response.push({attribute: "AmountDue",
//                             success: result.rowsAffected && result.rowsAffected > 0,
//                                error: ""
//                 });
//         } catch(err) {
//             response.push({attribute: "AmountDue",
//                         success: false,
//                             error: err.message
//             });
//         }}});
//     await withOracleDB(async (connection) => {       
//         if (newOrderDateValue) {
//            try {
//             const result = await connection.execute(
//                 `UPDATE Order_Place_Make
//                 SET OrderDate=:newOrderDateValue
//                 WHERE OrderNumber=:tupleKeyValue`,
//                 [newOrderDateValue, tupleKeyValue],
//                 { autoCommit: true }
//             );
//             response.push({attribute: "OrderDate",
//                             success: result.rowsAffected && result.rowsAffected > 0,
//                                error: ""
//                 });
//         } catch(err) {
//             response.push({attribute: "OrderDate",
//                         success: false,
//                             error: err.message
//             });
//         }
//     }});
//     await withOracleDB(async (connection) => {  
//         if (newCustomerIDValue) {
//             try {
//             const result = await connection.execute(
//                 `UPDATE Order_Place_Make
//                 SET CustomerID=:newCustomerIDValue
//                 WHERE OrderNumber=:tupleKeyValue`,
//                 [newCustomerIDValue, tupleKeyValue],
//                 { autoCommit: true }
//             );
//             response.push({attribute: "CustomerID",
//                             success: result.rowsAffected && result.rowsAffected > 0,
//                                error: ""
//                 });
//             } catch(err) {
//             response.push({attribute: "CustomerID",
//                             success: false,
//                             error: err.message
//             });
//         }}});
//     await withOracleDB(async (connection) => {
//         if (newDairyPorductSatisfactoryScoreValue) {
//             try {
//             const result = await connection.execute(
//                 `UPDATE Order_Place_Make
//                 SET DairyPorductSatisfactoryScore=:newDairyPorductSatisfactoryScoreValue
//                 WHERE OrderNumber=:tupleKeyValue`,
//                 [newDairyPorductSatisfactoryScoreValue, tupleKeyValue],
//                 { autoCommit: true }
//             );
//             response.push({attribute: "DairyPorductSatisfactoryScore",
//                         success: result.rowsAffected && result.rowsAffected > 0,
//                                error: ""
//                 });
//             } catch(err) {
//             response.push({attribute: "DairyPorductSatisfactoryScore",
//                             success: false,
//                             error: err.message
//             });
//         }}});
//     await withOracleDB(async (connection) => {
//         if (newMarketBusinessNumberValue) {
//             try {
//             const result = await connection.execute(
//                 `UPDATE Order_Place_Make
//                 SET BusinessNumber=:newMarketBusinessNumberValue
//                 WHERE OrderNumber=:tupleKeyValue`,
//                 [newMarketBusinessNumberValue, tupleKeyValue],
//                 { autoCommit: true }
//             );
//             response.push({attribute: "BusinessNumber",
//                                 success: result.rowsAffected && result.rowsAffected > 0,
//                                error: ""
//                 });
//             } catch(err) {
//             response.push({attribute: "BusinessNumber",
//                             success: false,
//                             error: err.message
//             });
//         }}});

//         return response;

// }

async function updateOrderTable(values) {
    const tupleKeyValue = values.tupleKey;
    const newOrderStatusValue = values.newOrderStatus;
    const newAmountDueValue = values.newAmountDue;
    const newOrderDateValue = values.newOrderDate;
    const newCustomerIDValue = values.newCustomerID;
    const newDairyProductSatisfactoryScoreValue = values.newDairyPorductSatisfactoryScore;
    const newMarketBusinessNumberValue = values.newMarketBusinessNumber;
    const response = [];

    if (newOrderStatusValue) {
        response.push(await updateOrderHelper(tupleKeyValue, "OrderStatus", newOrderStatusValue));
    }
    if (newAmountDueValue) {
        response.push(await updateOrderHelper(tupleKeyValue, "AmountDue", newAmountDueValue));
    }
    if (newOrderDateValue) {
        response.push(await updateOrderHelper(tupleKeyValue, "OrderDate", newOrderDateValue));
    }
    if (newCustomerIDValue) {
        response.push(await updateOrderHelper(tupleKeyValue, "CustomerID", newCustomerIDValue));
    }
    if (newDairyProductSatisfactoryScoreValue) {
        response.push(await updateOrderHelper(tupleKeyValue, "DairyProductSatisfactoryScore", newDairyProductSatisfactoryScoreValue));
    }
    if (newMarketBusinessNumberValue) {
        response.push(await updateOrderHelper(tupleKeyValue, "BusinessNumber", newMarketBusinessNumberValue));
    }

    return response;

}

async function updateOrderHelper(key, attriName, newValue) {
    let result;
    let affectedRows;
    let error;
    let response = {};
    await withOracleDB(async (connection) => {
            try {
                if(attriName=="OrderDate") {
                    result = await connection.execute(
                        `UPDATE Order_Place_Make
                        SET ${attriName}=TO_DATE(:newValue, 'YYYY-MM-DD')
                        WHERE OrderNumber=:key`,
                        [newValue, key],
                        { autoCommit: true }
                    );
                } else {
                    result = await connection.execute(
                        `UPDATE Order_Place_Make
                        SET ${attriName}=:newValue
                        WHERE OrderNumber=:key`,
                        [newValue, key],
                        { autoCommit: true }
                    );
                }
            affectedRows=result.rowsAffected;
            error="";
            } catch(err) {
            affectedRows=0;
            error=err.errorNum;
            }
        });

    if(affectedRows===0) {
        if(!error) {
            response={
                attribute: attriName,
                success: false,
                error: String(attriName) + " can not be updated because the order does not exist"
            };
        } else {
            if (error===2291) {
                response={
                    attribute: attriName,
                    success: false,
                    error: String(attriName) + " can not be updated because the referenced " + String(attriName) + " does not exist"
                };
            } else {
                response={
                    attribute: attriName,
                    success: false,
                    error: "error in updating " + String(attriName)
                };
            }
        }
    } else {
        response={
            attribute: attriName,
            success: true,
            error: ""
        };
    }
    
    return response;
    
}

async function showHighAvgYieldCattle() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT ID, avg(yield) FROM Milk_Produce_IsSendTo2 GROUP BY ID HAVING avg(yield) >= (SELECT avg(Avg_yield) FROM Avg_yield_each_cattle)');
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function countDemotable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT Count(*) FROM DEMOTABLE');
        return result.rows[0][0];
    }).catch(() => {
        return -1;
    });
}
function buildQuery(conditions){
    let query = `SELECT * FROM Factory `;
    if (!conditions || conditions.length === 0) {
        return query;
    }

    query += `WHERE `;
    const clause=[]
    conditions.forEach((con,index) => {
        const attri = con.attri;
        const opr = con.opr;
        const val = con.value;

        if (index===0) {
            clause.push(`${attri} ${opr} '${val}'`);
        } else {
            const prevLogic = conditions[index-1].andor;
            clause.push(`${prevLogic} ${attri} ${opr} '${val}'`);
        }
    });
    query += clause.join(' ');
    console.log(query);
    return query;
}

async function selectFactory(body) {
    const conditions = body.conds;
    const query = buildQuery(conditions);
    return await withOracleDB(async (connection)=> {
        try {
            const result = await connection.execute(
                query
            );
            return result.rows;
        } catch(err) {
            console.error(err);
            throw new Error("Database query failed.")
        }
    })
}

async function projectMarketTable(attributesToProject) {
    const attrisToProject = attributesToProject.join(', ');

    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT ${attrisToProject} FROM Market`
        );
        return result;
    }).catch(() => {
        return {};
    });
}

async function joinLabs(lab1Attri, lab2Attri) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT l2.*, l1.Email FROM Lab1 l1, Lab2 l2 WHERE l1.${lab1Attri} = l2.${lab2Attri}`
        );
        return result;
    }).catch(() => {
        return {};
    });
}

async function showBrandsAllDairy() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `Select DISTINCT Brand 
            FROM Factory f1 
            WHERE NOT EXISTS (SELECT DISTINCT Type 
                                FROM Product_Manufact1 
                                MINUS 
                                SELECT DISTINCT pm1.Type 
                                FROM Product_Manufact1 pm1, Product_Manufact2 pm2, Product_Manufact3 pm3, Factory f2 
                                WHERE pm1.ProductionLineID = pm2.ProductionLineID AND 
                                pm2.ProductionLineID = pm3.ProductionLineID AND 
                                pm2.DateOfProduction = pm3.DateOfProduction AND 
                                f2.Name = pm3.Name AND 
                                f2.Location = pm3.Location AND 
                                f1.Brand = f2.Brand)`);
        return result.rows;
    }).catch(() => {
        return [];
    });
}

module.exports = {
    testOracleConnection,
    fetchDemotableFromDb,
    displayOrderTable,
    initiateDemotable, 
    insertPM2table, 
    updateNameDemotable, 
    updateOrderTable,
    projectMarketTable,
    joinLabs,
    showHighAvgYieldCattle,
    showBrandsAllDairy,
    countDemotable,
    deleteFarm,
    findBadMarket,
    countDairyCattle,
    selectFactory
};