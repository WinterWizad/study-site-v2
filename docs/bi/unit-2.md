---
source: "bi zip.zip"
entry: "unit 2.docx"
doc_title: "Business Intelligence – Unit 2: Data Warehousing"
converted: 2026-12-05
---
## Part A: Very Short Answer Questions

*10 × 1 = 10 Marks*

*The answers are slightly expanded so you can also use them if a question carries 2 marks.*

### Q1. Define Data Warehousing. (1 Mark)

Data Warehousing is the process of collecting, integrating and storing data from different sources in a centralized repository for reporting, analysis and decision-making.

### Q2. Who is known as the Father of Data Warehousing? (1 Mark)

Bill Inmon is widely known as the Father of Data Warehousing. He introduced the concept of a data warehouse as a subject-oriented, integrated, time-variant and non-volatile collection of data.

### Q3. What are the four characteristics of a Data Warehouse? (1 Mark)

#### The four main characteristics are

1. Subject-oriented
1. Integrated
1. Time-variant
1. Non-volatile

### Q4. What is ETL? (1 Mark)

ETL stands for Extract, Transform and Load. It is a process used to collect data from different sources, clean and convert it into a suitable format, and store it in a data warehouse.

### Q5. What is a Data Mart? (1 Mark)

A Data Mart is a smaller section of a data warehouse designed for a particular department or business area, such as sales, finance or marketing.

### Q6. Define Metadata. (1 Mark)

Metadata means data about data. It provides information about the source, structure, format, meaning and usage of data stored in a data warehouse.

### Q7. What is a Fact Table? (1 Mark)

A Fact Table is a central table in a data warehouse that stores measurable business information, such as sales amount, quantity, revenue and profit.

### Q8. What is a Dimension Table? (1 Mark)

A Dimension Table stores descriptive information related to business activities, such as customer details, product details, location and time.

### Q9. What is a Star Schema? (1 Mark)

A Star Schema is a data warehouse modeling technique in which a central fact table is directly connected to multiple dimension tables, forming a star-like structure.

### Q10. What is OLAP? (1 Mark)

OLAP stands for Online Analytical Processing. It is a technology used to analyze large amounts of multidimensional business data from different perspectives.

## Part B: Short Answer Questions

*6 × 3 = 18 Marks*

Each answer contains at least five points to give you enough material for a 3-mark question.

### Q11. Explain the four characteristics of a Data Warehouse. (3 Marks)

A Data Warehouse has four major characteristics introduced by Bill Inmon.

#### 1. Subject-Oriented

- Data is organized around major business subjects.
- It focuses on areas such as customers, products, sales and finance.

#### 2. Integrated

- Data is collected from different sources.
- It is converted into a consistent format.

#### 3. Time-Variant

- It stores historical data over a long period.
- It helps compare business performance across different time periods.

#### 4. Non-Volatile

- Stored data is generally not frequently changed or deleted.
- It is mainly used for reading and analysis.

Conclusion: These characteristics make a data warehouse useful for historical analysis and business decision-making.

### Q12. Differentiate between OLTP and OLAP. (3 Marks)

OLTP and OLAP are two important data processing technologies used in organizations.

| Basis | OLTP | OLAP |
| --- | --- | --- |
| Full form | Online Transaction Processing | Online Analytical Processing |
| Purpose | Manages daily business transactions. | Supports business analysis and decision-making. |
| Data | Mainly current and detailed data. | Historical and summarized data. |
| Operations | Insert, update and delete. | Query and analyze. |
| Users | Operational employees and customers. | Managers and analysts. |
| Example | Recording customer purchases. | Analyzing yearly sales trends. |

Conclusion: OLTP manages daily transactions, whereas OLAP analyzes business data for better decisions.

### Q13. Explain the three stages of the ETL process. (3 Marks)

ETL is an important process in data warehousing. It consists of three stages.

#### 1. Extraction

- Collects data from different sources.
- Sources may include databases, Excel files, ERP and CRM systems.

#### 2. Transformation

- Cleans incorrect and duplicate data.
- Converts data into a standard format.
- Validates and combines information from different sources.

#### 3. Loading

