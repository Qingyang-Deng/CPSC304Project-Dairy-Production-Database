-- DROP TABLE ExperimentalMaterial_DeliverTo;
-- DROP TABLE Lab2;
-- DROP TABLE Lab1;
-- DROP TABLE Made_from ;
-- DROP TABLE ConsumableDairyProduct_TransportTo_Contain;
-- DROP TABLE Order_Place_Make;
-- DROP TABLE Customer;
-- DROP TABLE Market;
-- DROP TABLE Product_Manufact3;
-- DROP TABLE Product_Manufact2;
-- DROP TABLE Product_Manufact1;
-- DROP TABLE Milk_Produce_IsSendTo2;
-- DROP TABLE Milk_Produce_IsSendTo1;
-- DROP TABLE DairyCattle_Raise3;
-- DROP TABLE DairyCattle_Raise2;
-- DROP TABLE DairyCattle_Raise1;
-- DROP TABLE Factory;
-- DROP TABLE Farm;
-- DROP View Avg_yield_each_cattle;

CREATE TABLE Farm (
    Location VARCHAR(100),
    Name VARCHAR(50),
    Owner VARCHAR(50) NOT NULL,
    FarmingMethod VARCHAR(50),
    PastureArea FLOAT,
    PRIMARY KEY (Location,Name),
    UNIQUE (Location, Owner)
);

CREATE TABLE Factory (
	Name VARCHAR(200),
	Location VARCHAR(200),
	Brand VARCHAR(200) NOT NULL,
	MilkSterilizationMethod VARCHAR(200),
	NumberOfMachine INTEGER,
	PRIMARY KEY (Name, Location),
	UNIQUE (Location, Brand)
);

CREATE TABLE DairyCattle_Raise1 (
	DateOfBirth DATE PRIMARY KEY,
	DateOfLastImmunization DATE
);

CREATE TABLE DairyCattle_Raise2 (
	Location VARCHAR(200),
	Name VARCHAR(200),
	Breed VARCHAR(200),
	PRIMARY KEY (Location, Name),
	FOREIGN KEY (Location, Name) REFERENCES Farm (Location, Name)
	ON DELETE CASCADE
);

CREATE TABLE DairyCattle_Raise3 (
	ID INTEGER PRIMARY KEY,
	DateOfBirth DATE,
	LastCalvingDate DATE,
	Location VARCHAR(200) NOT NULL,
	Name VARCHAR(200) NOT NULL,
	FOREIGN KEY (DateOfBirth) REFERENCES DairyCattle_Raise1(DateOfBirth)
	ON DELETE CASCADE,
	FOREIGN KEY (Location, Name) REFERENCES DairyCattle_Raise2 (Location, Name)
	ON DELETE CASCADE
);

CREATE TABLE Milk_Produce_IsSendTo1(
	CalciumContent FLOAT,
	ProteinContent FLOAT,
	PotassiumContent FLOAT,
	NutritionLevel CHAR(1),
	PRIMARY KEY (CalciumContent, ProteinContent, PotassiumContent)
);

CREATE TABLE Milk_Produce_IsSendTo2 (
	ID INTEGER,
	DateOfCollection DATE,
	CalciumContent FLOAT,
	ProteinContent FLOAT,
	PotassiumContent FLOAT,
	Name VARCHAR(200) NOT NULL,
	Location VARCHAR(200) NOT NULL,
	Yield FLOAT,
	PRIMARY KEY (ID, DateOfCollection),
	FOREIGN KEY (ID) REFERENCES DairyCattle_Raise3 (ID)
    	ON DELETE CASCADE,
   	FOREIGN KEY (CalciumContent, ProteinContent, PotassiumContent) REFERENCES 
    	Milk_Produce_IsSendTo1 (CalciumContent, ProteinContent, PotassiumContent)
    	ON DELETE CASCADE,
    	FOREIGN KEY (Name, Location) REFERENCES Factory (Name, Location)
	ON DELETE CASCADE
);

CREATE TABLE Product_Manufact1 (
	ProductionLineID INTEGER PRIMARY KEY,
	Type VARCHAR(200)
);

