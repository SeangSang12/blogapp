const { execSync } = require('child_process');
const path = require('path');

console.log('Checking for Node processes that might be locking Prisma files...\n');

try {
  // Get all node processes
  const output = execSync('tasklist /FI "IMAGENAME eq node.exe" /FO CSV', { encoding: 'utf-8' });
  const lines = output.split('\n').filter(line => line.trim() && !line.includes('node.exe'));
  
  if (lines.length === 0) {
    console.log('No Node.js processes found.');
    return;
  }

  console.log(`Found ${lines.length} Node.js process(es):\n`);
  
  const workspacePath = path.resolve(__dirname, '..').toLowerCase();
  let projectProcesses = [];

  lines.forEach((line, index) => {
    if (index === 0) return; // Skip header
    
    const parts = line.split(',');
    if (parts.length >= 2) {
      const pid = parts[1].replace(/"/g, '').trim();
      const imageName = parts[0].replace(/"/g, '').trim();
      
      try {
        // Try to get command line to see if it's related to this project
        const cmdOutput = execSync(`wmic process where "ProcessId=${pid}" get CommandLine /format:list`, { encoding: 'utf-8' });
        const cmdLine = cmdOutput.split('CommandLine=')[1]?.trim() || '';
        
        if (cmdLine.toLowerCase().includes(workspacePath) || 
            cmdLine.includes('next') || 
            cmdLine.includes('prisma')) {
          projectProcesses.push({ pid, cmdLine });
          console.log(`[PROJECT PROCESS] PID: ${pid}`);
          console.log(`  Command: ${cmdLine.substring(0, 100)}...\n`);
        }
      } catch (error) {
        // Ignore errors for individual processes
      }
    }
  });

  if (projectProcesses.length === 0) {
    console.log('\nNo project-related Node processes found.');
    console.log('If you still get EPERM errors, try:');
    console.log('  1. Close any running dev servers (npm run dev)');
    console.log('  2. Close your IDE/editor and reopen it');
    console.log('  3. Restart your computer if the issue persists');
  } else {
    console.log(`\nFound ${projectProcesses.length} project-related process(es).`);
    console.log('To stop them, run:');
    projectProcesses.forEach(({ pid }) => {
      console.log(`  taskkill /F /PID ${pid}`);
    });
    console.log('\nOr stop them manually from Task Manager.');
  }
} catch (error) {
  console.error('Error checking processes:', error.message);
  console.log('\nManual steps:');
  console.log('1. Stop any running "npm run dev" or "next dev" processes');
  console.log('2. Close your IDE/editor');
  console.log('3. Try running "npm run build" again');
}