- Stores transformed data in the data warehouse.
- Can be performed through initial, full or incremental loading.

Conclusion: ETL ensures that accurate, clean and consistent data is available for business analysis.

### Q14. Differentiate between Data Warehouse and Data Mart. (3 Marks)

| Basis | Data Warehouse | Data Mart |
| --- | --- | --- |
| Meaning | Central repository of integrated business data. | Smaller repository for a specific business area. |
| Scope | Covers the entire organization. | Covers a particular department. |
| Size | Generally larger. | Generally smaller. |
| Data sources | Can combine data from many sources. | Usually contains data relevant to a particular subject or department. |
| Users | Organization-wide users. | Specific department users. |
| Example | Entire company's data warehouse. | Sales department data mart. |

Conclusion: A data warehouse serves the whole organization, whereas a data mart serves a specific department.

### Q15. Explain the importance of Metadata in Data Warehousing. (3 Marks)

Metadata means data about data. It describes the information stored in a data warehouse.

#### Its importance includes

1. Data Identification: Identifies the source and type of data.
1. Data Structure: Explains tables, columns, attributes and relationships.
1. Data Understanding: Helps users understand the meaning of stored information.
1. Data Management: Supports data organization and maintenance.
1. Data Tracking: Helps track where data comes from and how it is processed.
1. Data Quality: Supports consistency and proper data management.

Example: Metadata describes a sales table by providing its column names, data types and data source.

### Q16. Differentiate between Star Schema and Snowflake Schema. (3 Marks)

Star Schema and Snowflake Schema are two common data warehouse modeling techniques.

| Basis | Star Schema | Snowflake Schema |
| --- | --- | --- |
| Structure | Central fact table connected directly to dimension tables. | Dimension tables are divided into related sub-dimension tables. |
| Complexity | Simple structure. | More complex structure. |
| Normalization | Dimension tables are generally denormalized. | Dimension tables are normalized. |
| Redundancy | May contain more duplicate descriptive data. | Reduces data redundancy. |
| Query performance | Often faster for simpler analytical queries. | May require more joins. |
| Example | Product details stored in one dimension table. | Product and category details stored in separate related tables. |

Conclusion: Star Schema is simpler and easier to query, whereas Snowflake Schema provides more normalized data organization.

## Part C: Medium Answer Questions

*4 × 5 = 20 Marks*

### Q17. Explain the architecture of a Data Warehouse with a suitable diagram. (5 Marks)

#### Introduction

Data Warehouse Architecture refers to the structure and components used to collect, process, store and analyze data. It provides a systematic way to convert data from different sources into useful information.

![Q17. Explain the architecture of a Data Warehouse with a suitable diagram. (5 Marks)](assets/unit-2-figure-1.png)

#### Three Tiers of Data Warehouse Architecture

#### 1. Bottom Tier – Data Warehouse Server

- Collects data from different sources.
- ETL processes clean and integrate the data.
- Stores processed data in the data warehouse.

#### 2. Middle Tier – OLAP Server

- Provides multidimensional views of data.
- Performs analytical processing.
- Helps users perform complex business queries.

#### 3. Top Tier – Front-End Tools

- Provides an interface for accessing information.
- Includes reporting, dashboards and visualization tools.
- Helps managers understand business performance.

#### Conclusion

Three-tier architecture organizes data collection, storage, analysis and presentation into separate layers. It supports efficient data management and business decision-making.

### Q18. Explain the different types of Data Warehouse Architecture. (5 Marks)

Data Warehouse Architecture can be classified into three main types.

#### 1. Single-Tier Architecture

- Aims to minimize data storage and unnecessary duplication.
- Combines data processing and access in a simple structure.
- Provides limited separation between operational and analytical data.
- It is less common in large enterprise data warehouses.

#### 2. Two-Tier Architecture

- Separates the client application from the database server.
- Users access the data warehouse through client applications.
- Provides communication between client tools and the data warehouse.
- Suitable for relatively smaller systems.

#### 3. Three-Tier Architecture

- Consists of bottom, middle and top tiers.
- Bottom tier stores data in the warehouse.
- Middle tier performs analytical processing using OLAP.
- Top tier provides reporting and visualization tools.
- Widely used in data warehouse systems.