CREATE TABLE Product_Manufact2 (
	DateOfProduction DATE,
	ProductionLineID INTEGER,
	ExpiryDate DATE NOT NULL,
	PRIMARY KEY (DateOfProduction, ProductionLineID), 
	UNIQUE (ProductionLineID, ExpiryDate),
FOREIGN KEY (ProductionLineID) REFERENCES Product_Manufact1 (ProductionLineID)
ON DELETE CASCADE
);

CREATE TABLE Product_Manufact3 (
	ID INTEGER PRIMARY KEY,
	DateOfProduction DATE,
	ProductionLineID INTEGER,
	Name VARCHAR(200) NOT NULL,
	Location VARCHAR(200) NOT NULL,
FOREIGN KEY (DateOfProduction, ProductionLineID) REFERENCES Product_Manufact2 (DateOfProduction, ProductionLineID)
ON DELETE CASCADE,
FOREIGN KEY (Name, Location) REFERENCES Factory (Name, Location)
ON DELETE CASCADE
);

CREATE TABLE Market (
	BusinessNumber CHAR(9) PRIMARY KEY,
	Name VARCHAR (200) NOT NULL,
	Location VARCHAR (200) NOT NULL,
	ColdStorageAvailability CHAR(1),
CleanlinessScore INTEGER,
UNIQUE (Name, Location)
);

CREATE TABLE Customer(
    CustomerID Integer PRIMARY KEY,
    Name VARCHAR(50),
    CountryCode Char(3) NOT NULL,
    PhoneNumber Char(10) NOT NULL,
    Address VARCHAR(100),
    UNIQUE (CountryCode, PhoneNumber)
);

CREATE TABLE Order_Place_Make(
    OrderNumber Integer PRIMARY KEY,
    OrderStatus VARCHAR(50),
    AmountDue FLOAT,
    OrderDate DATE,
    CustomerID Integer NOT NULL,
    DairyProductSatisfactoryScore Integer,
    BusinessNumber Char(9) NOT NULL,
    FOREIGN KEY (BusinessNumber) REFERENCES Market ON DELETE CASCADE,
    FOREIGN KEY (CustomerID) REFERENCES Customer ON DELETE CASCADE
);

CREATE TABLE ConsumableDairyProduct_TransportTo_Contain (
	ID INTEGER PRIMARY KEY,
	BusinessNumber CHAR(9),
	OrderNumber INTEGER,
	FOREIGN KEY (ID) REFERENCES Product_Manufact3 (ID)
	ON DELETE CASCADE,
	FOREIGN KEY (BusinessNumber) REFERENCES Market (BusinessNumber)
	ON DELETE SET NULL,
	FOREIGN KEY (OrderNumber) REFERENCES Order_Place_Make (OrderNumber)
	ON DELETE SET NULL
);


CREATE TABLE Made_from (
    ID INTEGER,
    DateOfCollection DATE,
    ProductID INTEGER,
    PRIMARY KEY (ID,DateOfCollection,ProductID),
    FOREIGN KEY (ProductID) REFERENCES Product_Manufact3(ID) 
    ON DELETE CASCADE,
    FOREIGN KEY (DateOfCollection,ID) REFERENCES
    Milk_Produce_IsSendTo2(DateOfCollection,ID)
    ON DELETE CASCADE
);

CREATE TABLE Lab1 (
    Institute VARCHAR(100),
    ResponsiblePerson VARCHAR(50),
    Email VARCHAR(254),
    PRIMARY KEY (Institute, ResponsiblePerson)
);


CREATE TABLE Lab2 (
    Location VARCHAR(100),
    Name VARCHAR(50),
    Institute VARCHAR(100) NOT NULL,
    ResponsiblePerson VARCHAR(50),
    PRIMARY KEY (Location,Name),
    FOREIGN KEY (Institute,ResponsiblePerson) REFERENCES  Lab1(Institute,ResponsiblePerson)
    ON DELETE CASCADE,
Unique(Institute, Name)
);

