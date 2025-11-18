const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('Cleaning up Prisma files...');
// Run cleanup first
try {
  require('./cleanup-prisma.js');
} catch (error) {
  console.warn('Cleanup script had issues, continuing anyway...');
}

// Small delay to let Windows release file handles
console.log('Waiting for file handles to be released...');
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  await delay(1000);
  
  const prismaGeneratedPath = path.join(__dirname, '..', 'src', 'generated', 'prisma');
  const queryEnginePath = path.join(prismaGeneratedPath, 'query_engine-windows.dll.node');
  
  // Try to remove the query engine file one more time if it exists
  if (fs.existsSync(queryEnginePath)) {
    try {
      // On Windows, sometimes we need multiple attempts
      for (let i = 0; i < 5; i++) {
        try {
          fs.unlinkSync(queryEnginePath);
          console.log('Successfully removed locked query engine file.');
          break;
        } catch (error) {
          if (error.code === 'EPERM' || error.code === 'EBUSY') {
            if (i < 4) {
              console.log(`File still locked, waiting 1 second before retry ${i + 1}/5...`);
              await delay(1000);
            } else {
              // Last resort: try to delete the entire generated folder
              console.log('\n⚠️  File is locked. Attempting to delete entire generated folder...');
              try {
                // Try to delete all files in the folder first
                const files = fs.readdirSync(prismaGeneratedPath);
                for (const file of files) {
                  if (file !== 'query_engine-windows.dll.node') {
                    try {
                      fs.unlinkSync(path.join(prismaGeneratedPath, file));
                    } catch (e) {
                      // Ignore errors for other files
                    }
                  }
                }
                // Try one more time to delete the main file
                await delay(500);
                fs.unlinkSync(queryEnginePath);
                console.log('✅ Successfully removed locked file after folder cleanup.');
              } catch (finalError) {
                console.error('\n❌ ERROR: Cannot remove query engine file - it is locked by another process.');
                console.error('\nPlease do the following:');
                console.error('1. Stop any running dev servers: Close terminals running "npm run dev"');
                console.error('2. Close your IDE/editor (VS Code, etc.)');
                console.error('3. Check Task Manager for any Node.js processes and end them');
                console.error('4. Try running "npm run build" again\n');
                process.exit(1);
              }
            }
          } else {
            throw error;
          }
        }
      }
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.warn(`Warning: ${error.message}`);
      }
    }
  }
  
  console.log('Generating Prisma client...\n');
  try {
    execSync('npx prisma generate', { stdio: 'inherit' });
    console.log('\n✅ Prisma client generated successfully!');
  } catch (error) {
    console.error('\n❌ Failed to generate Prisma client.');
    process.exit(1);
  }
})();