#### Conclusion

Different architectures are selected according to organizational requirements, size and complexity. Three-tier architecture provides a clear separation of storage, processing and presentation.

### Q19. Explain the different types of Data Models used in Data Warehousing. (5 Marks)

#### Introduction

Data Modeling is the process of organizing and representing data, its structure and relationships in a database or data warehouse.

#### The three main types of data models are

#### 1. Conceptual Data Model

- Provides a high-level view of business data.
- Identifies major entities and relationships.
- Focuses on business requirements.
- Does not include technical database details.

Example: Customer, Product and Sales entities.

#### 2. Logical Data Model

- Describes entities, attributes and relationships in detail.
- Defines primary keys and foreign keys.
- Shows how data is logically organized.
- Is independent of a specific database technology.

Example: Customer ID, Customer Name, Product ID and Sales ID.

#### 3. Physical Data Model

- Describes how data is actually stored in a database.
- Defines tables, columns and data types.
- Includes indexes and constraints.
- Depends on the selected database management system.

Example: Creating a Customer table with an integer primary key and a varchar name column.

#### Conclusion

Conceptual, logical and physical data models organize business data from a general business view to an actual database structure.

### Q20. Explain the advantages and disadvantages of Data Warehousing. (5 Marks)

#### Advantages

1. Better Decision-Making: Provides organized information for accurate business decisions.
1. Historical Analysis: Stores historical data to identify trends and patterns.
1. Data Integration: Combines data from different sources into one central location.
1. Improved Reporting: Makes report generation and data analysis easier.
1. Better Business Performance: Helps identify opportunities and improve organizational efficiency.

#### Disadvantages

1. High Cost: Requires investment in hardware, software and maintenance.
1. Complex Implementation: Designing and developing a data warehouse can be difficult.
1. Time-Consuming: Collecting, cleaning and loading data requires time.
1. Data Security Risks: Centralized business data requires strong security.
1. Maintenance Requirements: Regular updating and monitoring are necessary.

#### Conclusion

Data warehousing provides many benefits for business analysis, but organizations must consider its cost, complexity and security challenges.

## Part D: Long Answer Questions

*2 × 10 = 20 Marks*

### Q21. Define Data Warehousing. Explain its characteristics, components and importance in detail. (10 Marks)

#### Introduction

Data Warehousing is the process of collecting, integrating and storing data from different sources in a centralized repository for reporting, analysis and decision-making.

A Data Warehouse provides a single location where organizations can access historical and integrated data.

#### 1. Characteristics of Data Warehouse

#### A Data Warehouse has four major characteristics

##### a. Subject-Oriented

- Data is organized around major business subjects.
- It focuses on areas such as customers, products, sales and finance.
- It helps users analyze specific business areas.

##### b. Integrated

- Data is collected from multiple sources.
- Different formats and naming conventions are converted into a consistent format.
- It provides a unified view of business information.

##### c. Time-Variant

- It stores historical data over a long period.
- Each record is associated with a particular time.
- It helps analyze changes and business trends.

##### d. Non-Volatile

- Once data is loaded, it is generally not frequently changed or deleted.
- Users mainly perform reading and analytical operations.
- It maintains historical information for future analysis.

#### 2. Components of a Data Warehouse

1. Data Sources: Different sources such as databases, ERP, CRM and Excel files.
1. ETL Tools: Extract, clean, transform and load data.
1. Staging Area: Temporary storage where data is prepared before loading.
1. Data Warehouse Database: Central storage for integrated and historical data.
1. Metadata: Provides information about the structure, source and meaning of data.
1. Data Marts: Smaller sections of a data warehouse designed for specific departments.
1. Reporting and Analysis Tools: Tools used to generate reports, dashboards and analytical results.

#### 3. Importance of Data Warehousing

1. Improves Decision-Making: Provides accurate and organized information.
1. Supports Historical Analysis: Helps compare business performance over different periods.
1. Integrates Data: Combines information from multiple sources.
1. Improves Reporting: Makes report generation easier and faster.
1. Identifies Trends: Helps discover business patterns and opportunities.
1. Increases Efficiency: Reduces the effort required to collect information from different systems.

