const { spawn } = require('child_process');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

let pyProcess = null;
let currentResolve = null;
let currentReject = null;
let timeoutId = null;

const startProcess = () => {
  const pythonPath = process.env.PYTHON_PATH || 'python3';
  const scriptPath = path.join(__dirname, 'translate.py');
  
  // Try python3, then python, then py
  const commands = [pythonPath, 'python', 'py'];
  let cmdIndex = 0;

  const spawnWithFallback = (index) => {
    if (index >= commands.length) {
      console.error('Python not found for persistent process');
      return;
    }

    const cmd = commands[index];
    console.log(`Starting persistent translation process with: ${cmd}`);
    
    pyProcess = spawn(cmd, [scriptPath]);

    pyProcess.stdout.on('data', (data) => {
      clearTimeout(timeoutId);
      if (currentResolve) {
        try {
          const result = JSON.parse(data.toString().trim());
          if (result.error) currentReject(new Error(result.error));
          else {
            // result.translation is now an object: { original, translated, source, target }
            currentResolve(result.translation);
          }
        } catch (e) {
          currentReject(new Error('Parse error: ' + data.toString()));
        }
        currentResolve = null;
        currentReject = null;
      }
    });

    pyProcess.stderr.on('data', (data) => {
      console.error(`Python stderr: ${data}`);
    });

    pyProcess.on('error', (err) => {
      if (!pyProcess.killed) spawnWithFallback(index + 1);
    });

    pyProcess.on('close', (code) => {
      console.log(`Python process closed with code ${code}`);
      pyProcess = null;
      if (currentReject) {
        currentReject(new Error('Process closed unexpectedly'));
        currentResolve = null;
        currentReject = null;
      }
    });
  };

  spawnWithFallback(0);
};

// Start the process immediately when the module loads
startProcess();

const translate = async (text, sourceLang, targetLang) => {
  return new Promise((resolve, reject) => {
    if (!pyProcess) {
      startProcess();
      return reject(new Error('Translation engine is starting... please try again in a few seconds.'));
    }

    currentResolve = resolve;
    currentReject = reject;

    timeoutId = setTimeout(() => {
      if (currentReject) {
        currentReject(new Error('Inference timeout. The model is taking too long to respond.'));
        currentResolve = null;
        currentReject = null;
      }
    }, 30000);

    pyProcess.stdin.write(JSON.stringify({ text, source: sourceLang, target: targetLang }) + '\n');
  });
};

module.exports = { translate };