CREATE TABLE ExperimentalMaterial_DeliverTo(
    ID INTEGER PRIMARY KEY,
    Location VARCHAR(100),
    Name VARCHAR(50),
    FOREIGN KEY (ID) REFERENCES Product_Manufact3(ID) 
    ON DELETE CASCADE,
    FOREIGN KEY (Location,Name) REFERENCES Lab2(Location,Name)
    ON DELETE SET NULL
);
CREATE view Avg_yield_each_cattle(ID, Avg_yield) AS
SELECT ID, avg(yield) AS Avg_yield
FROM Milk_Produce_IsSendTo2
GROUP BY ID;

INSERT
INTO Farm(Location, Name, Owner, FarmingMethod, PastureArea)
VALUES ('1234 W 5th Ave, Vancouver, BC W2E 5T7, Canada', 'A Farm', 'Anna White', 'Pasture-based', 1.00);
INSERT
INTO Farm(Location, Name, Owner, FarmingMethod, PastureArea)
VALUES ('1101 Moon River PI, North Vancouver, BC P8I 4B4, Canada', 'B Farm', 'Ben K', 'Pasture-based', 1.40);
INSERT
INTO Farm(Location, Name, Owner, FarmingMethod, PastureArea)
VALUES ('8760 Subway Rd, Richmond, BC V9T 4W1, Canada', 'C Farm', 'Chris Z', 'Free-stall', 0.00);
INSERT
INTO Farm(Location, Name, Owner, FarmingMethod, PastureArea)
VALUES ('9528 25 Hwy, Halton Hills, ON G9I 3L3, Canada', 'D Farm', 'Devia Y', 'Tie-stall', 0.00);
INSERT
INTO Farm(Location, Name, Owner, FarmingMethod, PastureArea)
VALUES ('1248 Range Road 232, Foothills County, AB T1S 4K6, Canada', 'E Farm', 'Ellen F', 'Tie-stall', 0.00);



INSERT
INTO Factory(Name, Location, Brand, MilkSterilizationMethod, NumberOfMachine)
VALUES ('Fraser Valley Dairy Processing Plant', '1421 Riverbend Road, Abbotsford, BC, V2S 7K6', 'Creamy Meadow', 'LTLT', 34);
INSERT
INTO Factory(Name, Location, Brand, MilkSterilizationMethod, NumberOfMachine)
VALUES ('Peace River Milk Processing Plant', '88 Prairie Lane, Peace River, AB, T8S 1Y2', 'Golden Pastures', 'LTLT', 50);
INSERT
INTO Factory(Name, Location, Brand, MilkSterilizationMethod, NumberOfMachine)
VALUES ('North Okanagan Creamery', '303 Meadowview Drive, Vernon, BC, V1T 9L3', 'Frosty Cow', 'HTST', 15);
INSERT
INTO Factory(Name, Location, Brand, MilkSterilizationMethod, NumberOfMachine)
VALUES ('Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5', 'Golden Pastures', 'LTLT', 10);
INSERT
INTO Factory(Name, Location, Brand, MilkSterilizationMethod, NumberOfMachine)
VALUES ('Silver Creek Dairy Production Facility', '1245 Farmstead Way, Truro, NS, B2N 5G4', 'DairyNest', 'UHT', 44);


INSERT
INTO DairyCattle_Raise1(DateOfBirth, DateOfLastImmunization)
VALUES (DATE '2021-01-01', DATE '2025-11-07');
INSERT
INTO DairyCattle_Raise1(DateOfBirth, DateOfLastImmunization)
VALUES (DATE '2022-06-12', DATE '2026-01-21');
INSERT
INTO DairyCattle_Raise1(DateOfBirth, DateOfLastImmunization)
VALUES (DATE '2020-12-20', DATE '2025-07-09');
INSERT
INTO DairyCattle_Raise1(DateOfBirth, DateOfLastImmunization)
VALUES (DATE '2020-09-21', DATE '2025-08-27');
INSERT
INTO DairyCattle_Raise1(DateOfBirth, DateOfLastImmunization)
VALUES (DATE '2023-01-31', DATE '2026-02-01');

INSERT
INTO DairyCattle_Raise2(Location, Name, Breed)
VALUES ('1234 W 5th Ave, Vancouver, BC W2E 5T7, Canada', 'A Farm', 'Holstein-Friesian');
INSERT
INTO DairyCattle_Raise2(Location, Name, Breed)
VALUES ('1101 Moon River PI, North Vancouver, BC P8I 4B4, Canada', 'B Farm', 'Ayrshire');
INSERT
INTO DairyCattle_Raise2(Location, Name, Breed)
VALUES ('8760 Subway Rd, Richmond, BC V9T 4W1, Canada', 'C Farm', 'Jersey');
INSERT
INTO DairyCattle_Raise2(Location, Name, Breed)
VALUES ('9528 25 Hwy, Halton Hills, ON G9I 3L3, Canada', 'D Farm', 'Holstein-Friesian');
INSERT
INTO DairyCattle_Raise2(Location, Name, Breed)
VALUES ('1248 Range Road 232, Foothills County, AB T1S 4K6, Canada', 'E Farm', 'Holstein-Friesian');

INSERT
INTO DairyCattle_Raise3(ID, DateOfBirth, LastCalvingDate, Location, Name)
VALUES (1, DATE '2021-01-01', DATE '2025-01-04', '1234 W 5th Ave, Vancouver, BC W2E 5T7, Canada', 'A Farm');
INSERT
INTO DairyCattle_Raise3(ID, DateOfBirth, LastCalvingDate, Location, Name)
VALUES (5, DATE '2022-06-12', DATE '2025-11-13', '1101 Moon River PI, North Vancouver, BC P8I 4B4, Canada', 'B Farm');
INSERT
INTO DairyCattle_Raise3(ID, DateOfBirth, LastCalvingDate, Location, Name)
VALUES (3, DATE '2020-12-20', DATE '2025-05-15', '8760 Subway Rd, Richmond, BC V9T 4W1, Canada', 'C Farm');
INSERT
INTO DairyCattle_Raise3(ID, DateOfBirth, LastCalvingDate, Location, Name)
VALUES (7, DATE '2020-09-21', DATE '2025-03-09', '9528 25 Hwy, Halton Hills, ON G9I 3L3, Canada', 'D Farm');
INSERT
INTO DairyCattle_Raise3(ID, DateOfBirth, LastCalvingDate, Location, Name)
VALUES (8, DATE '2023-01-31', DATE '2025-12-11', '1248 Range Road 232, Foothills County, AB T1S 4K6, Canada', 'E Farm');


INSERT
INTO Milk_Produce_IsSendTo1(CalciumContent, ProteinContent, PotassiumContent, NutritionLevel)
VALUES (1.12, 30.10, 1.51, 3);
INSERT
INTO Milk_Produce_IsSendTo1(CalciumContent, ProteinContent, PotassiumContent, NutritionLevel)
VALUES (1.21, 34.74, 1.55, 5);
INSERT
INTO Milk_Produce_IsSendTo1(CalciumContent, ProteinContent, PotassiumContent, NutritionLevel)
VALUES (1.17, 32.10, 1.52, 4);
INSERT
INTO Milk_Produce_IsSendTo1(CalciumContent, ProteinContent, PotassiumContent, NutritionLevel)
VALUES (1.08, 27.91, 1.40, 1);
INSERT
INTO Milk_Produce_IsSendTo1(CalciumContent, ProteinContent, PotassiumContent, NutritionLevel)
VALUES (1.10, 29.81, 1.45, 2);
INSERT
INTO Milk_Produce_IsSendTo1(CalciumContent, ProteinContent, PotassiumContent, NutritionLevel)
VALUES (1.05, 26.83, 1.39, 1);
INSERT
INTO Milk_Produce_IsSendTo1(CalciumContent, ProteinContent, PotassiumContent, NutritionLevel)
VALUES (1.11, 25.98, 1.43, 2);

