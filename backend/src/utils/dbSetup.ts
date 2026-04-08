import { query } from '../config/database';

export const createTables = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS branches (
      branch_id SERIAL PRIMARY KEY,
      branch_name VARCHAR(100) NOT NULL,
      address VARCHAR(255) NOT NULL,
      city VARCHAR(50) NOT NULL,
      state VARCHAR(50) NOT NULL,
      ifsc_code VARCHAR(20) UNIQUE NOT NULL,
      contact_number VARCHAR(20) NOT NULL,
      manager_name VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS customers (
      customer_id SERIAL PRIMARY KEY,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      phone VARCHAR(15) NOT NULL,
      address VARCHAR(255) NOT NULL,
      city VARCHAR(50) NOT NULL,
      state VARCHAR(50) NOT NULL,
      pincode VARCHAR(10) NOT NULL,
      pan_card VARCHAR(20) UNIQUE NOT NULL,
      aadhar_number VARCHAR(20) UNIQUE NOT NULL,
      date_of_birth DATE NOT NULL,
      photo_url VARCHAR(255),
      signature_url VARCHAR(255),
      status VARCHAR(20) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS employees (
      employee_id SERIAL PRIMARY KEY,
      employee_code VARCHAR(20) UNIQUE NOT NULL,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(100) NOT NULL,
      phone VARCHAR(15) NOT NULL,
      role VARCHAR(20) NOT NULL,
      branch_id INTEGER REFERENCES branches(branch_id),
      salary DECIMAL(12, 2) NOT NULL,
      joining_date DATE NOT NULL,
      status VARCHAR(20) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id SERIAL PRIMARY KEY,
      employee_id INTEGER REFERENCES employees(employee_id),
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL,
      last_login TIMESTAMP,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS accounts (
      account_id SERIAL PRIMARY KEY,
      account_number VARCHAR(12) UNIQUE NOT NULL,
      customer_id INTEGER REFERENCES customers(customer_id),
      branch_id INTEGER REFERENCES branches(branch_id),
      account_type VARCHAR(20) NOT NULL,
      balance DECIMAL(15, 2) DEFAULT 0,
      interest_rate DECIMAL(5, 2) DEFAULT 4.0,
      opening_date DATE NOT NULL,
      maturity_date DATE,
      status VARCHAR(20) DEFAULT 'active',
      nominee_name VARCHAR(100),
      nominee_relationship VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS transactions (
      transaction_id SERIAL PRIMARY KEY,
      account_id INTEGER REFERENCES accounts(account_id),
      transaction_type VARCHAR(20) NOT NULL,
      amount DECIMAL(15, 2) NOT NULL,
      balance_after DECIMAL(15, 2) NOT NULL,
      description VARCHAR(255),
      related_account_id INTEGER REFERENCES accounts(account_id),
      transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status VARCHAR(20) DEFAULT 'completed',
      reference_number VARCHAR(20) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS loans (
      loan_id SERIAL PRIMARY KEY,
      customer_id INTEGER REFERENCES customers(customer_id),
      account_id INTEGER REFERENCES accounts(account_id),
      loan_type VARCHAR(20) NOT NULL,
      principal_amount DECIMAL(15, 2) NOT NULL,
      interest_rate DECIMAL(5, 2) NOT NULL,
      tenure_months INTEGER NOT NULL,
      emi_amount DECIMAL(15, 2) NOT NULL,
      total_payable DECIMAL(15, 2) NOT NULL,
      total_paid DECIMAL(15, 2) DEFAULT 0,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status VARCHAR(20) DEFAULT 'applied',
      purpose VARCHAR(255) NOT NULL,
      collateral_details TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('All tables created successfully');
};

export const seedDatabase = async () => {
  await createTables();

  // Check if data already exists
  const existingBranches = await query('SELECT COUNT(*) as count FROM branches');
  if (parseInt(existingBranches.rows[0].count) > 0) {
    console.log('Database already seeded');
    return;
  }

  // Seed branches
  const branches = [
    { branch_name: 'Mumbai Main Branch', address: 'Fort, Mumbai', city: 'Mumbai', state: 'Maharashtra', ifsc_code: 'BANKMA00000', contact_number: '022-12345678', manager_name: 'Rajesh Sharma' },
    { branch_name: 'Delhi Central', address: 'Connaught Place, New Delhi', city: 'Delhi', state: 'Delhi', ifsc_code: 'BANKDEL0000', contact_number: '011-23456789', manager_name: 'Priya Singh' },
    { branch_name: 'Bangalore IT Hub', address: 'Whitefield, Bangalore', city: 'Bangalore', state: 'Karnataka', ifsc_code: 'BANKKAR0000', contact_number: '080-34567890', manager_name: 'Anil Kumar' },
    { branch_name: 'Chennai Marina', address: 'Anna Salai, Chennai', city: 'Chennai', state: 'Tamil Nadu', ifsc_code: 'BANKTAM0000', contact_number: '044-45678901', manager_name: 'Vijay Raj' },
    { branch_name: 'Kolkata Hub', address: 'B B D Bag, Kolkata', city: 'Kolkata', state: 'West Bengal', ifsc_code: 'BANKWES0000', contact_number: '033-56789012', manager_name: 'Sanjay Gupta' },
  ];

  for (const branch of branches) {
    await query(
      `INSERT INTO branches (branch_name, address, city, state, ifsc_code, contact_number, manager_name) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [branch.branch_name, branch.address, branch.city, branch.state, branch.ifsc_code, branch.contact_number, branch.manager_name]
    );
  }
  console.log('Branches seeded');

  // Seed customers
  const customers = [
    { first_name: 'John', last_name: 'Doe', email: 'john.doe@email.com', phone: '9988776650', address: '101 Oak Street', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', pan_card: 'ABCDE1234F', aadhar_number: '123456789012', date_of_birth: '1985-05-15' },
    { first_name: 'Jane', last_name: 'Smith', email: 'jane.smith@email.com', phone: '9988776651', address: '202 Maple Ave', city: 'Delhi', state: 'Delhi', pincode: '110001', pan_card: 'ABCDE1235F', aadhar_number: '123456789013', date_of_birth: '1990-08-20' },
    { first_name: 'Robert', last_name: 'Johnson', email: 'robert.j@email.com', phone: '9988776652', address: '303 Pine Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001', pan_card: 'ABCDE1236F', aadhar_number: '123456789014', date_of_birth: '1978-03-25' },
    { first_name: 'Maria', last_name: 'Garcia', email: 'maria.g@email.com', phone: '9988776653', address: '404 Cedar Lane', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', pan_card: 'ABCDE1237F', aadhar_number: '123456789015', date_of_birth: '1992-11-10' },
    { first_name: 'David', last_name: 'Wilson', email: 'david.w@email.com', phone: '9988776654', address: '505 Birch Blvd', city: 'Kolkata', state: 'West Bengal', pincode: '700001', pan_card: 'ABCDE1238F', aadhar_number: '123456789016', date_of_birth: '1988-07-30' },
    { first_name: 'Sarah', last_name: 'Brown', email: 'sarah.b@email.com', phone: '9988776655', address: '606 Elm Street', city: 'Mumbai', state: 'Maharashtra', pincode: '400002', pan_card: 'ABCDE1239F', aadhar_number: '123456789017', date_of_birth: '1995-02-14' },
    { first_name: 'Michael', last_name: 'Davis', email: 'michael.d@email.com', phone: '9988776656', address: '707 Walnut Ave', city: 'Delhi', state: 'Delhi', pincode: '110002', pan_card: 'ABCDE1240F', aadhar_number: '123456789018', date_of_birth: '1982-09-05' },
    { first_name: 'Emily', last_name: 'Miller', email: 'emily.m@email.com', phone: '9988776657', address: '808 Spruce Road', city: 'Bangalore', state: 'Karnataka', pincode: '560002', pan_card: 'ABCDE1241F', aadhar_number: '123456789019', date_of_birth: '1998-12-22' },
    { first_name: 'James', last_name: 'Taylor', email: 'james.t@email.com', phone: '9988776658', address: '909 Ash Lane', city: 'Chennai', state: 'Tamil Nadu', pincode: '600002', pan_card: 'ABCDE1242F', aadhar_number: '123456789020', date_of_birth: '1975-04-18' },
    { first_name: 'Lisa', last_name: 'Anderson', email: 'lisa.a@email.com', phone: '9988776659', address: '1010 Poplar Blvd', city: 'Kolkata', state: 'West Bengal', pincode: '700002', pan_card: 'ABCDE1243F', aadhar_number: '123456789021', date_of_birth: '1993-06-28' },
  ];

  for (const customer of customers) {
    await query(
      `INSERT INTO customers (first_name, last_name, email, phone, address, city, state, pincode, pan_card, aadhar_number, date_of_birth) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [customer.first_name, customer.last_name, customer.email, customer.phone, customer.address, customer.city, customer.state, customer.pincode, customer.pan_card, customer.aadhar_number, customer.date_of_birth]
    );
  }
  console.log('Customers seeded');

  // Seed employees
  const bcrypt = require('bcryptjs');
  const passwordHash = await bcrypt.hash('admin123', 10);

  const employees = [
    { employee_code: 'EMP000001', first_name: 'Admin', last_name: 'User', email: 'admin@bank.com', phone: '9876543210', role: 'admin', salary: 100000, joining_date: '2020-01-15', branch_id: 1 },
    { employee_code: 'EMP000002', first_name: 'Manager', last_name: 'Sharma', email: 'manager@bank.com', phone: '9876543211', role: 'manager', salary: 75000, joining_date: '2020-03-01', branch_id: 1 },
    { employee_code: 'EMP000003', first_name: 'Cashier', last_name: 'Patel', email: 'cashier1@bank.com', phone: '9876543212', role: 'cashier', salary: 35000, joining_date: '2021-06-15', branch_id: 1 },
    { employee_code: 'EMP000004', first_name: 'Cashier', last_name: 'Singh', email: 'cashier2@bank.com', phone: '9876543213', role: 'cashier', salary: 35000, joining_date: '2021-08-01', branch_id: 2 },
  ];

  for (const emp of employees) {
    const result = await query(
      `INSERT INTO employees (employee_code, first_name, last_name, email, phone, role, branch_id, salary, joining_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING employee_id`,
      [emp.employee_code, emp.first_name, emp.last_name, emp.email, emp.phone, emp.role, emp.branch_id, emp.salary, emp.joining_date]
    );
    const employeeId = result.rows[0].employee_id;
    const username = emp.email.split('@')[0];
    await query(
      `INSERT INTO users (employee_id, username, password_hash, role, is_active) VALUES ($1, $2, $3, $4, $5)`,
      [employeeId, username, passwordHash, emp.role, true]
    );
  }
  console.log('Employees seeded');

  // Seed accounts
  const accountTypes = ['savings', 'savings', 'current', 'fixed_deposit'];
  const balances = [10000, 25000, 50000, 100000];

  for (let i = 0; i < 20; i++) {
    const customerId = (i % 10) + 1;
    const branchId = (i % 5) + 1;
    const accountType = accountTypes[i % accountTypes.length];
    const balance = balances[i % balances.length];
    const accountNumber = `22${(100000000 + i).toString()}`;

    await query(
      `INSERT INTO accounts (account_number, customer_id, branch_id, account_type, balance, interest_rate, opening_date, status, nominee_name, nominee_relationship) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [accountNumber, customerId, branchId, accountType, balance, 4.0, new Date().toISOString().split('T')[0], 'active', 'Nominee', 'Spouse']
    );
  }
  console.log('Accounts seeded');

  // Seed transactions
  for (let i = 0; i < 30; i++) {
    const accountId = (i % 20) + 1;
    const type = ['deposit', 'withdrawal', 'transfer'][i % 3];
    const amount = Math.floor(Math.random() * 50000) + 1000;
    const daysAgo = Math.floor(Math.random() * 30);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    const accountResult = await query('SELECT balance FROM accounts WHERE account_id = $1', [accountId]);
    const currentBalance = parseFloat(accountResult.rows[0]?.balance || 0);
    const newBalance = type === 'deposit' ? currentBalance + amount : currentBalance - amount;

    const referenceNumber = `TXN${Date.now()}${i}`;

    await query(
      `INSERT INTO transactions (account_id, transaction_type, amount, balance_after, description, transaction_date, status, reference_number) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [accountId, type, amount, Math.max(0, newBalance), `${type} transaction`, date, 'completed', referenceNumber]
    );
  }
  console.log('Transactions seeded');

  // Seed loans
  const loanTypes = ['personal', 'home', 'vehicle', 'education', 'gold'];
  const statuses = ['applied', 'under_review', 'approved', 'disbursed', 'disbursed'];
  const amounts = [100000, 500000, 700000, 250000, 150000];
  const rates = [12, 8.5, 10, 9, 10.5];
  const tenures = [24, 60, 36, 48, 12];

  for (let i = 0; i < 5; i++) {
    const customerId = i + 1;
    const accountId = i + 1;
    const amount = amounts[i];
    const rate = rates[i];
    const tenure = tenures[i];
    const status = statuses[i];

    const emi = (amount * rate / 12 / 100 * Math.pow(1 + rate / 12 / 100, tenure)) / (Math.pow(1 + rate / 12 / 100, tenure) - 1);
    const totalPayable = emi * tenure;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + tenure);

    await query(
      `INSERT INTO loans (customer_id, account_id, loan_type, principal_amount, interest_rate, tenure_months, emi_amount, total_payable, total_paid, start_date, end_date, status, purpose) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [customerId, accountId, loanTypes[i], amount, rate, tenure, Math.round(emi * 100) / 100, totalPayable, status === 'disbursed' ? totalPayable * 0.3 : 0, startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0], status, `Loan for ${loanTypes[i]}`]
    );
  }
  console.log('Loans seeded');

  console.log('Database seeded successfully!');
};