// Script to kill process on port 5000
const { exec } = require('child_process');

const PORT = process.env.PORT || 5001;

console.log(`🔍 Checking for processes on port ${PORT}...\n`);

exec(`netstat -ano | findstr :${PORT}`, (error, stdout, stderr) => {
  if (error || !stdout) {
    console.log(`✅ Port ${PORT} is free - no process found\n`);
    return;
  }

  const lines = stdout.trim().split('\n');
  const pids = new Set();

  lines.forEach(line => {
    const parts = line.trim().split(/\s+/);
    if (parts.length > 0) {
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(pid)) {
        pids.add(pid);
      }
    }
  });

  if (pids.size === 0) {
    console.log(`✅ Port ${PORT} is free\n`);
    return;
  }

  console.log(`⚠️  Found ${pids.size} process(es) using port ${PORT}:`);
  pids.forEach(pid => console.log(`   PID: ${pid}`));
  console.log(`\n🔪 Killing processes...\n`);

  pids.forEach(pid => {
    exec(`taskkill /PID ${pid} /F`, (error, stdout, stderr) => {
      if (error) {
        console.error(`❌ Failed to kill PID ${pid}: ${error.message}`);
      } else {
        console.log(`✅ Killed PID ${pid}`);
      }
    });
  });

  setTimeout(() => {
    console.log(`\n✅ Done! Port ${PORT} should now be free.\n`);
    console.log(`   Run: npm run dev\n`);
  }, 1000);
});

