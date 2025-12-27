const mongoose = require('mongoose');
require('dotenv').config();
const Assignment = require('./models/Assignment');

const sampleAssignments = [
  {
    title: 'Find All Customers',
    description: 'A simple query to retrieve all customer records',
    difficulty: 'Easy',
    question: 'Write a SQL query to select all columns from the customers table.',
    requirements: [
      'Use SELECT statement',
      'Select all columns using *',
      'Query should return all rows'
    ],
    tableSchemas: [
      {
        tableName: 'customers',
        schema: 'id INT PRIMARY KEY, name VARCHAR(100), email VARCHAR(100), created_at DATE',
        sampleData: [
          { id: 1, name: 'John Doe', email: 'john@example.com', created_at: '2024-01-01' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', created_at: '2024-01-02' },
          { id: 3, name: 'Bob Johnson', email: 'bob@example.com', created_at: '2024-01-03' }
        ]
      }
    ],
    expectedColumns: ['id', 'name', 'email', 'created_at']
  },
  {
    title: 'Filter Customers by Date',
    description: 'Learn to use WHERE clause with date filtering',
    difficulty: 'Medium',
    question: 'Write a SQL query to find all customers who were created after January 1, 2024. Display their name and email.',
    requirements: [
      'Use SELECT with specific columns',
      'Use WHERE clause',
      'Filter by date condition'
    ],
    tableSchemas: [
      {
        tableName: 'customers',
        schema: 'id INT PRIMARY KEY, name VARCHAR(100), email VARCHAR(100), created_at DATE',
        sampleData: [
          { id: 1, name: 'John Doe', email: 'john@example.com', created_at: '2023-12-15' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', created_at: '2024-01-02' },
          { id: 3, name: 'Bob Johnson', email: 'bob@example.com', created_at: '2024-01-10' }
        ]
      }
    ],
    expectedColumns: ['name', 'email']
  },
  {
    title: 'Join Orders with Customers',
    description: 'Practice JOIN operations between multiple tables',
    difficulty: 'Hard',
    question: 'Write a SQL query to display order details along with customer names. Show order_id, customer name, order_date, and total_amount.',
    requirements: [
      'Use JOIN operation',
      'Join orders and customers tables',
      'Select specific columns from both tables'
    ],
    tableSchemas: [
      {
        tableName: 'customers',
        schema: 'id INT PRIMARY KEY, name VARCHAR(100), email VARCHAR(100)',
        sampleData: [
          { id: 1, name: 'John Doe', email: 'john@example.com' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
        ]
      },
      {
        tableName: 'orders',
        schema: 'order_id INT PRIMARY KEY, customer_id INT, order_date DATE, total_amount DECIMAL(10,2)',
        sampleData: [
          { order_id: 101, customer_id: 1, order_date: '2024-01-15', total_amount: 299.99 },
          { order_id: 102, customer_id: 2, order_date: '2024-01-16', total_amount: 149.50 },
          { order_id: 103, customer_id: 1, order_date: '2024-01-17', total_amount: 89.99 }
        ]
      }
    ],
    expectedColumns: ['order_id', 'name', 'order_date', 'total_amount']
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ciphersqlstudio');
    console.log('Connected to MongoDB');

    await Assignment.deleteMany({});
    console.log('Cleared existing assignments');

    const inserted = await Assignment.insertMany(sampleAssignments);
    console.log(`Inserted ${inserted.length} sample assignments`);

    console.log('\nNote: Run setup-postgres.sql in PostgreSQL to create tables.');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();