#### Example

A supermarket has different branches. Each branch stores its daily sales information separately. A data warehouse combines all branch data into one central repository. Management can analyze total sales, popular products, customer behavior and yearly performance.

#### Conclusion

Data Warehousing plays an important role in Business Intelligence by providing integrated, organized and historical data. It helps organizations improve reporting, analyze business performance and make effective decisions.

### Q22. Explain the ETL process in detail with a suitable diagram. (10 Marks)

#### Introduction

ETL stands for Extract, Transform and Load. It is a process used in data warehousing to collect data from different sources, clean and convert it into a consistent format, and store it in a data warehouse.

![Q22. Explain the ETL process in detail with a suitable diagram. (10 Marks)](assets/unit-2-figure-2.png)

Stages of ETL Process

#### 1. Extraction

Extraction is the first stage of the ETL process. In this stage, data is collected from different sources.

- Collects data from databases, Excel files, ERP and CRM systems.
- Identifies and retrieves required information.
- Data can be extracted from multiple sources.
- It may involve full or selective extraction.

Example: A supermarket collects sales data from its different branches.

#### 2. Transformation

Transformation is the second stage of the ETL process. In this stage, extracted data is cleaned and converted into a consistent format.

#### Main activities include

- Data Cleaning: Removes incorrect, duplicate and incomplete data.
- Data Formatting: Converts data into a standard format.
- Data Validation: Checks whether data is accurate and valid.
- Data Integration: Combines data from different sources.
- Data Conversion: Converts data into the required structure.
- Data Filtering: Selects only the required information.

Example: Different branches use different date formats. The transformation process converts them into one standard date format.

#### 3. Loading

Loading is the final stage of the ETL process. In this stage, transformed data is stored in the data warehouse.

#### Types of loading include

- Initial Loading: Loads data into the warehouse for the first time.
- Full Loading: Loads the complete dataset into the target system.
- Incremental Loading: Loads only new or changed data.

Example: After cleaning and transforming sales data, it is loaded into the company's central data warehouse.

Importance of ETL Process

1. Combines data from different sources.
1. Improves data quality and consistency.
1. Removes duplicate and incorrect data.
1. Makes data ready for analysis.
1. Supports accurate reporting and decision-making.
1. Reduces problems caused by different data formats.

#### Conclusion

ETL is an essential process in data warehousing. It ensures that data is collected, cleaned, transformed and stored properly. As a result, organizations can use reliable data for business analysis and decision-making.

## Additional Questions with Answers

These are the six remaining supplementary questions for Unit 2. The answers are written in simple, exam-oriented English.

### Q1. Explain the role and importance of a Staging Area in Data Warehousing. (5 Marks)

#### Introduction

A staging area is a temporary storage location where data is collected from different sources before it is processed and loaded into the data warehouse. It is mainly used during the ETL process.

#### Roles and Importance of a Staging Area

1. Temporary Storage: It stores data temporarily before loading it into the data warehouse.
1. Data Integration: It combines data collected from different sources, such as databases, files and applications.
1. Data Cleaning: It helps remove duplicate, incorrect and incomplete data.
1. Data Transformation: It converts data into a consistent format according to warehouse requirements.
1. Data Validation: It checks data quality and accuracy before loading.
1. Reduced Source System Load: It helps reduce the workload on operational databases during data processing.

![Roles and Importance of a Staging Area:](assets/unit-2-figure-3.png)

#### Conclusion

A staging area plays an important role in improving data quality, consistency and reliability before storing data in a data warehouse.

### Q2. Explain Fact Table and Dimension Table with an example. (5 Marks)

#### Introduction

Fact tables and dimension tables are the two main components of dimensional data modeling in a data warehouse. They help organize data for reporting and analysis.

#### 1. Fact Table

A fact table stores measurable numerical data related to business activities. It contains foreign keys that connect it to dimension tables.

#### Examples

- Total sales amount
- Quantity sold
- Profit
- Discount

#### 2. Dimension Table

A dimension table stores descriptive information that provides context to the data in a fact table.

