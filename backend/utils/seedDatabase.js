require('dotenv').config();
const mongoose = require('mongoose');
const { Assignment } = require('../models/Assignment');

const sampleAssignments = [
  {
    title: "Basic SELECT Query",
    description: "Easy",
    question: "Write a SQL query to select all columns from the 'employees' table. This is a fundamental SQL operation that retrieves all data from a table.",
    sampleTables: [
      {
        tableName: "employees",
        columns: [
          { columnName: "id", dataType: "INTEGER" },
          { columnName: "name", dataType: "TEXT" },
          { columnName: "department", dataType: "TEXT" },
          { columnName: "salary", dataType: "INTEGER" }
        ],
        rows: [
          { id: 1, name: "John Smith", department: "Engineering", salary: 75000 },
          { id: 2, name: "Sarah Johnson", department: "Marketing", salary: 65000 },
          { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000 },
          { id: 4, name: "Lisa Wilson", department: "HR", salary: 60000 },
          { id: 5, name: "Tom Brown", department: "Sales", salary: 70000 }
        ]
      }
    ],
    expectedOutput: {
      type: "table",
      value: [
        { id: 1, name: "John Smith", department: "Engineering", salary: 75000 },
        { id: 2, name: "Sarah Johnson", department: "Marketing", salary: 65000 },
        { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000 },
        { id: 4, name: "Lisa Wilson", department: "HR", salary: 60000 },
        { id: 5, name: "Tom Brown", department: "Sales", salary: 70000 }
      ]
    }
  },
  {
    title: "Filter with WHERE Clause",
    description: "Easy",
    question: "Find all employees in the 'Engineering' department. Use the WHERE clause to filter the results based on the department column.",
    sampleTables: [
      {
        tableName: "employees",
        columns: [
          { columnName: "id", dataType: "INTEGER" },
          { columnName: "name", dataType: "TEXT" },
          { columnName: "department", dataType: "TEXT" },
          { columnName: "salary", dataType: "INTEGER" }
        ],
        rows: [
          { id: 1, name: "John Smith", department: "Engineering", salary: 75000 },
          { id: 2, name: "Sarah Johnson", department: "Marketing", salary: 65000 },
          { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000 },
          { id: 4, name: "Lisa Wilson", department: "HR", salary: 60000 },
          { id: 5, name: "Tom Brown", department: "Sales", salary: 70000 }
        ]
      }
    ],
    expectedOutput: {
      type: "table",
      value: [
        { id: 1, name: "John Smith", department: "Engineering", salary: 75000 },
        { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000 }
      ]
    }
  },
  {
    title: "Count Employees by Department",
    description: "Medium",
    question: "Write a query to count the number of employees in each department. Use GROUP BY and COUNT functions to aggregate the data.",
    sampleTables: [
      {
        tableName: "employees",
        columns: [
          { columnName: "id", dataType: "INTEGER" },
          { columnName: "name", dataType: "TEXT" },
          { columnName: "department", dataType: "TEXT" },
          { columnName: "salary", dataType: "INTEGER" }
        ],
        rows: [
          { id: 1, name: "John Smith", department: "Engineering", salary: 75000 },
          { id: 2, name: "Sarah Johnson", department: "Marketing", salary: 65000 },
          { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000 },
          { id: 4, name: "Lisa Wilson", department: "HR", salary: 60000 },
          { id: 5, name: "Tom Brown", department: "Sales", salary: 70000 },
          { id: 6, name: "Anna Garcia", department: "Engineering", salary: 85000 },
          { id: 7, name: "Chris Lee", department: "Marketing", salary: 68000 }
        ]
      }
    ],
    expectedOutput: {
      type: "table",
      value: [
        { department: "Engineering", count: 3 },
        { department: "Marketing", count: 2 },
        { department: "HR", count: 1 },
        { department: "Sales", count: 1 }
      ]
    }
  },
  {
    title: "JOIN Tables - Orders and Customers",
    description: "Medium",
    question: "Write a query to join the 'orders' and 'customers' tables to show customer names along with their order details. Use INNER JOIN to combine the tables.",
    sampleTables: [
      {
        tableName: "customers",
        columns: [
          { columnName: "customer_id", dataType: "INTEGER" },
          { columnName: "name", dataType: "TEXT" },
          { columnName: "email", dataType: "TEXT" }
        ],
        rows: [
          { customer_id: 1, name: "Alice Cooper", email: "alice@email.com" },
          { customer_id: 2, name: "Bob Wilson", email: "bob@email.com" },
          { customer_id: 3, name: "Carol Davis", email: "carol@email.com" }
        ]
      },
      {
        tableName: "orders",
        columns: [
          { columnName: "order_id", dataType: "INTEGER" },
          { columnName: "customer_id", dataType: "INTEGER" },
          { columnName: "product", dataType: "TEXT" },
          { columnName: "amount", dataType: "DECIMAL" }
        ],
        rows: [
          { order_id: 101, customer_id: 1, product: "Laptop", amount: 999.99 },
          { order_id: 102, customer_id: 2, product: "Mouse", amount: 25.50 },
          { order_id: 103, customer_id: 1, product: "Keyboard", amount: 75.00 },
          { order_id: 104, customer_id: 3, product: "Monitor", amount: 299.99 }
        ]
      }
    ],
    expectedOutput: {
      type: "table",
      value: [
        { name: "Alice Cooper", product: "Laptop", amount: 999.99 },
        { name: "Bob Wilson", product: "Mouse", amount: 25.50 },
        { name: "Alice Cooper", product: "Keyboard", amount: 75.00 },
        { name: "Carol Davis", product: "Monitor", amount: 299.99 }
      ]
    }
  },
  {
    title: "Complex Aggregation with HAVING",
    description: "Hard",
    question: "Find departments with an average salary greater than $70,000. Use GROUP BY, AVG, and HAVING clauses. Also order the results by average salary in descending order.",
    sampleTables: [
      {
        tableName: "employees",
        columns: [
          { columnName: "id", dataType: "INTEGER" },
          { columnName: "name", dataType: "TEXT" },
          { columnName: "department", dataType: "TEXT" },
          { columnName: "salary", dataType: "INTEGER" },
          { columnName: "hire_date", dataType: "DATE" }
        ],
        rows: [
          { id: 1, name: "John Smith", department: "Engineering", salary: 75000, hire_date: "2020-01-15" },
          { id: 2, name: "Sarah Johnson", department: "Marketing", salary: 65000, hire_date: "2019-03-20" },
          { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000, hire_date: "2021-06-10" },
          { id: 4, name: "Lisa Wilson", department: "HR", salary: 60000, hire_date: "2018-11-05" },
          { id: 5, name: "Tom Brown", department: "Sales", salary: 70000, hire_date: "2020-08-12" },
          { id: 6, name: "Anna Garcia", department: "Engineering", salary: 95000, hire_date: "2022-02-28" },
          { id: 7, name: "Chris Lee", department: "Marketing", salary: 68000, hire_date: "2021-09-15" },
          { id: 8, name: "David Kim", department: "Engineering", salary: 88000, hire_date: "2020-12-03" },
          { id: 9, name: "Emma White", department: "Sales", salary: 72000, hire_date: "2019-07-22" }
        ]
      }
    ],
    expectedOutput: {
      type: "table",
      value: [
        { department: "Engineering", avg_salary: 84500 },
        { department: "Sales", avg_salary: 71000 }
      ]
    }
  },
  {
    title: "Subquery Challenge",
    description: "Hard",
    question: "Find all employees whose salary is above the average salary of their department. This requires using a correlated subquery to compare each employee's salary with their department's average.",
    sampleTables: [
      {
        tableName: "employees",
        columns: [
          { columnName: "id", dataType: "INTEGER" },
          { columnName: "name", dataType: "TEXT" },
          { columnName: "department", dataType: "TEXT" },
          { columnName: "salary", dataType: "INTEGER" }
        ],
        rows: [
          { id: 1, name: "John Smith", department: "Engineering", salary: 75000 },
          { id: 2, name: "Sarah Johnson", department: "Marketing", salary: 65000 },
          { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000 },
          { id: 4, name: "Lisa Wilson", department: "HR", salary: 60000 },
          { id: 5, name: "Tom Brown", department: "Sales", salary: 70000 },
          { id: 6, name: "Anna Garcia", department: "Engineering", salary: 95000 },
          { id: 7, name: "Chris Lee", department: "Marketing", salary: 68000 },
          { id: 8, name: "David Kim", department: "Engineering", salary: 88000 },
          { id: 9, name: "Emma White", department: "Sales", salary: 72000 },
          { id: 10, name: "Frank Miller", department: "HR", salary: 58000 }
        ]
      }
    ],
    expectedOutput: {
      type: "table",
      value: [
        { id: 3, name: "Mike Davis", department: "Engineering", salary: 80000 },
        { id: 6, name: "Anna Garcia", department: "Engineering", salary: 95000 },
        { id: 7, name: "Chris Lee", department: "Marketing", salary: 68000 },
        { id: 8, name: "David Kim", department: "Engineering", salary: 88000 },
        { id: 9, name: "Emma White", department: "Sales", salary: 72000 }
      ]
    }
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing assignments
    await Assignment.deleteMany({});
    console.log('Cleared existing assignments');

    // Insert sample assignments
    const insertedAssignments = await Assignment.insertMany(sampleAssignments);
    console.log(`Inserted ${insertedAssignments.length} sample assignments`);

    // Display inserted assignments
    insertedAssignments.forEach((assignment, index) => {
      console.log(`${index + 1}. ${assignment.title} (${assignment.description})`);
    });

    console.log('\n✅ Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the seeding script
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleAssignments };