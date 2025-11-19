const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Recursively delete directory with retries (deployment-friendly)
async function deleteDirectory(dirPath, retries = 5) {
  if (!fs.existsSync(dirPath)) {
    return true;
  }

  // Try using Node.js 16+ fs.rmSync if available (best for deployment)
  if (fs.rmSync) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        fs.rmSync(dirPath, { recursive: true, force: true, maxRetries: 3, retryDelay: 1000 });
        return true;
      } catch (error) {
        if (attempt < retries - 1) {
          const waitTime = Math.min(1000 * Math.pow(2, attempt), 3000);
          await delay(waitTime);
        } else {
          return false;
        }
      }
    }
  }

  // Fallback for older Node.js versions
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const files = fs.readdirSync(dirPath);
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        try {
          const stat = fs.statSync(filePath);
          if (stat.isDirectory()) {
            await deleteDirectory(filePath, retries);
            fs.rmdirSync(filePath);
          } else {
            // On Windows, try renaming first to break locks
            try {
              fs.unlinkSync(filePath);
            } catch (unlinkError) {
              if (unlinkError.code === 'EPERM' || unlinkError.code === 'EBUSY') {
                // Try rename trick on Windows
                try {
                  const tempPath = filePath + '.deleteme' + Date.now();
                  fs.renameSync(filePath, tempPath);
                  await delay(200);
                  fs.unlinkSync(tempPath);
                } catch (renameError) {
                  // Continue, will retry
                }
              }
            }
          }
        } catch (err) {
          // Continue with other files
        }
      }
      fs.rmdirSync(dirPath);
      return true;
    } catch (error) {
      if (attempt < retries - 1) {
        const waitTime = Math.min(1000 * Math.pow(2, attempt), 3000);
        await delay(waitTime);
      } else {
        return false;
      }
    }
  }
  return false;
}

(async () => {
  const prismaGeneratedPath = path.join(__dirname, '..', 'src', 'generated', 'prisma');
  
  console.log('🧹 Cleaning up Prisma generated files...');
  
  // For deployment: completely remove the generated folder to avoid any lock issues
  // Use the most reliable method first (fs.rmSync for Node 16+)
  if (fs.existsSync(prismaGeneratedPath)) {
    console.log('Removing existing Prisma generated directory...');
    
    let deleted = false;
    
    // First, try to delete any temp files that might be locking the directory
    try {
      const files = fs.readdirSync(prismaGeneratedPath);
      for (const file of files) {
        // Delete any temp files first (they often cause locks)
        if (file.includes('.tmp') || file.includes('.deleteme')) {
          try {
            const filePath = path.join(prismaGeneratedPath, file);
            // Try rename trick for locked temp files
            try {
              fs.unlinkSync(filePath);
            } catch (e) {
              try {
                const newPath = filePath + '.old' + Date.now();
                fs.renameSync(filePath, newPath);
                await delay(200);
                fs.unlinkSync(newPath);
              } catch (e2) {
                // Continue
              }
            }
          } catch (e) {
            // Continue
          }
        }
      }
      await delay(500);
    } catch (e) {
      // Continue
    }
    
    // Try fs.rmSync first (Node 16+, most reliable for deployment)
    if (fs.rmSync) {
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          fs.rmSync(prismaGeneratedPath, { 
            recursive: true, 
            force: true, 
            maxRetries: 5, 
            retryDelay: 2000 
          });
          deleted = true;
          console.log('✅ Successfully removed directory using fs.rmSync.');
          break;
        } catch (error) {
          if (attempt < 4) {
            const waitTime = Math.min(2000 * (attempt + 1), 5000);
            console.log(`Attempt ${attempt + 1} failed, waiting ${waitTime}ms before retry...`);
            await delay(waitTime);
            
            // Try to clean up temp files again between attempts
            try {
              if (fs.existsSync(prismaGeneratedPath)) {
                const files = fs.readdirSync(prismaGeneratedPath);
                for (const file of files) {
                  if (file.includes('.tmp') || file.includes('.deleteme')) {
                    try {
                      const filePath = path.join(prismaGeneratedPath, file);
                      fs.unlinkSync(filePath);
                    } catch (e) {
                      // Ignore
                    }
                  }
                }
              }
            } catch (e) {
              // Ignore
            }
          } else {
            console.warn('⚠️  fs.rmSync failed after 5 attempts, trying fallback method...');
          }
        }
      }
    }
    
    // Fallback to custom delete function
    if (!deleted) {
      deleted = await deleteDirectory(prismaGeneratedPath);
    }
    
    // Final check: ensure directory is gone
    if (fs.existsSync(prismaGeneratedPath)) {
      await delay(1000);
      // One more aggressive attempt
      if (fs.rmSync) {
        try {
          fs.rmSync(prismaGeneratedPath, { recursive: true, force: true });
          deleted = true;
        } catch (e) {
          // Ignore
        }
      }
      
      if (fs.existsSync(prismaGeneratedPath)) {
        const remainingFiles = fs.readdirSync(prismaGeneratedPath);
        if (remainingFiles.length > 0) {
          console.warn('⚠️  WARNING: Could not completely remove Prisma generated directory.');
          console.warn('Some files remain, but will attempt Prisma generation anyway.');
          console.warn('Prisma may be able to overwrite the existing files.');
          // Don't exit - continue to generation attempt
        } else {
          // Directory is empty, try to remove it
          try {
            fs.rmdirSync(prismaGeneratedPath);
            deleted = true;
          } catch (e) {
            console.warn('Directory is empty but could not be removed. Prisma should still work.');
          }
        }
      }
    }
    
    if (deleted) {
      console.log('✅ Prisma generated directory cleaned up successfully.');
    } else {
      console.warn('⚠️  Cleanup was not completely successful, but continuing with generation...');
    }
  } else {
    console.log('✅ No existing Prisma generated directory to clean up.');
  }
  
  // Small delay to ensure file handles are released
  await delay(500);
  
  console.log('🔨 Generating Prisma client...\n');

  // For deployment: try to generate even if cleanup failed
  // Prisma can often overwrite existing files or work around locked files
  let generateSuccess = false;
  let lastError = null;

  // Ensure DATABASE_URL is set (even if dummy) for Prisma config validation
  // Prisma client generation doesn't actually need a real database connection
  const envWithDatabaseUrl = {
    ...process.env,
    DATABASE_URL: process.env.DATABASE_URL || 'postgresql://dummy:dummy@localhost:5432/dummy',
    // Force Prisma to regenerate
    PRISMA_GENERATE_SKIP_AUTOINSTALL: '1'
  };

  // Try generation with retries
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`Retry attempt ${attempt + 1}/3...`);
        await delay(2000);
      }
      
      execSync('npx prisma generate', { 
        stdio: 'inherit',
        env: envWithDatabaseUrl
      });
      generateSuccess = true;
      console.log('\n✅ Prisma client generated successfully!');
      break;
    } catch (error) {
      lastError = error;
      if (attempt < 2) {
        console.warn(`\n⚠️  Generation attempt ${attempt + 1} failed, will retry...`);
        // Try to clean up one more time before retry
        await delay(1000);
      }
    }
  }
  
  if (!generateSuccess) {
    console.error('\n❌ Failed to generate Prisma client after 3 attempts.');
    console.error('\nTroubleshooting steps:');
    console.error('1. Stop any running dev servers (npm run dev)');
    console.error('2. Close your IDE/editor');
    console.error('3. Manually delete: src/generated/prisma');
    console.error('4. Run: npm run build\n');
    process.exit(1);
  }
})();

