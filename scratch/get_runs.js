const https = require('https');
const fs = require('fs');

const options = {
  hostname: 'api.github.com',
  path: '/repos/Oluwapese-dev/Mufasa-lab/actions/runs',
  headers: { 'User-Agent': 'NodeJS-App' }
};

https.get(options, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      const latestRun = json.workflow_runs[0];
      console.log(`Latest Run Status: ${latestRun.status}, Conclusion: ${latestRun.conclusion}`);
      console.log(`Log URL: ${latestRun.html_url}`);
      
      // Let's fetch jobs for this run
      const jobsUrl = latestRun.jobs_url;
      const jobsOptions = {
        hostname: 'api.github.com',
        path: jobsUrl.replace('https://api.github.com', ''),
        headers: { 'User-Agent': 'NodeJS-App' }
      };
      
      https.get(jobsOptions, (resJobs) => {
        let jobsData = '';
        resJobs.on('data', (chunk) => jobsData += chunk);
        resJobs.on('end', () => {
          const jobsJson = JSON.parse(jobsData);
          const job = jobsJson.jobs[0];
          console.log(`Job Name: ${job.name}, Conclusion: ${job.conclusion}`);
          
          // Print steps
          job.steps.forEach(step => {
            console.log(`Step: ${step.name}, Status: ${step.status}, Conclusion: ${step.conclusion}`);
          });
        });
      });
    } catch (e) {
      console.error("Failed to parse response: ", e);
      console.log("Raw response: ", data);
    }
  });
}).on('error', (err) => {
  console.error("HTTP Request Error: ", err);
});
