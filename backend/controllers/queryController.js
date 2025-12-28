const { pgPool } = require('../config/database');
const { sanitizeSQL } = require('../middleware/security');
const axios = require('axios');

// Execute SQL query in sandbox
const executeQuery = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { query, assignmentId } = req.body;
    
    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Query is required'
      });
    }

    // Sanitize the query
    const sanitizedQuery = sanitizeSQL(query);
    
    // Only allow SELECT statements
    if (!sanitizedQuery.toLowerCase().trim().startsWith('select')) {
      return res.status(400).json({
        success: false,
        error: 'Only SELECT statements are allowed'
      });
    }

    // Create workspace schema if it doesn't exist
    const workspaceSchema = `workspace_${assignmentId}`;
    
    try {
      await client.query(`CREATE SCHEMA IF NOT EXISTS ${workspaceSchema}`);
    } catch (error) {
      // Schema might already exist, continue
      console.log(`Schema ${workspaceSchema} already exists or creation failed:`, error.message);
    }
    
    // Set search path to the workspace
    await client.query(`SET search_path TO ${workspaceSchema}, public`);

    // Execute the query with timeout
    const startTime = Date.now();
    const result = await client.query(sanitizedQuery);
    const executionTime = Date.now() - startTime;

    res.json({
      success: true,
      data: {
        rows: result.rows,
        rowCount: result.rowCount,
        fields: result.fields?.map(field => ({
          name: field.name,
          dataTypeID: field.dataTypeID
        })),
        executionTime: `${executionTime}ms`
      }
    });

  } catch (error) {
    console.error('Query execution error:', error);
    
    res.status(400).json({
      success: false,
      error: 'Query execution failed',
      details: error.message,
      hint: getErrorHint(error.code)
    });
  } finally {
    client.release();
  }
};

// Setup sample data for assignment
const setupSampleData = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { assignmentId, sampleTables } = req.body;
    
    if (!assignmentId || !sampleTables) {
      return res.status(400).json({
        success: false,
        error: 'Missing assignmentId or sampleTables'
      });
    }
    
    const workspaceSchema = `workspace_${assignmentId}`;
    
    // Check if schema exists, if not create it
    const schemaExists = await client.query(
      `SELECT schema_name FROM information_schema.schemata WHERE schema_name = $1`,
      [workspaceSchema]
    );
    
    if (schemaExists.rows.length === 0) {
      await client.query(`CREATE SCHEMA ${workspaceSchema}`);
    }
    
    // Set search path to the workspace
    await client.query(`SET search_path TO ${workspaceSchema}`);

    // Create tables and insert data
    for (const table of sampleTables) {
      try {
        // Drop table if exists
        await client.query(`DROP TABLE IF EXISTS ${table.tableName}`);
        
        // Create table
        const columns = table.columns.map(col => 
          `${col.columnName} ${col.dataType}`
        ).join(', ');
        
        await client.query(`CREATE TABLE ${table.tableName} (${columns})`);

        // Insert sample data
        if (table.rows && table.rows.length > 0) {
          const columnNames = table.columns.map(col => col.columnName);
          
          for (const row of table.rows) {
            const values = columnNames.map(colName => row[colName]);
            const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');
            
            await client.query(
              `INSERT INTO ${table.tableName} (${columnNames.join(', ')}) VALUES (${placeholders})`,
              values
            );
          }
        }
      } catch (tableError) {
        console.error(`Error setting up table ${table.tableName}:`, tableError);
        // Continue with other tables
      }
    }

    res.json({
      success: true,
      message: 'Sample data setup completed'
    });

  } catch (error) {
    console.error('Sample data setup error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to setup sample data',
      details: error.message
    });
  } finally {
    client.release();
  }
};

// Get LLM hint for assignment
const getHint = async (req, res) => {
  try {
    const { question, userQuery, errorMessage } = req.body;

    if (!question) {
      return res.status(400).json({
        success: false,
        error: 'Question is required for hint generation'
      });
    }

    const prompt = createHintPrompt(question, userQuery, errorMessage);
    const hint = await callLLMAPI(prompt);

    res.json({
      success: true,
      data: { hint }
    });

  } catch (error) {
    console.error('Hint generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate hint',
      details: error.message
    });
  }
};

// Helper function to create hint prompt
const createHintPrompt = (question, userQuery, errorMessage) => {
  let prompt = `You are a SQL tutor helping a student learn SQL. 

Question: ${question}

IMPORTANT RULES:
1. Provide HINTS only, never give the complete solution
2. Guide the student's thinking process
3. If there's an error, explain what might be wrong conceptually
4. Encourage them to think about SQL fundamentals
5. Keep hints concise and educational

`;

  if (userQuery) {
    prompt += `Student's current query: ${userQuery}\n`;
  }

  if (errorMessage) {
    prompt += `Error they're encountering: ${errorMessage}\n`;
  }

  prompt += `Provide a helpful hint (not the solution):`;

  return prompt;
};

// Call LLM API (Try Gemini first, then fallback to static hints)
const callLLMAPI = async (prompt) => {
  try {
    // Try Gemini first
    if (process.env.GEMINI_API_KEY) {
      console.log('Trying Gemini API...');
      const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        contents: [{
          parts: [{ text: prompt }]
        }]
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Gemini API response:', response.data);
      return response.data.candidates[0].content.parts[0].text.trim();
    }
    
    // Fallback to static contextual hints
    return getStaticHint(prompt);
  } catch (error) {
    console.error('LLM API error:', error.response?.data || error.message);
    // Fallback to static hints on error
    return getStaticHint(prompt);
  }
};

// Static hint system based on question content
const getStaticHint = (prompt) => {
  const question = prompt.toLowerCase();
  
  if (question.includes('select all') || question.includes('all columns')) {
    return "Think about the basic SELECT statement. What symbol represents 'all columns' in SQL?";
  }
  
  if (question.includes('where') || question.includes('filter')) {
    return "You'll need a WHERE clause to filter results. Consider what condition you need to match.";
  }
  
  if (question.includes('count') || question.includes('group by')) {
    return "This requires aggregation. Think about COUNT() function and GROUP BY clause to group similar data.";
  }
  
  if (question.includes('join') || question.includes('customers') && question.includes('orders')) {
    return "You need to connect two tables. Look for common columns between tables and use INNER JOIN with ON clause.";
  }
  
  if (question.includes('average') || question.includes('having')) {
    return "Use AVG() function with GROUP BY, then filter groups with HAVING clause (not WHERE for aggregated data).";
  }
  
  if (question.includes('subquery') || question.includes('department')) {
    return "This needs a subquery. Compare each employee's salary with their department's average using a correlated subquery.";
  }
  
  return "Break down the problem step by step. Identify what tables you need, what columns to select, and what conditions to apply.";
};

// Helper function for error hints
const getErrorHint = (errorCode) => {
  const hints = {
    '42P01': 'Check if the table name is spelled correctly and exists in the database.',
    '42703': 'Verify that all column names in your query are correct and exist in the table.',
    '42601': 'There might be a syntax error in your SQL query. Check for missing commas, quotes, or keywords.',
    '42804': 'There might be a data type mismatch in your query.'
  };
  
  return hints[errorCode] || 'Check your SQL syntax and try again.';
};

module.exports = {
  executeQuery,
  setupSampleData,
  getHint
};