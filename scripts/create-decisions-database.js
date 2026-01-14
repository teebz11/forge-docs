const { Client } = require('@notionhq/client');
const path = require('path');
const os = require('os');

const globalEnvPath = path.join(os.homedir(), '.claude', '.env');
require('dotenv').config({ path: globalEnvPath });

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const PARENT_PAGE_ID = process.env.NOTION_PARENT_PAGE_ID;

async function createDecisionsDatabase() {
  console.log('🗄️  Creating Decisions Database in Notion...\n');

  try {
    // Create a new database
    const response = await notion.databases.create({
      parent: {
        type: 'page_id',
        page_id: PARENT_PAGE_ID
      },
      title: [
        {
          type: 'text',
          text: {
            content: 'Decisions'
          }
        }
      ],
      properties: {
        // Decision ID (unique identifier)
        'ID': {
          type: 'title',
          title: {}
        },

        // Decision Type (QUESTION, PIVOT, SUGGESTION, APPROVAL)
        'Type': {
          type: 'select',
          select: {
            options: [
              { name: 'QUESTION', color: 'gray' },
              { name: 'PIVOT', color: 'red' },
              { name: 'SUGGESTION', color: 'blue' },
              { name: 'APPROVAL', color: 'green' }
            ]
          }
        },

        // Aspect Type (STRATEGIC, AESTHETIC, TECHNICAL, ORGANIZATIONAL, BUSINESS)
        'Aspect': {
          type: 'select',
          select: {
            options: [
              { name: 'STRATEGIC', color: 'purple' },
              { name: 'AESTHETIC', color: 'pink' },
              { name: 'TECHNICAL', color: 'blue' },
              { name: 'ORGANIZATIONAL', color: 'orange' },
              { name: 'BUSINESS', color: 'green' }
            ]
          }
        },

        // Category (from existing system: architecture, technical, strategic, refactor)
        'Category': {
          type: 'select',
          select: {
            options: [
              { name: 'architecture', color: 'purple' },
              { name: 'technical', color: 'blue' },
              { name: 'strategic', color: 'orange' },
              { name: 'refactor', color: 'gray' }
            ]
          }
        },

        // Subject/Title
        'Subject': {
          type: 'rich_text',
          rich_text: {}
        },

        // Description
        'Description': {
          type: 'rich_text',
          rich_text: {}
        },

        // Rationale
        'Rationale': {
          type: 'rich_text',
          rich_text: {}
        },

        // Options (JSON array)
        'Options': {
          type: 'rich_text',
          rich_text: {}
        },

        // Selected Option
        'Selected Option': {
          type: 'rich_text',
          rich_text: {}
        },

        // Automation Level
        'Automation Level': {
          type: 'select',
          select: {
            options: [
              { name: 'FULLY_AUTONOMOUS', color: 'green' },
              { name: 'SEMI_AUTONOMOUS', color: 'yellow' },
              { name: 'INTERACTIVE', color: 'orange' },
              { name: 'MANUAL', color: 'red' }
            ]
          }
        },

        // Status
        'Status': {
          type: 'select',
          select: {
            options: [
              { name: 'PROPOSED', color: 'gray' },
              { name: 'EVALUATING', color: 'blue' },
              { name: 'PENDING_USER_APPROVAL', color: 'yellow' },
              { name: 'APPROVED', color: 'green' },
              { name: 'REJECTED', color: 'red' },
              { name: 'EXECUTING', color: 'blue' },
              { name: 'COMPLETED', color: 'green' },
              { name: 'FAILED', color: 'red' },
              { name: 'ROLLED_BACK', color: 'orange' }
            ]
          }
        },

        // Outcome
        'Outcome': {
          type: 'select',
          select: {
            options: [
              { name: 'SUCCESS', color: 'green' },
              { name: 'FAILURE', color: 'red' },
              { name: 'PARTIAL', color: 'yellow' },
              { name: 'PENDING', color: 'gray' }
            ]
          }
        },

        // Decision Maker (N2, N4, USER)
        'Decision Maker': {
          type: 'select',
          select: {
            options: [
              { name: 'N2', color: 'blue' },
              { name: 'N4', color: 'purple' },
              { name: 'USER', color: 'green' }
            ]
          }
        },

        // Escalated By (if applicable)
        'Escalated By': {
          type: 'rich_text',
          rich_text: {}
        },

        // Hierarchy Level (N0, N1, N2, N3, N4)
        'Level': {
          type: 'select',
          select: {
            options: [
              { name: 'N0', color: 'purple' },
              { name: 'N1', color: 'blue' },
              { name: 'N2', color: 'green' },
              { name: 'N3', color: 'orange' },
              { name: 'N4', color: 'red' }
            ]
          }
        },

        // Related Components (list of component IDs)
        'Related Components': {
          type: 'multi_select',
          multi_select: {}
        },

        // Tags
        'Tags': {
          type: 'multi_select',
          multi_select: {}
        },

        // Created timestamp
        'Created': {
          type: 'created_time',
          created_time: {}
        },

        // Updated timestamp (we'll use last edited time)
        'Impact': {
          type: 'rich_text',
          rich_text: {}
        },

        // Alternatives (from existing system)
        'Alternatives': {
          type: 'rich_text',
          rich_text: {}
        }
      }
    });

    console.log('✅ Database created successfully!');
    console.log('   Database ID:', response.id);
    console.log('   Database URL:', response.url);

    // Save database ID to .env for future use
    const envPath = path.join(os.homedir(), '.claude', '.env');
    const fs = require('fs');

    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf-8');
    }

    // Append or update NOTION_DECISIONS_DATABASE_ID
    const lines = envContent.split('\n');
    let found = false;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith('NOTION_DECISIONS_DATABASE_ID=')) {
        lines[i] = `NOTION_DECISIONS_DATABASE_ID=${response.id}`;
        found = true;
        break;
      }
    }

    if (!found) {
      lines.push(`NOTION_DECISIONS_DATABASE_ID=${response.id}`);
    }

    fs.writeFileSync(envPath, lines.join('\n'));
    console.log('\n✅ Database ID saved to .env file');

    return response.id;

  } catch (error) {
    console.error('❌ Error creating database:', error.message);

    if (error.code === 'object_already_exists') {
      console.log('\n💡 Database might already exist. Check your Notion workspace.');
    }

    throw error;
  }
}

createDecisionsDatabase().catch(console.error);