#### Examples

- Customer name
- Product name
- Date
- Location

Example: Sales Data Warehouse

Fact Table: Sales

| Date ID | Product ID | Customer ID | Sales Amount |
| --- | --- | --- | --- |
| D01 | P01 | C01 | 5,000 |
| D02 | P02 | C02 | 3,000 |

Dimension Tables

Date Dimension

| Date ID | Date |
| --- | --- |
| D01 | 2026-01-01 |
| D02 | 2026-01-02 |

Product Dimension

| Product ID | Name |
| --- | --- |
| P01 | Laptop |
| P02 | Mouse |

Customer Dimension

| Customer ID | Name |
| --- | --- |
| C01 | Ram |
| C02 | Sita |

#### Differences between Fact Table and Dimension Table

| Fact Table | Dimension Table |
| --- | --- |
| Stores numerical measurements. | Stores descriptive information. |
| Contains foreign keys. | Contains primary keys. |
| Usually contains many records. | Usually contains fewer records. |
| Used for calculations and analysis. | Used for filtering and grouping. |
| Example: Sales amount. | Example: Product name. |

#### Conclusion

Fact tables store business measurements, whereas dimension tables provide descriptive details. Both are essential for effective data analysis and reporting.

### Q3. Explain the different types of OLAP (MOLAP, ROLAP and HOLAP). (5 Marks)

#### Introduction

OLAP stands for Online Analytical Processing. It is a technology used to analyze large amounts of business data from different perspectives. It supports complex queries and decision-making.

#### There are three major types of OLAP

#### 1. MOLAP (Multidimensional OLAP)

- Stores data in multidimensional cubes.
- Provides fast query processing.
- Suitable for complex analytical calculations.
- Requires data to be processed and stored in advance.
- Example: Analyzing monthly sales by product and region using a data cube.

#### 2. ROLAP (Relational OLAP)

- Stores data in relational databases.
- Uses SQL queries for data analysis.
- Can handle very large amounts of data.
- Query performance may be slower than MOLAP for some complex calculations.
- Example: Analyzing sales data stored in relational database tables.

#### 3. HOLAP (Hybrid OLAP)

- Combines the features of MOLAP and ROLAP.
- Stores summarized data in multidimensional cubes.
- Stores detailed data in relational databases.
- Provides a balance between query performance and storage capacity.
- Example: Viewing summarized yearly sales in a cube and detailed transactions in a database.

#### Differences between MOLAP, ROLAP and HOLAP

| Basis | MOLAP | ROLAP | HOLAP |
| --- | --- | --- | --- |
| Full form | Multidimensional OLAP | Relational OLAP | Hybrid OLAP |
| Storage | Multidimensional cubes | Relational tables | Both cubes and tables |
| Speed | Generally fast | Depends on database queries | Combines both approaches |
| Data handling | Often suitable for summarized datasets | Suitable for very large datasets | Handles summarized and detailed data |
| Main feature | Fast analysis | Scalability | Balanced approach |

#### Conclusion

MOLAP, ROLAP and HOLAP are important OLAP technologies. They help organizations analyze business data and make better decisions according to their requirements.

### Q4. Explain the different types of Data Marts. (5 Marks)

#### Introduction

A data mart is a smaller part of a data warehouse that focuses on a specific department or business function. It provides relevant information to a particular group of users.

#### There are three major types of data marts

#### 1. Dependent Data Mart

- It is created from an existing central data warehouse.
- It receives data from the main data warehouse.
- It provides consistent and reliable information.
- It reduces data duplication across departments.
- Example: A sales department data mart created from a company's central data warehouse.

#### 2. Independent Data Mart

- It is created separately without depending on a central data warehouse.
- It collects data directly from operational databases or other sources.
- It is generally faster and easier to develop for a specific department.
- It may create data inconsistency across departments.
- Example: A marketing department creating its own data mart from customer records.

#### 3. Hybrid Data Mart

- It combines dependent and independent data sources.
- It receives data from a central data warehouse as well as external or operational sources.
- It provides flexibility in data management.
- It supports different departmental requirements.
- Example: A finance data mart using central company data and external financial information.