INSERT
INTO Milk_Produce_IsSendTo2(ID, DateOfCollection, CalciumContent, ProteinContent, PotassiumContent, Name, Location, Yield)
VALUES (1, DATE '2025-01-05', 1.12, 30.10, 1.51,'Fraser Valley Dairy Processing Plant', '1421 Riverbend Road, Abbotsford, BC, V2S 7K6', 26.10);
INSERT
INTO Milk_Produce_IsSendTo2(ID, DateOfCollection, CalciumContent, ProteinContent, PotassiumContent, Name, Location, Yield)
VALUES (5, DATE '2025-12-21', 1.21, 34.74, 1.55, 'Peace River Milk Processing Plant', '88 Prairie Lane, Peace River, AB, T8S 1Y2', 25.51);
INSERT
INTO Milk_Produce_IsSendTo2(ID, DateOfCollection, CalciumContent, ProteinContent, PotassiumContent, Name, Location, Yield)
VALUES (3, DATE '2025-06-29', 1.17, 32.10, 1.52, 'Peace River Milk Processing Plant', '88 Prairie Lane, Peace River, AB, T8S 1Y2', 18.51);
INSERT
INTO Milk_Produce_IsSendTo2(ID, DateOfCollection, CalciumContent, ProteinContent, PotassiumContent, Name, Location, Yield)
VALUES (7, DATE '2025-05-23', 1.08, 27.91, 1.40, 'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5', 26.08);
INSERT
INTO Milk_Produce_IsSendTo2(ID, DateOfCollection, CalciumContent, ProteinContent, PotassiumContent, Name, Location, Yield)
VALUES (8, DATE '2026-01-31', 1.10, 29.81, 1.45, 'Silver Creek Dairy Production Facility', '1245 Farmstead Way, Truro, NS, B2N 5G4', 31.24);
INSERT
INTO Milk_Produce_IsSendTo2(ID, DateOfCollection, CalciumContent, ProteinContent, PotassiumContent, Name, Location, Yield)
VALUES (7, DATE '2025-05-21', 1.05, 26.83, 1.39, 'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5', 26.08);
INSERT
INTO Milk_Produce_IsSendTo2(ID, DateOfCollection, CalciumContent, ProteinContent, PotassiumContent, Name, Location, Yield)
VALUES (8, DATE '2026-01-29', 1.11, 25.98, 1.43, 'Silver Creek Dairy Production Facility', '1245 Farmstead Way, Truro, NS, B2N 5G4', 31.24);

INSERT
INTO Product_Manufact1(ProductionLineID, Type)
VALUES (10, 'Fluid milk');
INSERT
INTO Product_Manufact1(ProductionLineID, Type)
VALUES (11, 'Cream');
INSERT
INTO Product_Manufact1(ProductionLineID, Type)
VALUES (12, 'Butter');
INSERT
INTO Product_Manufact1(ProductionLineID, Type)
VALUES (4, 'Cheese');
INSERT
INTO Product_Manufact1(ProductionLineID, Type)
VALUES (8, 'Yogurt');

INSERT
INTO Product_Manufact2 (DateOfProduction, ProductionLineID, ExpiryDate)
VALUES(DATE '2025-01-06',10, DATE '2025-01-19');
INSERT
INTO Product_Manufact2 (DateOfProduction, ProductionLineID, ExpiryDate)
VALUES(DATE '2025-12-24',11, DATE '2025-12-31');
INSERT
INTO Product_Manufact2 (DateOfProduction, ProductionLineID, ExpiryDate)
VALUES(DATE '2025-07-05',12, DATE '2025-08-25');
INSERT
INTO Product_Manufact2 (DateOfProduction, ProductionLineID, ExpiryDate)
VALUES(DATE '2025-06-08',4, DATE '2025-08-24');
INSERT
INTO Product_Manufact2 (DateOfProduction, ProductionLineID, ExpiryDate)
VALUES(DATE '2026-02-10',8, DATE '2026-03-29');

INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(5, DATE '2025-01-06',10,'Fraser Valley Dairy Processing Plant', '1421 Riverbend Road, Abbotsford, BC, V2S 7K6');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(4, DATE '2025-12-24',11,'Peace River Milk Processing Plant', '88 Prairie Lane, Peace River, AB, T8S 1Y2');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(8, DATE '2025-07-05',12,'Peace River Milk Processing Plant', '88 Prairie Lane, Peace River, AB, T8S 1Y2');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(9, DATE '2025-06-08',4,'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(11, DATE '2026-02-10', 8, 'Silver Creek Dairy Production Facility', '1245 Farmstead Way, Truro, NS, B2N 5G4');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(15, DATE '2025-01-06',10,'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(16, DATE '2025-12-24',11,'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(17, DATE '2025-07-05',12,'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(18, DATE '2025-06-08',4,'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5');
INSERT
INTO Product_Manufact3(ID, DateOfProduction, ProductionLineID, Name, Location)
VALUES(19, DATE '2026-02-10', 8, 'Golden Plains Dairy Plant', '567 Country Road 12, Winkler, MB, R6W 1K5');



INSERT
INTO Market(BusinessNumber, Name, Location, ColdStorageAvailability, CleanlinessScore)
VALUES('104829375','TnT Supermarket', '179 Keefer Pl, Vancouver, BC', 'A',90);
INSERT
INTO Market(BusinessNumber, Name, Location, ColdStorageAvailability, CleanlinessScore)
VALUES('587193642','No Frills', '1688 W 4th Ave, Vancouver, BC', 'B',90);
INSERT
INTO Market(BusinessNumber, Name, Location, ColdStorageAvailability, CleanlinessScore)
VALUES('316759284','H Mart', '590 Robson St, Vancouver, BC', 'A',95);
INSERT
INTO Market(BusinessNumber, Name, Location, ColdStorageAvailability, CleanlinessScore)
VALUES('268439517','Whole Foods Market', '510 W 8th Ave, Vancouver, BC', 'C', 50);
INSERT
INTO Market(BusinessNumber, Name, Location, ColdStorageAvailability, CleanlinessScore)
VALUES('748205913','Safeway', '1611 Davie St, Vancouver, BC', 'B', 80);



INSERT
INTO Customer(CustomerID, Name, CountryCode, PhoneNumber, Address)
VALUES(1, 'Emily Chen', 'CAN', '6043214587', '1234 W Broadway, Vancouver BC');
INSERT
INTO Customer(CustomerID, Name, CountryCode, PhoneNumber, Address)
VALUES(2, 'David Wong', 'CAN', '7785931204', '4521 Kingsway, Burnaby BC');
INSERT
INTO Customer(CustomerID, Name, CountryCode, PhoneNumber, Address)
VALUES(3, 'Sophia Martinez', 'USA', '2067415932', '875 Pine St, Seattle WA');
INSERT
INTO Customer(CustomerID, Name, CountryCode, PhoneNumber, Address)
VALUES(4, 'Liam O''Connor', 'IRL', '3538712456', '22 Abbey Rd, Dublin');
INSERT
INTO Customer(CustomerID, Name, CountryCode, PhoneNumber, Address)
VALUES(5, 'Akira Tanaka', 'JPN', '9056743210', '18 Sakura St, Richmond BC');


INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1001, 'Pending', 45.75, DATE '2026-03-01', 5, 8, '104829375');
INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1002, 'Completed', 32.50, DATE '2026-03-02', 4, 9,'587193642');
INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1003, 'Shipped', 67.20, DATE '2026-03-03',3, 7,'316759284');
INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1004, 'Cancelled', 0.00, DATE '2026-03-04', 2, 0,'268439517');
INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1005, 'Completed', 120.99, DATE '2026-03-05',1,10,'748205913');
INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1006, 'Completed', 120.99, DATE '2026-03-05',1,70,'748205913');
INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1007, 'Completed', 120.99, DATE '2026-03-07',1,75,'104829375');
INSERT
INTO Order_Place_Make(OrderNumber, OrderStatus, AmountDue, OrderDate, CustomerID, DairyProductSatisfactoryScore, BusinessNumber)
VALUES(1008, 'Cancelled', 121.1, DATE '2026-03-01',1,59,'316759284');

INSERT
INTO ConsumableDairyProduct_TransportTo_Contain(ID, BusinessNumber, OrderNumber)
VALUES(5,'316759284',1001);
INSERT
INTO ConsumableDairyProduct_TransportTo_Contain(ID, BusinessNumber, OrderNumber)
VALUES(4,'748205913',1002);
INSERT
INTO ConsumableDairyProduct_TransportTo_Contain(ID, BusinessNumber, OrderNumber)
VALUES(8,'268439517',1003);
INSERT
INTO ConsumableDairyProduct_TransportTo_Contain(ID, BusinessNumber, OrderNumber)
VALUES(9,'104829375',1004);
INSERT
INTO ConsumableDairyProduct_TransportTo_Contain(ID, BusinessNumber, OrderNumber)
VALUES(11,'587193642',1005);

