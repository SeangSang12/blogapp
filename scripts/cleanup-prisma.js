const fs = require('fs');
const path = require('path');

const prismaGeneratedPath = path.join(__dirname, '..', 'src', 'generated', 'prisma');

function cleanupTempFiles() {
  if (!fs.existsSync(prismaGeneratedPath)) {
    console.log('Prisma generated directory does not exist, skipping cleanup.');
    return;
  }

  const files = fs.readdirSync(prismaGeneratedPath);
  let cleanedCount = 0;

  files.forEach((file) => {
    // Remove temporary query engine files
    if (file.startsWith('query_engine-windows.dll.node.tmp')) {
      const filePath = path.join(prismaGeneratedPath, file);
      try {
        fs.unlinkSync(filePath);
        cleanedCount++;
        console.log(`Removed: ${file}`);
      } catch (error) {
        // Ignore errors if file is locked or doesn't exist
        if (error.code !== 'ENOENT' && error.code !== 'EPERM') {
          console.warn(`Warning: Could not remove ${file}: ${error.message}`);
        }
      }
    }
    
    // Try to remove the main query engine file if it exists (will be regenerated)
    if (file === 'query_engine-windows.dll.node') {
      const filePath = path.join(prismaGeneratedPath, file);
      try {
        // On Windows, we need to wait a bit and retry if the file is locked
        let retries = 3;
        while (retries > 0) {
          try {
            fs.unlinkSync(filePath);
            cleanedCount++;
            console.log(`Removed: ${file}`);
            break;
          } catch (error) {
            if (error.code === 'EPERM' || error.code === 'EBUSY') {
              retries--;
              if (retries > 0) {
                console.log(`File locked, retrying in 500ms... (${retries} retries left)`);
                // Wait 500ms before retrying
                const start = Date.now();
                while (Date.now() - start < 500) {
                  // Busy wait
                }
              } else {
                console.warn(`Warning: Could not remove ${file} - it may be locked by another process.`);
                console.warn('Please ensure no dev servers or other processes are using Prisma.');
              }
            } else if (error.code === 'ENOENT') {
              // File doesn't exist, that's fine
              break;
            } else {
              throw error;
            }
          }
        }
      } catch (error) {
        if (error.code !== 'ENOENT' && error.code !== 'EPERM') {
          console.warn(`Warning: Could not remove ${file}: ${error.message}`);
        }
      }
    }
  });

  if (cleanedCount > 0) {
    console.log(`Cleaned up ${cleanedCount} file(s).`);
  } else {
    console.log('No files to clean up.');
  }
}

cleanupTempFiles();