#### Differences between Types of Data Marts

| Basis | Dependent | Independent | Hybrid |
| --- | --- | --- | --- |
| Data source | Central data warehouse | Direct data sources | Both sources |
| Dependency | Depends on warehouse | Independent of warehouse | Partially dependent |
| Data consistency | Generally high | May vary | Depends on integration |
| Development | Requires central warehouse | Can be developed separately | Requires integration |
| Example | Sales department mart | Marketing department mart | Finance department mart |

#### Conclusion

Dependent, independent and hybrid data marts help organizations organize data according to departmental requirements and improve decision-making.

### Q5. Differentiate between Data Warehouse and Database. (5 Marks)

#### Introduction

A database is an organized collection of data used to store and manage daily business transactions. A data warehouse is a centralized storage system used to analyze historical data and support decision-making.

#### Differences between Data Warehouse and Database

| Basis | Database | Data Warehouse |
| --- | --- | --- |
| Purpose | Manages daily transactions. | Supports business analysis and decision-making. |
| Data | Mainly current and operational data. | Mainly historical and integrated data. |
| Processing | Uses OLTP. | Uses OLAP. |
| Operations | Frequent insert, update and delete operations. | Mainly reading and analytical queries. |
| Users | Employees, customers and operational staff. | Managers, analysts and decision-makers. |
| Design | Usually designed for transaction processing. | Usually designed for analytical processing. |
| Data sources | Often one application or system. | Multiple sources of data. |
| Query type | Simple and frequent queries. | Complex and analytical queries. |

#### Example

- Database: A bank database stores daily deposits, withdrawals and customer account details.
- Data Warehouse: A bank data warehouse analyzes several years of transactions to identify customer trends and business performance.

#### Conclusion

A database is mainly used for daily transaction processing, whereas a data warehouse is used for historical data analysis and strategic decision-making. Both are important for business operations.

### Q6. Explain the different types of ETL Loading Techniques. (5 Marks)

#### Introduction

ETL stands for Extract, Transform and Load. Loading is the final stage of the ETL process in which transformed data is stored in the target data warehouse.

There are different techniques used to load data into a data warehouse.

#### 1. Full Loading

- Loads all available data from the source into the data warehouse.
- It may replace or recreate the existing target data, depending on the loading design.
- It is commonly used during the initial loading of a data warehouse.
- It can require more time and resources.
- Example: Loading all historical sales records into a newly created data warehouse.

#### 2. Incremental Loading

- Loads only new or changed records.
- It avoids processing the entire dataset repeatedly.
- It saves time and system resources.
- It is useful for regular warehouse updates.
- Example: Loading only yesterday's new sales transactions.

#### 3. Batch Loading

- Loads data in groups at scheduled intervals.
- It processes a collection of records together.
- It is suitable when real-time updates are not required.
- It can be scheduled daily, weekly or monthly.
- Example: Loading daily sales data every night.

#### 4. Real-Time Loading

- Loads data into the warehouse continuously or with very little delay.
- It helps provide up-to-date information.
- It is useful for businesses requiring immediate analysis.
- It may require more complex infrastructure.
- Example: Updating a dashboard with new banking transactions as they occur.

#### Differences between Loading Techniques

| Basis | Full Loading | Incremental Loading | Batch Loading | Real-Time Loading |
| --- | --- | --- | --- | --- |
| Data loaded | All selected data | Only new or changed data | Data in groups | Data continuously or frequently |
| Frequency | Initial or occasional | Regular updates | Scheduled intervals | Continuous or near-continuous |
| Speed | May take longer | Usually faster for small changes | Depends on batch size | Low data delay |
| Resource usage | Generally high | Generally lower | Depends on batch size | Requires continuous processing |
| Example | Initial warehouse setup | Daily new sales records | Nightly sales update | Live transaction updates |

#### Conclusion

Different ETL loading techniques are used according to business requirements. Full and incremental loading describe how much data is loaded, while batch and real-time loading describe when data is loaded.

## Important topics

Staging Area

Fact Table and Dimension Table

Types of OLAP

Types of Data Marts

Data Warehouse vs Database

ETL Loading Techniques