INSERT
INTO Made_from(ID, DateOfCollection, ProductID)
VALUES(1,DATE '2025-01-05',5);
INSERT
INTO Made_from(ID, DateOfCollection, ProductID)
VALUES(5,DATE '2025-12-21',4);
INSERT
INTO Made_from(ID, DateOfCollection, ProductID)
VALUES(3,DATE '2025-06-29',8);
INSERT
INTO Made_from(ID, DateOfCollection, ProductID)
VALUES(7, DATE '2025-05-23',9);
INSERT
INTO Made_from(ID, DateOfCollection, ProductID)
VALUES(8, DATE '2026-01-31',11);


INSERT
INTO Lab1(Institute, ResponsiblePerson, Email)
VALUES('University of British Columbia', 'Dr. Emily Chen', 'emily.chen@vbiolab.ca');
INSERT
INTO Lab1(Institute, ResponsiblePerson, Email)
VALUES('Simon Fraser University', 'Dr. David Wong', 'david.wong@pacres.org');
INSERT
INTO Lab1(Institute, ResponsiblePerson, Email)
VALUES('British Columbia Institute of Technology', 'Dr. Sophia Martinez', 'sophia.martinez@nglab.com');
INSERT
INTO Lab1(Institute, ResponsiblePerson, Email)
VALUES('University of Victoria', 'Dr. Liam O''Connor', 'liam.oconnor@coastmol.ca');
INSERT
INTO Lab1(Institute, ResponsiblePerson, Email)
VALUES('Vancouver Community College', 'Dr. Akira Tanaka', 'akira.tanaka@rlsci.ca');


INSERT 
INTO Lab2(Location, Name, Institute, ResponsiblePerson)
VALUES('456 Genome Rd, Vancouver, BC', 'Vancouver BioLab', 'University of British Columbia', 'Dr. Emily Chen');
INSERT
INTO Lab2(Location, Name, Institute, ResponsiblePerson)
VALUES('789 Science Ave, Burnaby, BC', 'Pacific Research Center', 'Simon Fraser University', 'Dr. David Wong');
INSERT
INTO Lab2(Location, Name, Institute, ResponsiblePerson)
VALUES('321 Molecular St, Richmond, BC', 'Northern Genomics Lab', 'British Columbia Institute of Technology', 'Dr. Sophia Martinez');
INSERT
INTO Lab2(Location, Name, Institute, ResponsiblePerson)
VALUES('654 Labview Blvd, Vancouver, BC', 'Coastal Molecular Lab', 'University of Victoria', 'Dr. Liam O''Connor');
INSERT
INTO Lab2(Location, Name, Institute, ResponsiblePerson)
VALUES('987 Life Sciences Dr, Surrey, BC', 'Richmond Life Sciences', 'Vancouver Community College', 'Dr. Akira Tanaka');

INSERT
INTO ExperimentalMaterial_DeliverTo(ID, Location, Name)
VALUES(5,'456 Genome Rd, Vancouver, BC', 'Vancouver BioLab');
INSERT
INTO ExperimentalMaterial_DeliverTo(ID, Location, Name)
VALUES(4,'789 Science Ave, Burnaby, BC', 'Pacific Research Center');
INSERT
INTO ExperimentalMaterial_DeliverTo(ID, Location, Name)
VALUES(8,'321 Molecular St, Richmond, BC', 'Northern Genomics Lab');
INSERT
INTO ExperimentalMaterial_DeliverTo(ID, Location, Name)
VALUES(9,'654 Labview Blvd, Vancouver, BC', 'Coastal Molecular Lab');
INSERT
INTO ExperimentalMaterial_DeliverTo(ID, Location, Name)
VALUES(11,'987 Life Sciences Dr, Surrey, BC', 'Richmond Life Sciences');

